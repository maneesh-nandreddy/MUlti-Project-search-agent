import os
from celery import shared_task
from agents.crew_orchestrator import run_agent_crew

@shared_task(bind=True)
def run_job_search_crew(self, job_title: str, location: str, keywords: str, resume_text: str = None):
    """
    Background task to run the AI Crew.
    """
    def on_progress(message, level, progress):
        self.update_state(
            state='PROGRESS',
            meta={
                'message': message,
                'level': level,
                'progress': progress
            }
        )

    try:
        # Pass inputs to the crew with progress callback
        result = run_agent_crew(job_title, location, keywords, base_resume_text=resume_text, on_progress=on_progress)
        return {"status": "success", "data": result}
    except Exception as e:
        self.update_state(
            state='FAILURE',
            meta={
                'error': str(e),
                'status': 'error'
            }
        )
        raise e

@shared_task
def run_periodic_job_search(job_title: str, location: str, keywords: str):
    """
    Periodic task for automated pipeline (24/7 Scraping).
    """
    print(f"--- Initiating Periodic Mission: {job_title} in {location} ---")
    return run_agent_crew(job_title, location, keywords)
