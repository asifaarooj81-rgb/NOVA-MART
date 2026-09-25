/* NOVA MART – floating AI assistant widget. Talks only to the Python API (never to n8n, no secrets here). */
(() => {
  const API_URL = (window.NOVA_CHAT_API || "http://localhost:8000") + "/api/chat";
  const STORE = "novamart_chat";
  const SUGGESTIONS = ["Recommend a gift under $50", "Best headphones?", "What's your return policy?", "How long is shipping?"];
  const LINK_OK = /^(product|shop|cart|checkout|about|contact)\.html(\?[\w=&%.+-]*)?(#\w+)?$/;

  const load = () => { try { return JSON.parse(sessionStorage.getItem(STORE)) || {}; } catch { return {}; } };
  const state = Object.assign({ sid: null, msgs: [] }, load());
  const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch {} };

  const escHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* Tiny safe markdown: **bold**, [text](site-page), line breaks, "- " bullets. */
  const format = (text) => escHtml(text)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, href) => LINK_OK.test(href) ? `<a href="${href}">${label}</a>` : label)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/^[-•] (.*)$/gm, "<li>$1</li>").replace(/(<li>.*<\/li>\n?)+/g, (m) => `<ul>${m.replace(/\n/g, "")}</ul>`)
    .replace(/\n/g, "<br>");

  function build() {
    const root = document.getElementById("chat-widget-root") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "chat-widget-root" }));
    root.innerHTML = `
      <section class="chat" id="chat-panel" role="dialog" aria-label="NOVA MART shopping assistant" hidden>
        <header class="chat__head">
          <div><strong>NOVA Assistant</strong><small>Ask about products, shipping &amp; returns</small></div>
          <button class="chat__icon" id="chat-reset" title="New conversation" aria-label="New conversation">↻</button>
          <button class="chat__icon" id="chat-close" aria-label="Close chat">✕</button>
        </header>
        <div class="chat__log" id="chat-log" aria-live="polite"></div>
        <div class="chat__chips" id="chat-chips"></div>
        <form class="chat__form" id="chat-form">
          <input id="chat-input" type="text" maxlength="1000" placeholder="Type your message…" autocomplete="off" aria-label="Message">
          <button class="btn btn--primary" type="submit" id="chat-send">Send</button>
        </form>
      </section>
      <button class="chat__launcher" id="chat-launcher" aria-label="Open chat assistant" aria-expanded="false">💬</button>`;
    return root;
  }

  function init() {
    build();
    const $ = (id) => document.getElementById(id);
    const panel = $("chat-panel"), log = $("chat-log"), input = $("chat-input"), send = $("chat-send");
    let busy = false;

    const addMsg = (role, text, persist = true) => {
      const el = document.createElement("div");
      el.className = `chat__msg chat__msg--${role}`;
      el.innerHTML = role === "bot" ? format(text) : escHtml(text);
      log.append(el);
      log.scrollTop = log.scrollHeight;
      if (persist) { state.msgs.push({ role, text }); save(); }
      return el;
    };
    const greet = () => addMsg("bot", "Hi! I'm the NOVA MART assistant. I can help you find products, compare options, and answer questions about shipping and returns. What are you looking for?", false);
    const renderChips = () => {
      $("chat-chips").innerHTML = state.msgs.length ? "" : SUGGESTIONS.map((s) => `<button type="button">${escHtml(s)}</button>`).join("");
    };
    const replay = () => { log.innerHTML = ""; greet(); state.msgs.forEach((m) => addMsg(m.role, m.text, false)); renderChips(); };

    const toggle = (open) => {
      panel.hidden = !open;
      $("chat-launcher").setAttribute("aria-expanded", open);
      $("chat-launcher").textContent = open ? "✕" : "💬";
      if (open) { input.focus(); log.scrollTop = log.scrollHeight; }
      state.open = open; save();
    };

    async function ask(text) {
      if (busy || !text.trim()) return;
      busy = true; send.disabled = true;
      addMsg("user", text); renderChips();
      const typing = addMsg("bot", "Typing…", false); typing.classList.add("chat__msg--typing");
      try {
        const res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, session_id: state.sid }),
          signal: AbortSignal.timeout(60000),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
        state.sid = data.session_id; typing.remove(); addMsg("bot", data.reply);
      } catch (err) {
        typing.remove();
        const offline = err instanceof TypeError || err.name === "TimeoutError";
        addMsg("bot", offline ? "I can't reach the assistant right now. Please check your connection and try again." : err.message, false).classList.add("chat__msg--error");
      } finally { busy = false; send.disabled = false; input.focus(); }
    }

    $("chat-launcher").addEventListener("click", () => toggle(panel.hidden));
    $("chat-close").addEventListener("click", () => toggle(false));
    $("chat-reset").addEventListener("click", () => { state.sid = null; state.msgs = []; save(); replay(); });
    $("chat-form").addEventListener("submit", (e) => { e.preventDefault(); const t = input.value; input.value = ""; ask(t); });
    $("chat-chips").addEventListener("click", (e) => { if (e.target.tagName === "BUTTON") ask(e.target.textContent); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) toggle(false); });

    replay();
    if (state.open) toggle(true);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
