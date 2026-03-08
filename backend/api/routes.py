from fastapi import APIRouter
from pydantic import BaseModel
from worker.tasks import run_job_search_crew

router = APIRouter()

class SearchRequest(BaseModel):
    job_title: str
    location: str
    keywords: str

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
    response = {
        "task_id": task_id,
        "status": result.status,
    }
    
    if result.status == 'SUCCESS':
        response["result"] = result.result
    elif result.status == 'FAILURE':
        response["error"] = str(result.info)
        
    return response

@router.get("/resumes")
async def get_resumes():
    # Placeholder: In a real DB, fetch stored resumes.
    return []
