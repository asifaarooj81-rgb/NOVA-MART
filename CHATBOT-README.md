# NOVA MART AI Chatbot – run & test locally

```
Website (localhost:5174)  →  FastAPI (localhost:8000)  →  n8n webhook (localhost:5678)  →  AI Agent (+ product search tool)  →  reply back the same way
```

- The browser only ever talks to FastAPI (`js/chatbot.js`). No keys or n8n URLs are in frontend code.
- FastAPI keeps per-session conversation history and sends `{session_id, message, history}` to n8n.
- The n8n AI Agent calls `GET /api/products/search` on FastAPI as a tool. FastAPI reads the catalogue straight from `js/products.js`, so products exist in one place only.
- The Gemini API key lives in an **n8n credential** (only n8n calls the LLM).

## New files
```
backend/main.py  requirements.txt  .env.example
js/chatbot.js    css/chatbot.css          (widget; each page just loads these two)
nova-mart-ai-chatbot.json                 (import into n8n)
```

## 1. Frontend (already running)
```bash
python -m http.server 5174
```
(run inside `NOVA-MART/`) → http://localhost:5174/index.html

## 2. n8n (localhost:5678)
```bash
npx n8n
```
(or Docker: `docker run -it --rm -p 5678:5678 -v n8n_data:/home/node/.n8n n8nio/n8n`)

1. Open http://localhost:5678 and create the owner account.
2. **Workflows → Import from file →** `nova-mart-ai-chatbot.json`.
3. Open the **Google Gemini Chat Model** node → create/select your Google Gemini (AI Studio) credential and paste your API key there. Default model is `gemini-2.5-flash`.
4. Docker users: in the **search_products** node change the URL host to `host.docker.internal` (`http://host.docker.internal:8000/api/products/search`).
5. Toggle the workflow **Active** (top right). Production webhook: `http://localhost:5678/webhook/nova-mart-chat`.

## 3. Python backend (localhost:8000)
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env          # macOS/Linux: cp .env.example .env
uvicorn main:app --port 8000 --reload
```

## 4. Test
```bash
curl http://localhost:8000/health
curl "http://localhost:8000/api/products/search?q=backpack&max_price=80"
curl -X POST http://localhost:8000/api/chat -H "Content-Type: application/json" -d "{\"message\":\"Recommend headphones under $150\"}"
```
Then open http://localhost:5174, click the 💬 button (bottom-right) and try:
1. "I need a gift under $50" → then follow up with "which one has the best rating?"
2. "What's your return policy?" / "Is shipping free?"
3. "Do you have something for working out at home?" → "does the cheaper one come in other colours?"

## Errors handled
| Situation | Result shown to the user |
|---|---|
| Empty / too long message | 400 / 422, friendly message |
| n8n not running | 503 "assistant unavailable" |
| n8n slower than `N8N_TIMEOUT_SECONDS` | 504 "took too long" |
| n8n workflow error / bad or empty reply | 502 "had a problem answering" |
| FastAPI not running | widget says it can't reach the assistant |

## Troubleshooting
- 503 from `/api/chat`: n8n isn't running, or the workflow isn't Active (production URL only answers when Active; for a one-off test use the `/webhook-test/` URL in `.env` while the editor is listening).
- CORS error: the page origin must be in `ALLOWED_ORIGINS` (default `http://localhost:5174`).
- Agent never finds products: check the tool URL in n8n can reach FastAPI (`curl` it from where n8n runs).
- Conversation memory is in-process (resets when FastAPI restarts); swap the `sessions` dict for Redis/DB if you productionise.
