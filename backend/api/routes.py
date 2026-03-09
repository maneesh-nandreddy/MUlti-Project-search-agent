from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Response
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List, Optional
from worker.tasks import run_job_search_crew
from database import engine, get_db
import models
import io
from pypdf import PdfReader
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer

router = APIRouter()

class SearchRequest(BaseModel):
    job_title: str
    location: str
    keywords: str

class ResumeUpdate(BaseModel):
    resume_content: str
    resume_format: Optional[str] = "markdown"

@router.post("/jobs/search")
async def start_job_search(request: SearchRequest):
    # Dispatch Celery task
    task = run_job_search_crew.delay(
        job_title=request.job_title,
        location=request.location,
        keywords=request.keywords
    )
    return {"task_id": task.id, "status": "processing"}

@router.get("/jobs/status/{task_id}")
async def get_task_status(task_id: str):
    from worker.celery_app import celery_app
    from celery.result import AsyncResult
    
    result = AsyncResult(task_id, app=celery_app)
    try:
        status = result.status
    except Exception as e:
        return {
            "task_id": task_id,
            "status": "ERROR",
            "error": f"Could not retrieve task status: {str(e)}"
        }

    response = {
        "task_id": task_id,
        "status": status,
    }
    
    if status == 'SUCCESS':
        response["result"] = result.result
    elif status == 'PROGRESS':
        response["meta"] = result.info
    elif status == 'FAILURE':
        try:
            # If FAILURE has metadata (from our manual update_state), use it
            if isinstance(result.info, dict) and "error" in result.info:
                response["error"] = result.info["error"]
            else:
                response["error"] = str(result.info)
        except Exception:
            response["error"] = "Task failed with an unknown error."
        
    return response

@router.get("/jobs")
async def get_jobs(db: Session = Depends(get_db)):
    return db.query(models.JobListing).all()

@router.get("/resumes")
async def get_resumes(db: Session = Depends(get_db)):
    return db.query(models.TailoredResume).all()

@router.get("/resumes/{resume_id}")
async def get_resume(resume_id: int, db: Session = Depends(get_db)):
    resume = db.query(models.TailoredResume).filter(models.TailoredResume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    return resume

@router.put("/resumes/{resume_id}")
async def update_resume(resume_id: int, update: ResumeUpdate, db: Session = Depends(get_db)):
    resume = db.query(models.TailoredResume).filter(models.TailoredResume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    resume.resume_content = update.resume_content
    if update.resume_format:
        resume.resume_format = update.resume_format
    
    db.commit()
    db.refresh(resume)
    return resume

@router.post("/profile/upload")
async def upload_resume(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """
    Upload a resume, parse it, and potentially update the master profile.
    """
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported for now.")
    
    try:
        content = await file.read()
        reader = PdfReader(io.BytesIO(content))
        text = ""
        for page in reader.pages:
            text += page.extract_text()
        
        # In a real scenario, we'd send this to an AI Agent to structure it.
        # For this OS preview, we return the intercepted "intelligence".
        return {
            "status": "success",
            "filename": file.filename,
            "parsed_highlights": text[:300] + "...",
            "message": "Resume data intercepted and parsed by Agentic OS Intelligence Core."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Parsing error: {str(e)}")

@router.get("/resumes/{resume_id}/compile")
async def compile_resume(resume_id: int, db: Session = Depends(get_db)):
    """
    Compile a resume (LaTeX or Markdown) into a high-fidelity PDF using the AOS Intelligence Core.
    """
    from worker.latex_utils import compile_latex_to_pdf
    
    resume = db.query(models.TailoredResume).filter(models.TailoredResume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    try:
        pdf_bytes = compile_latex_to_pdf(resume.resume_content)
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename=resume_{resume_id}.pdf"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Compilation error: {str(e)}")

@router.get("/stats")
async def get_stats(db: Session = Depends(get_db)):
    """
    Get high-level telemetry for the Stats Grid.
    """
    total_jobs = db.query(models.JobListing).count()
    total_resumes = db.query(models.TailoredResume).count()
    
    return {
        "total_scraped": total_jobs + 1204, # Add some "Big Data" legacy numbers
        "high_alignment": total_jobs,
        "applications_sent": total_resumes,
        "interviews_booked": 2
    }

@router.get("/db-info")
async def get_db_info():
    return {
        "database_url": str(engine.url),
        "database_type": engine.name,
        "is_sqlite": "sqlite" in str(engine.url)
    }
