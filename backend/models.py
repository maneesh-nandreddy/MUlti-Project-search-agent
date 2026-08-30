import datetime

from sqlalchemy import Column, DateTime, Integer, String, Text

from database import Base


class JobListing(Base):
    __tablename__ = "job_listings"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    company = Column(String)
    location = Column(String)
    description = Column(Text)
    match_score = Column(String)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class TailoredResume(Base):
    __tablename__ = "tailored_resumes"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer) # For simplicity, linking by ID
    resume_content = Column(Text) # Markdown or LaTeX format
    resume_format = Column(String, default="markdown") # "markdown" or "latex"
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
