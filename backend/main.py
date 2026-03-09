from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import router
import models
from database import engine

# Create database tables
models.Base.metadata.create_all(bind=engine)
print(f"--- Database Initialized: {engine.url} ---")

app = FastAPI(title="Job Agent Network API", description="AI Multi-Agent Job Search & Resume Tailoring", version="1.0.0")

# Allow frontend to access the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Welcome to Job Agent Network API"}
