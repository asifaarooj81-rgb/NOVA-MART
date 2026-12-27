"""NOVA MART chatbot backend.

Browser -> POST /api/chat (this app) -> n8n webhook -> AI agent (calls GET /api/products/search) -> reply.
The product catalogue is read straight from the website's js/products.js, so it is never duplicated.
"""
import json
import os
import re
import uuid
from collections import defaultdict
from pathlib import Path

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
# Load backend/.env first, then a repo-root .env as fallback (root-level deployment
# puts its .env there). override=False keeps real environment variables — and the
# backend/.env values loaded first — taking precedence.
load_dotenv(BASE_DIR / ".env")
load_dotenv(BASE_DIR.parent / ".env")


def _env_url(name: str, default: str) -> str:
    # Tolerate copy-paste artifacts (surrounding quotes / whitespace) and treat an
    # empty value as unset, instead of silently calling a corrupted URL.
    return os.getenv(name, "").strip().strip("\"'").strip() or default


N8N_WEBHOOK_URL = _env_url("N8N_WEBHOOK_URL", "http://localhost:5678/webhook/nova-mart-chat")
N8N_TIMEOUT = float(os.getenv("N8N_TIMEOUT_SECONDS", "45"))
ALLOWED_ORIGINS = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5174").split(",") if o.strip()]
PRODUCTS_JS = Path(os.getenv("PRODUCTS_JS_PATH", BASE_DIR.parent / "js" / "products.js"))
MAX_HISTORY = int(os.getenv("MAX_HISTORY_MESSAGES", "12"))

app = FastAPI(title="NOVA MART Chatbot API")
app.add_middleware(CORSMiddleware, allow_origins=ALLOWED_ORIGINS, allow_methods=["GET", "POST"], allow_headers=["Content-Type"])


# ---------- Product catalogue (parsed from the website's products.js) ----------
_TOKEN = re.compile(r'"(?:\\.|[^"\\])*"|//[^\n]*|/\*.*?\*/|\b([A-Za-z_]\w*)\s*:|,(?=\s*[}\]])', re.S)
_cache = {"mtime": None, "products": []}


def _js_to_json(src: str) -> str:
    def fix(m):
        t = m.group(0)
        if t.startswith('"'):
            return t                      # string literal: keep as-is
        if t.startswith(("//", "/*")) or t == ",":
            return ""                     # comment or trailing comma: drop
        return f'"{m.group(1)}":'         # bare key -> quoted key
    return _TOKEN.sub(fix, src)


def load_products() -> list[dict]:
    mtime = PRODUCTS_JS.stat().st_mtime
    if _cache["mtime"] != mtime:
        js = PRODUCTS_JS.read_text(encoding="utf-8")
        body = re.search(r"const PRODUCTS\s*=\s*(\[.*?\n\]);", js, re.S).group(1)
        _cache.update(mtime=mtime, products=json.loads(_js_to_json(body)))
    return _cache["products"]


def public_view(p: dict) -> dict:
    return {
        "id": p["id"], "name": p["name"], "category": p["category"], "price": p["price"],
        "old_price": p.get("oldPrice"), "rating": p["rating"], "reviews": p["reviews"],
        "description": p["desc"], "colors": p.get("colors", []), "sizes": p.get("sizes", []),
        "link": f"product.html?id={p['id']}",
    }


STOP = {"a", "an", "the", "for", "to", "of", "and", "or", "with", "me", "my", "i", "is", "are", "do", "you", "have", "any", "some", "show", "find", "need", "want", "looking", "good", "best", "under", "below", "cheap"}


def _terms(q: str) -> list[str]:
    return [w.rstrip("s") for w in re.findall(r"[a-z0-9]+", q.lower()) if w not in STOP and len(w) > 1]


@app.get("/api/products/search")
def search_products(q: str = "", category: str = "", max_price: float | None = Query(None, ge=0), limit: int = Query(6, ge=1, le=20)):
    """Tool endpoint for the n8n agent: keyword search with optional category / price filters."""
    terms, results = _terms(q), []
    for p in load_products():
        if category and category.lower() not in p["category"].lower():
            continue
        if max_price is not None and p["price"] > max_price:
            continue
        hay = f'{p["name"]} {p["category"]} {p["desc"]}'.lower()
        score = sum(t in hay for t in terms)
        if terms and score == 0:
            continue
        results.append((score, p["popularity"], p))
    results.sort(key=lambda r: (r[0], r[1]), reverse=True)
    return {"count": len(results), "results": [public_view(r[2]) for r in results[:limit]]}


@app.get("/api/products/{product_id}")
def get_product(product_id: int):
    for p in load_products():
        if p["id"] == product_id:
            return public_view(p)
    raise HTTPException(404, "Product not found")


# ---------- Chat ----------
class ChatRequest(BaseModel):
    message: str = Field(..., max_length=1000)
    session_id: str | None = Field(None, max_length=64)


sessions: dict[str, list[dict]] = defaultdict(list)  # in-memory conversation context (demo)


@app.exception_handler(RequestValidationError)
async def validation_error(_: Request, exc: RequestValidationError):
    return JSONResponse(status_code=422, content={"error": "Please type a message (max 1000 characters)."})


@app.post("/api/chat")
async def chat(req: ChatRequest):
    message = req.message.strip()
    if not message:
        raise HTTPException(400, "Please type a message.")
    sid = req.session_id or uuid.uuid4().hex
    history = sessions[sid][-MAX_HISTORY:]

    payload = {"session_id": sid, "message": message, "history": history}
    try:
        # trust_env=False: call the webhook directly. With the default (True), stray
        # HTTP_PROXY/HTTPS_PROXY env vars divert the request through a proxy (httpx
        # does not bypass localhost without NO_PROXY) — unlike PowerShell, which
        # bypasses the system proxy for localhost — so n8n never sees the request.
        async with httpx.AsyncClient(timeout=N8N_TIMEOUT, trust_env=False) as client:
            r = await client.post(N8N_WEBHOOK_URL, json=payload)
        r.raise_for_status()
        reply = str(r.json().get("reply", "")).strip()
    except httpx.TimeoutException:
        raise HTTPException(504, "The assistant took too long to respond. Please try again.")
    except httpx.ConnectError:
        raise HTTPException(503, "The assistant is unavailable right now. Please try again shortly.")
    except (httpx.HTTPStatusError, ValueError, AttributeError):
        raise HTTPException(502, "The assistant had a problem answering. Please try again.")
    if not reply:
        raise HTTPException(502, "The assistant returned an empty answer. Please try again.")

    sessions[sid] += [{"role": "user", "content": message}, {"role": "assistant", "content": reply}]
    sessions[sid] = sessions[sid][-MAX_HISTORY:]
    return {"reply": reply, "session_id": sid}


@app.exception_handler(HTTPException)
async def http_error(_: Request, exc: HTTPException):
    return JSONResponse(status_code=exc.status_code, content={"error": exc.detail})


@app.get("/health")
def health():
    return {"status": "ok", "products": len(load_products())}
