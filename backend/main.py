import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import models
from api.routes import router
from database import engine

load_dotenv()

# Create database tables
models.Base.metadata.create_all(bind=engine)
print(f"--- Database Initialized: {engine.url} ---")

app = FastAPI(title="Job Agent Network API", description="AI Multi-Agent Job Search & Resume Tailoring", version="1.0.0")

# Comma-separated list of allowed origins, e.g. "http://localhost:3000,https://app.example.com"
cors_origins = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Welcome to Job Agent Network API"}

@app.get("/health")
def health_check():
    return {"status": "ok", "version": "1.0.0"}
