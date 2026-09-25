# NOVA MART

A demo e-commerce website with an AI shopping assistant.

- **Store:** HTML, CSS and vanilla JavaScript. Home, Shop, Product, Cart, Checkout, About and Contact pages, with 20 demo products, search, filters, sorting and a localStorage cart.
- **AI chatbot:** a floating chat widget (bottom-right) that answers product questions, recommends products, and explains shipping, returns and FAQs, while remembering the conversation.

## How it works

```
Website (:5174)  →  FastAPI (:8000)  →  n8n webhook (:5678)  →  AI agent (Gemini + product search tool)  →  reply
```

The browser only talks to FastAPI. FastAPI forwards messages (with history) to n8n, and the n8n agent looks up products through FastAPI, which reads them from `js/products.js`. The Gemini API key is stored only in n8n.

## Project structure

```
index.html shop.html product.html cart.html checkout.html about.html contact.html
css/        style.css, chatbot.css
js/         products.js, cart.js, main.js, chatbot.js
backend/    main.py, requirements.txt, .env.example
nova-mart-ai-chatbot.json   (n8n workflow to import)
```

## Run locally

1. **Website** (inside the project folder)
   ```bash
   python -m http.server 5174
   ```
2. **n8n**
   ```bash
   npx n8n
   ```
   Open http://localhost:5678, import `nova-mart-ai-chatbot.json`, add your Google Gemini API credential in the **Google Gemini Chat Model** node, then **Publish** the workflow.
3. **Backend**
   ```bash
   cd backend
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   copy .env.example .env
   uvicorn main:app --port 8000 --reload
   ```
4. Open http://localhost:5174 and click the chat button.

See [CHATBOT-README.md](CHATBOT-README.md) for testing steps, error handling and troubleshooting.

*NOVA MART is a fictional store for demonstration. No real orders or payments are processed.*
