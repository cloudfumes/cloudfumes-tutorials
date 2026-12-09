"""Small web API for the EC2 test: each request does a fixed amount of real CPU work
(password hashing, like a login endpoint), so throughput shows what the processor can do."""
import hashlib
from fastapi import FastAPI

app = FastAPI()


@app.get("/")
def work():
    digest = hashlib.pbkdf2_hmac("sha256", b"cloudfumes", b"salt", 20000)
    return {"ok": True, "digest": digest.hex()[:12]}


@app.get("/healthz")
def health():
    return {"ok": True}
