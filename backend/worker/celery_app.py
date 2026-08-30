import os

from celery import Celery

redis_url = os.getenv("CELERY_BROKER_URL", "redis://localhost:6379/0")

celery_app = Celery(
    "worker",
    broker=redis_url,
    backend=redis_url,
    include=["worker.tasks"]
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
)

# Automated Pipeline: Run daily at 00:00 UTC
celery_app.conf.beat_schedule = {
    "daily-job-search-mission": {
        "task": "worker.tasks.run_periodic_job_search",
        "schedule": 86400.0, # Every 24 hours
        "args": ("Senior Software Engineer", "Remote", "Python, React, AI")
    },
}
# increased timeout
