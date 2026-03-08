import os
from celery import shared_task
from agents.crew_orchestrator import run_agent_crew

@shared_task(bind=True)
def run_job_search_crew(self, job_title: str, location: str, keywords: str):
    """
    Background task to run the AI Crew.
    """
    try:
        # Pass inputs to the crew
        result = run_agent_crew(job_title, location, keywords)
        return {"status": "success", "data": result}
    except Exception as e:
        self.update_state(state='FAILURE', meta={'exc': str(e)})
        raise e
