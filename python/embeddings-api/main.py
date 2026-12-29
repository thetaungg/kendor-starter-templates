"""The embeddings API.

    POST /embed   {"texts": ["...", "..."]}  ->  {"vectors": [[...], [...]], "ms": 12.3}
"""

import time

from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field

from device import describe, pick_device
from embedder import Embedder

device = pick_device()
embedder = Embedder(device)
app = FastAPI()


class EmbedRequest(BaseModel):
    texts: list[str] = Field(max_length=512)


@app.post("/embed")
def embed(request: EmbedRequest):
    started = time.perf_counter()
    vectors = embedder.embed(request.texts)
    ms = (time.perf_counter() - started) * 1000

    return {"vectors": vectors, "ms": round(ms, 1)}


@app.get("/", response_class=HTMLResponse)
def home():
    return f"""<!doctype html>
<title>Embeddings</title>
<body style="font: 15px system-ui; max-width: 40rem; margin: 3rem auto">
<h1>Embeddings API</h1>
<p>Running on {describe(device)}.</p>
<p><code>POST /embed</code> with <code>{{"texts": ["..."]}}</code>, or run <code>python load_test.py</code>.</p>
<p><a href="/docs">Try it</a></p>
</body>"""
