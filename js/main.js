/* NOVA MART – shared UI + page controllers. */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const money = (n) => "$" + n.toFixed(2);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const params = new URLSearchParams(location.search);

const stars = (r) => {
  const full = Math.round(r);
  return `<span class="stars" aria-label="${r} out of 5">${"★".repeat(full)}${"☆".repeat(5 - full)}</span>`;
};

/* ---------- Shared layout ---------- */
const NAV = [
  ["index.html", "Home"], ["shop.html", "Shop"], ["about.html", "About"], ["contact.html", "Contact"],
];

function renderHeader() {
  const page = location.pathname.split("/").pop() || "index.html";
  const el = $("#site-header");
  if (!el) return;
  el.innerHTML = `
  <div class="topbar">Free shipping on orders over $${Cart.FREE_SHIPPING_OVER} · 30-day easy returns</div>
  <header class="header">
    <div class="container header__row">
      <button class="icon-btn menu-toggle" aria-label="Open menu" aria-expanded="false">☰</button>
      <a href="index.html" class="logo" aria-label="NOVA MART home">NOVA<span>MART</span></a>
      <form class="search" action="shop.html" role="search">
        <input type="search" name="q" placeholder="Search products…" aria-label="Search products" value="${esc(params.get("q") || "")}">
        <button type="submit" aria-label="Search">🔍</button>
      </form>
      <a href="cart.html" class="icon-btn cart-link" aria-label="Cart">🛒<span class="cart-count" hidden>0</span></a>
    </div>
    <nav class="nav" aria-label="Main">
      <div class="container nav__row">
        ${NAV.map(([href, label]) => `<a href="${href}" class="${page === href ? "active" : ""}">${label}</a>`).join("")}
        <span class="nav__sep"></span>
        ${CATEGORIES.map((c) => `<a href="shop.html?category=${encodeURIComponent(c.name)}" class="nav__cat">${esc(c.name)}</a>`).join("")}
      </div>
    </nav>
  </header>`;
  $(".menu-toggle").addEventListener("click", (e) => {
    const open = $(".nav").classList.toggle("open");
    e.currentTarget.setAttribute("aria-expanded", open);
  });
  updateCartCount();
}

function renderFooter() {
  const el = $("#site-footer");
  if (!el) return;
  el.innerHTML = `
  <footer class="footer">
    <div class="container footer__grid">
      <div>
        <a href="index.html" class="logo">NOVA<span>MART</span></a>
        <p>Everyday lifestyle and technology products, thoughtfully chosen and delivered fast.</p>
      </div>
      <div><h4>Shop</h4>${CATEGORIES.slice(0, 5).map((c) => `<a href="shop.html?category=${encodeURIComponent(c.name)}">${esc(c.name)}</a>`).join("")}</div>
      <div><h4>Company</h4><a href="about.html">About us</a><a href="contact.html">Contact</a><a href="contact.html#faq">FAQ</a><a href="cart.html">Your cart</a></div>
      <div><h4>Contact</h4><p>support@novamart.demo<br>+1 (555) 010-2030<br>120 Market Street, Austin, TX</p></div>
    </div>
    <div class="footer__bottom container">© ${new Date().getFullYear()} NOVA MART — a fictional demo store. No real orders are processed.</div>
  </footer>
  <!-- Future AI assistant mounts here (floating, bottom-right). -->
  <div id="chat-widget-root"></div>
  <div id="toast" class="toast" role="status" aria-live="polite"></div>`;
}

function updateCartCount() {
  const n = Cart.count();
  $$(".cart-count").forEach((b) => { b.textContent = n; b.hidden = n === 0; });
}

let toastTimer;
function toast(msg) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- Product card ---------- */
function productCard(p) {
  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  return `
  <article class="card">
    <a href="product.html?id=${p.id}" class="card__img">
      <img src="${productImage(p, 400)}" alt="${esc(p.name)}" loading="lazy">
      ${off ? `<span class="badge">-${off}%</span>` : ""}
    </a>
    <div class="card__body">
      <span class="card__cat">${esc(p.category)}</span>
      <h3 class="card__title"><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
      <div class="rating">${stars(p.rating)} <small>${p.rating} (${p.reviews.toLocaleString()})</small></div>
      <div class="price"><strong>${money(p.price)}</strong>${p.oldPrice ? `<s>${money(p.oldPrice)}</s>` : ""}</div>
      <button class="btn btn--primary btn--block" data-add="${p.id}">Add to Cart</button>
    </div>
  </article>`;
}
const renderGrid = (el, list) => {
  el.innerHTML = list.length ? list.map(productCard).join("") : `<p class="empty">No products match your search.</p>`;
};

/* Quick add from any card (options default to the first choice). */
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add]");
  if (!btn) return;
  const p = getProduct(btn.dataset.add);
  Cart.add(p.id, 1, { color: p.colors?.[0], size: p.sizes?.[0] });
  toast(`Added “${p.name}” to cart`);
});
document.addEventListener("cart:change", updateCartCount);

/* ---------- Pages ---------- */
const pages = {
  home() {
    const top = [...PRODUCTS].sort((a, b) => b.popularity - a.popularity).slice(0, 8);
    renderGrid($("#featured"), top);
    $("#hero-art").innerHTML = [1, 16].map((id) => `<img src="${productImage(getProduct(id), 400)}" alt="${esc(getProduct(id).name)}">`).join("");
    $("#categories").innerHTML = CATEGORIES.map((c) => {
      const n = PRODUCTS.filter((p) => p.category === c.name).length;
      return `<a class="cat" href="shop.html?category=${encodeURIComponent(c.name)}"><span class="cat__icon">${c.icon}</span><strong>${esc(c.name)}</strong><small>${n} products</small></a>`;
    }).join("");
    const deals = PRODUCTS.filter((p) => p.oldPrice).sort((a, b) => (b.oldPrice - b.price) / b.oldPrice - (a.oldPrice - a.price) / a.oldPrice).slice(0, 4);
    renderGrid($("#deals"), deals);
    $("#newsletter-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("input", e.target);
      if (!/^\S+@\S+\.\S+$/.test(input.value)) return toast("Please enter a valid email");
      input.value = "";
      toast("Thanks for subscribing!");
    });
  },

  shop() {
    const state = { q: params.get("q") || "", category: params.get("category") || "All", max: 250, sort: "popularity" };
    const grid = $("#grid"), qInput = $("#f-search"), sortSel = $("#f-sort"), range = $("#f-price");
    qInput.value = state.q;
    range.value = state.max;
    $("#f-cats").innerHTML = ["All", ...CATEGORIES.map((c) => c.name)].map((c) =>
      `<label><input type="radio" name="cat" value="${esc(c)}" ${c === state.category ? "checked" : ""}> ${esc(c)}</label>`).join("");

    const sorters = {
      popularity: (a, b) => b.popularity - a.popularity,
      rating: (a, b) => b.rating - a.rating,
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
    };
    const update = () => {
      const q = state.q.trim().toLowerCase();
      const list = PRODUCTS.filter((p) =>
        (state.category === "All" || p.category === state.category) &&
        p.price <= state.max &&
        (!q || `${p.name} ${p.category} ${p.desc}`.toLowerCase().includes(q))
      ).sort(sorters[state.sort]);
      renderGrid(grid, list);
      $("#f-price-val").textContent = money(state.max);
      $("#result-count").textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;
    };
    qInput.addEventListener("input", () => { state.q = qInput.value; update(); });
    sortSel.addEventListener("change", () => { state.sort = sortSel.value; update(); });
    range.addEventListener("input", () => { state.max = Number(range.value); update(); });
    $("#f-cats").addEventListener("change", (e) => { state.category = e.target.value; update(); });
    $("#f-reset").addEventListener("click", () => {
      Object.assign(state, { q: "", category: "All", max: 250, sort: "popularity" });
      qInput.value = ""; range.value = 250; sortSel.value = "popularity";
      $('#f-cats input[value="All"]').checked = true;
      update();
    });
    $("#filters-toggle").addEventListener("click", () => $(".filters").classList.toggle("open"));
    update();
  },

  product() {
    const p = getProduct(params.get("id"));
    const root = $("#product");
    if (!p) { root.innerHTML = `<p class="empty">Product not found. <a href="shop.html">Back to shop</a></p>`; return; }
    document.title = `${p.name} – NOVA MART`;
    const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    root.innerHTML = `
    <div class="pd__img"><img src="${productImage(p)}" alt="${esc(p.name)}"></div>
    <div class="pd__info">
      <a class="card__cat" href="shop.html?category=${encodeURIComponent(p.category)}">${esc(p.category)}</a>
      <h1>${esc(p.name)}</h1>
      <div class="rating">${stars(p.rating)} <small>${p.rating} · ${p.reviews.toLocaleString()} reviews</small></div>
      <div class="price price--lg"><strong>${money(p.price)}</strong>${p.oldPrice ? `<s>${money(p.oldPrice)}</s><span class="badge badge--inline">Save ${off}%</span>` : ""}</div>
      <p>${esc(p.desc)}</p>
      ${p.colors ? `<div class="opt"><span class="opt__label">Color: <b id="color-label">${esc(p.colors[0])}</b></span><div class="chips" id="colors">${p.colors.map((c, i) => `<button type="button" class="chip ${i ? "" : "active"}" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div></div>` : ""}
      ${p.sizes ? `<div class="opt"><span class="opt__label">Size</span><div class="chips" id="sizes">${p.sizes.map((s, i) => `<button type="button" class="chip ${i ? "" : "active"}" data-v="${esc(s)}">${esc(s)}</button>`).join("")}</div></div>` : ""}
      <div class="opt"><span class="opt__label">Quantity</span>
        <div class="qty"><button type="button" data-d="-1" aria-label="Decrease">−</button><input id="qty" type="number" min="1" max="99" value="1" aria-label="Quantity"><button type="button" data-d="1" aria-label="Increase">+</button></div>
      </div>
      <div class="pd__actions">
        <button class="btn btn--primary" id="add-btn">Add to Cart</button>
        <button class="btn btn--dark" id="buy-btn">Buy Now</button>
      </div>
      <ul class="pd__perks"><li>✓ Free shipping over $${Cart.FREE_SHIPPING_OVER}</li><li>✓ 30-day returns</li><li>✓ 1-year warranty</li></ul>
    </div>`;
    const qty = $("#qty");
    const clamp = () => (qty.value = Math.max(1, Math.min(99, parseInt(qty.value) || 1)));
    $$(".qty button", root).forEach((b) => b.addEventListener("click", () => { qty.value = Number(qty.value) + Number(b.dataset.d); clamp(); }));
    qty.addEventListener("change", clamp);
    ["colors", "sizes"].forEach((id) => $("#" + id)?.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      $$(".chip", e.currentTarget).forEach((c) => c.classList.toggle("active", c === chip));
      if (id === "colors") $("#color-label").textContent = chip.dataset.v;
    }));
    const add = () => {
      clamp();
      Cart.add(p.id, Number(qty.value), { color: $("#colors .active")?.dataset.v, size: $("#sizes .active")?.dataset.v });
    };
    $("#add-btn").addEventListener("click", () => { add(); toast(`Added ${qty.value} × ${p.name}`); });
    $("#buy-btn").addEventListener("click", () => { add(); location.href = "checkout.html"; });

    const related = PRODUCTS.filter((r) => r.category === p.category && r.id !== p.id);
    const fill = PRODUCTS.filter((r) => r.category !== p.category && r.id !== p.id).sort((a, b) => b.popularity - a.popularity);
    renderGrid($("#related"), [...related, ...fill].slice(0, 4));
  },

  cart() {
    const root = $("#cart-root");
    const draw = () => {
      const items = Cart.items();
      if (!items.length) {
        root.innerHTML = `<div class="empty-cart"><div>🛒</div><h2>Your cart is empty</h2><p>Looks like you haven't added anything yet.</p><a class="btn btn--primary" href="shop.html">Start shopping</a></div>`;
        return;
      }
      const toGo = Cart.FREE_SHIPPING_OVER - Cart.subtotal();
      root.innerHTML = `
      <div class="cart">
        <div class="cart__list">
          ${items.map((it, i) => {
            const p = getProduct(it.id);
            const variant = [it.color, it.size].filter(Boolean).join(" · ");
            return `<div class="line">
              <a href="product.html?id=${p.id}"><img src="${productImage(p, 160)}" alt="${esc(p.name)}"></a>
              <div class="line__info"><a href="product.html?id=${p.id}"><b>${esc(p.name)}</b></a>${variant ? `<small>${esc(variant)}</small>` : ""}<small>${money(p.price)} each</small>
                <button class="link-btn" data-remove="${i}">Remove</button></div>
              <div class="qty"><button data-dec="${i}" aria-label="Decrease">−</button><input value="${it.qty}" readonly aria-label="Quantity"><button data-inc="${i}" aria-label="Increase">+</button></div>
              <strong class="line__total">${money(p.price * it.qty)}</strong>
            </div>`;
          }).join("")}
        </div>
        <aside class="summary">
          <h3>Order Summary</h3>
          <div class="row"><span>Subtotal</span><span>${money(Cart.subtotal())}</span></div>
          <div class="row"><span>Shipping</span><span>${Cart.shipping() ? money(Cart.shipping()) : "Free"}</span></div>
          <div class="row row--total"><span>Total</span><span>${money(Cart.total())}</span></div>
          ${toGo > 0 ? `<p class="hint">Add ${money(toGo)} more for free shipping.</p>` : `<p class="hint hint--ok">You've unlocked free shipping!</p>`}
          <a class="btn btn--primary btn--block" href="checkout.html">Proceed to Checkout</a>
          <a class="link-btn" href="shop.html">← Continue shopping</a>
        </aside>
      </div>`;
    };
    root.addEventListener("click", (e) => {
      const t = e.target.closest("button");
      if (!t) return;
      const items = Cart.items();
      if (t.dataset.remove !== undefined) Cart.remove(+t.dataset.remove);
      else if (t.dataset.inc !== undefined) Cart.setQty(+t.dataset.inc, items[+t.dataset.inc].qty + 1);
      else if (t.dataset.dec !== undefined) Cart.setQty(+t.dataset.dec, items[+t.dataset.dec].qty - 1);
    });
    document.addEventListener("cart:change", draw);
    draw();
  },

  checkout() {
    const form = $("#checkout-form");
    const items = Cart.items();
    if (!items.length) {
      $("#checkout-root").innerHTML = `<div class="empty-cart"><div>🛒</div><h2>Your cart is empty</h2><a class="btn btn--primary" href="shop.html">Start shopping</a></div>`;
      return;
    }
    $("#order-items").innerHTML = items.map((it) => {
      const p = getProduct(it.id);
      return `<div class="row"><span>${esc(p.name)} × ${it.qty}</span><span>${money(p.price * it.qty)}</span></div>`;
    }).join("");
    $("#o-sub").textContent = money(Cart.subtotal());
    $("#o-ship").textContent = Cart.shipping() ? money(Cart.shipping()) : "Free";
    $("#o-total").textContent = money(Cart.total());

    const cardBox = $("#card-fields");
    $$('input[name="payment"]').forEach((r) => r.addEventListener("change", () => {
      cardBox.hidden = $('input[name="payment"]:checked').value !== "card";
    }));

    const rules = {
      name: (v) => v.trim().length >= 2 || "Please enter your full name",
      email: (v) => /^\S+@\S+\.\S+$/.test(v) || "Enter a valid email address",
      phone: (v) => /^[+\d][\d\s()-]{6,}$/.test(v.trim()) || "Enter a valid phone number",
      address: (v) => v.trim().length >= 5 || "Please enter your street address",
      city: (v) => v.trim().length >= 2 || "Please enter your city",
      cardNumber: (v) => /^\d{16}$/.test(v.replace(/\s/g, "")) || "Card number must be 16 digits",
      expiry: (v) => /^(0[1-9]|1[0-2])\/\d{2}$/.test(v) || "Use MM/YY format",
      cvc: (v) => /^\d{3,4}$/.test(v) || "3 or 4 digits",
    };
    const check = (input) => {
      const rule = rules[input.name];
      if (!rule || input.closest("[hidden]")) return true;
      const res = rule(input.value);
      const ok = res === true;
      input.classList.toggle("invalid", !ok);
      input.parentElement.querySelector(".error").textContent = ok ? "" : res;
      return ok;
    };
    $$("input[name]", form).forEach((i) => i.addEventListener("blur", () => check(i)));

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const results = $$("input[name]", form).map(check);
      if (results.includes(false)) {
        $(".invalid", form)?.focus();
        return toast("Please fix the highlighted fields");
      }
      const orderId = "NM-" + Math.floor(100000 + Math.random() * 900000);
      const order = { id: orderId, total: Cart.total(), placed: new Date().toISOString(), items };
      localStorage.setItem("novamart_last_order", JSON.stringify(order));
      const email = form.elements.email.value;
      Cart.clear();
      $("#checkout-root").innerHTML = `<div class="empty-cart success"><div>✅</div><h2>Thank you! Your order is placed.</h2>
        <p>Order <b>${orderId}</b> · Total <b>${money(order.total)}</b></p><p>A confirmation would be sent to ${esc(email)} (demo only).</p>
        <a class="btn btn--primary" href="shop.html">Continue shopping</a></div>`;
      scrollTo({ top: 0, behavior: "smooth" });
    });
  },

  contact() {
    const form = $("#contact-form");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      $$("[data-req]", form).forEach((f) => {
        const bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
        f.classList.toggle("invalid", bad);
        f.parentElement.querySelector(".error").textContent = bad ? "This field is required" : "";
        if (bad) ok = false;
      });
      if (!ok) return;
      form.reset();
      toast("Message sent! We'll reply within 24 hours.");
    });
    $$(".faq button").forEach((b) => b.addEventListener("click", () => {
      const open = b.parentElement.classList.toggle("open");
      b.setAttribute("aria-expanded", open);
    }));
  },
};

document.addEventListener("DOMContentLoaded", () => {
  renderHeader();
  renderFooter();
  pages[document.body.dataset.page]?.();
});
