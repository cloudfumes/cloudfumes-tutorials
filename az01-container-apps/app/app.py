import os

from fastapi import FastAPI

app = FastAPI()
VERSION = os.getenv("APP_VERSION", "v1")


@app.get("/")
def hello():
    return {"message": "Hello from Azure Container Apps, deployed by GitHub", "version": VERSION}


@app.get("/healthz")
def health():
    return {"ok": True}
