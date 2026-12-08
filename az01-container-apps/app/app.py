from fastapi import FastAPI

app = FastAPI()


@app.get("/")
def hello():
    return {"message": "Hello from Azure Container Apps"}


@app.get("/healthz")
def health():
    return {"ok": True}
