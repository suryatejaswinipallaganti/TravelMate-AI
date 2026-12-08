
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from slowapi.errors import RateLimitExceeded
from slowapi import _rate_limit_exceeded_handler

from app.config import settings
from app.rate_limit import limiter

from app.routes import (
    translate,
    chatbot,
    history,
    favorites
)


app = FastAPI(
    title=settings.app_name,
    description="Backend API for TravelMate AI",
    version="1.0.0"
)


# Rate limiting
app.state.limiter = limiter
app.add_exception_handler(
    RateLimitExceeded,
    _rate_limit_exceeded_handler
)


# Frontend connection
origins = [
    origin.strip()
    for origin in settings.frontend_origins.split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"]
)


# API routes
app.include_router(
    translate.router,
    prefix="/api/translate",
    tags=["Translation"]
)

app.include_router(
    chatbot.router,
    prefix="/api/chatbot",
    tags=["Chatbot"]
)

app.include_router(
    history.router,
    prefix="/api/history",
    tags=["History"]
)

app.include_router(
    favorites.router,
    prefix="/api/favorites",
    tags=["Favorites"]
)


@app.get("/")
def home():
    return {
        "message": "Welcome to TravelMate AI API",
        "status": "running"
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "message": "TravelMate AI backend is running"
    }
