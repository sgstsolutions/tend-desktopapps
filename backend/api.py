# backend/api.py
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()


class PingResponse(BaseModel):
    message: str


@app.get("/ping", response_model=PingResponse)
def ping():
    """A simple endpoint to check if the server is running."""
    return {"message": "pong"}
