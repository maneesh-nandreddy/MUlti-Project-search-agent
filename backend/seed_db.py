import models
from database import SessionLocal, engine

# Ensure tables exist
models.Base.metadata.create_all(bind=engine)

def seed_data():
    db = SessionLocal()
    try:
        # Check if already seeded
        if db.query(models.JobListing).first():
            print("Database already contains data.")
            return

        # Add fake jobs
        job1 = models.JobListing(
            title="Senior React Developer",
            company="Global Tech Solutions",
            location="Remote",
            description="We are looking for a senior developer with 5+ years of experience in React, TypeScript, and modern CSS frameworks. You will be lead our frontend team and architect scalable web applications.",
            match_score="92%"
        )
        
        job2 = models.JobListing(
            title="Backend Engineer (Python/FastAPI)",
            company="AI Innovations Inc.",
            location="San Francisco, CA",
            description="Join our team to build high-performance APIs for our next-generation AI agents. Experience with FastAPI, PostgreSQL, and distributed systems like Celery is highly valued.",
            match_score="88%"
        )
        
        db.add(job1)
        db.add(job2)
        db.commit()
        db.refresh(job1)
        db.refresh(job2)

        # Add fake resumes
        resume1 = models.TailoredResume(
            job_id=job1.id,
            resume_content="# Maneesh Reddy\n\n## Summary\nExpert React Developer with a focus on building pixel-perfect, scalable frontend architectures.\n\n## Experience\n- Lead developer for several high-traffic fintech web apps.\n- Expert in TypeScript and Tailwind CSS.",
            resume_format="markdown"
        )
        
        db.add(resume1)
        db.commit()
        
        print("Fake records created successfully!")
        
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
