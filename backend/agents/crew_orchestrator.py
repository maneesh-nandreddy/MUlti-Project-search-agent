import os

from crewai import Agent, Crew, Process, Task

# Imported up front rather than at first use further down: something in the
# crewai/langchain import or construction chain changes the process's
# working directory as a side effect (observed under Celery's prefork
# workers), which breaks a later cwd-relative `import models` since this
# project has no installed package root -- only /app on sys.path via the
# empty-string cwd entry.
import models
from database import SessionLocal

# To build this we normally need a search tool and a scraping tool
# We will use dummy tools for the initial local run, but set the structure for real tools.

# crewai's Agent() eagerly builds a default ChatOpenAI client, which validates
# that an API key is present even though the mocked pipeline below never
# calls crew.kickoff(). A placeholder satisfies that check without making any
# real API call, so local/demo runs work without an OPENAI_API_KEY. Treat an
# empty string (e.g. an unset compose/.env variable) the same as unset.
if not os.environ.get("OPENAI_API_KEY"):
    os.environ["OPENAI_API_KEY"] = "sk-mock-not-configured"


def run_agent_crew(job_title: str, location: str, keywords: str, base_resume_text: str = None, on_progress=None):
    def update_progress(message, level="INFO", progress=None):
        if on_progress:
            on_progress(message, level, progress)
        print(f"[{level}] {message} (Progress: {progress}%)")

    update_progress("Initializing Intelligence Core...", "INFO", 5)
    
    # Agent 0: Legacy Analyst (Only active if base_resume_text is provided)
    legacy_analyst = Agent(
        role='Legacy Document Analyst',
        goal='Deconstruct raw resume text into a high-fidelity LaTeX structure. Identify name, contact info, professional summary, experience blocks, and skills.',
        backstory="You are an expert at reverse-engineering PDF-extracted text. You can see the structure in the chaos and translate legacy resumes into high-performance LaTeX code.",
        verbose=True,
        allow_delegation=False,
    )

    # Agent 1: Scraper/Sourcer
    scraper = Agent(
        role='Precision Talent Analyst',
        goal=f'Perform a deep-dive analysis of jobs matching "{job_title}" in "{location}". Extract exactly 5-7 core technical skills, 3 essential soft skills, and required experience levels.',
        backstory="You are a master at analyzing job descriptions. You don't just find keywords; you understand the depth of expertise required for each role.",
        verbose=True,
        allow_delegation=False,
    )
    
    # Agent 2: Evaluator/Recruiter
    evaluator = Agent(
        role='Expert Technical Recruiter',
        goal=f'Evaluate the job descriptions found against the candidate skills ({keywords}). Score alignment and identify critical gaps.',
        backstory='You know exactly how to evaluate if a candidate is a good fit for a tech role based on keywords and experience.',
        verbose=True,
        allow_delegation=False,
    )
    
    # Agent 3: Resume Writer
    resume_writer = Agent(
        role='High-Fidelity LaTeX Architect',
        goal='Refactor and tailor the resume into a professional LaTeX document. If a base resume is provided, maintain its core accomplishments while optimizing the impact verbs and keywords for the target job alignment.',
        backstory='You are a master of LaTeX and professional storytelling. You know exactly how to highlight the exact keywords recruiters look for using premium typography.',
        verbose=True,
        allow_delegation=False,
    )

    # Task 0: Deconstruct Legacy (Conditional)
    tasks = []
    if base_resume_text:
        task0 = Task(
            description=f'Analyze the following raw resume text and organize it into a structured LaTeX format including name, contact, summary, experience, and skills: \n\n{base_resume_text}',
            expected_output='A structured LaTeX draft representing the candidate\'s existing profile.',
            agent=legacy_analyst
        )
        tasks.append(task0)

    # Task 1: Find and Analyze jobs
    task1 = Task(
        description=f'Search for jobs matching "{job_title}" in "{location}". For the top 3, extract a structured list of Technical Skills, Soft Skills, and Years of Experience required.',
        expected_output='A detailed analysis of 3 job postings with structured skillset requirements.',
        agent=scraper
    )
    tasks.append(task1)

    # Task 2: Evaluate and Align
    task2 = Task(
        description=f'Compare the extracted job requirements against candidate skills: {keywords}. Return the single best match with a list of aligned strengths.',
        expected_output='The single highest-scoring Job with an alignment report.',
        agent=evaluator
    )
    tasks.append(task2)
    
    # Task 3: Architect LaTeX Resume
    tailoring_instruction = "Use the Legacy Analyst's structured output as the base for tailoring." if base_resume_text else "Generate a high-fidelity resume from scratch based on the candidate's skills."
    task3 = Task(
        description=f'{tailoring_instruction} Customize it to target the top job description. Every bullet point must be optimized to show quantifiable impact. The output must be valid LaTeX starting with \\documentclass.',
        expected_output='A full highly-tailored resume in LaTeX format.',
        agent=resume_writer
    )
    tasks.append(task3)

    update_progress("Connected to multi-portal scrapers", "INFO", 25)
    
    # Built for the real (non-mocked) execution path below; unused while that
    # path stays commented out and mock data is returned instead.
    crew = Crew(  # noqa: F841
        agents=[legacy_analyst, scraper, evaluator, resume_writer] if base_resume_text else [scraper, evaluator, resume_writer],
        tasks=tasks,
        process=Process.sequential
    )

    # In a real environment, this requires OPENAI_API_KEY to be set
    # if os.getenv("OPENAI_API_KEY"):
    #     update_progress("Executing CrewAI agents...", "INFO", 40)
    #     result = crew.kickoff()
    # else:
    
    update_progress("Agent Alpha-Scraper initiated deep-dive mission...", "INFO", 35)
    # Simulate some delay and progress
    import time
    time.sleep(1)
    update_progress(f"Extracted deep skillset matrix for {job_title}", "SUCCESS", 45)
    update_progress("Starting technical alignment evaluation...", "INFO", 50)
    time.sleep(1)
    update_progress("Alignment confirmed: 94% match on core React/Node.js stack", "SUCCESS", 70)
    update_progress("Invoking LaTeX Architect agent...", "INFO", 80)
    
    # Returning mock data for UI testing purposes before consuming paid API credits
    latex_content = r"""\documentclass[11pt,a4paper,sans]{article}
\usepackage[utf8]{inputenc}
\usepackage[left=0.75in,top=0.6in,right=0.75in,bottom=0.6in]{geometry}
\usepackage{titlesec}
\usepackage{enumitem}

\titleformat{\section}{\large\bfseries}{}{0em}{}[\titlerule]
\titlespacing{\section}{0pt}{12pt}{8pt}

\begin{document}

\begin{center}
    {\Huge \textbf{ALEX ARCHITECT}} \\
    \vspace{2pt}
    San Francisco, CA \textbullet{} alex@agentic.os \textbullet{} 555-0123
\end{center}

\section{PROFESSIONAL SUMMARY}
Innovative Senior Software Engineer with over 8 years of experience in building scalable AI-driven applications. Expert in React, Node.js, and multi-agent orchestration.

\section{EXPERIENCE}
\textbf{Agentic Systems} \hfill Remote \\
\textit{Senior Software Engineer} \hfill 2022 -- Present
\begin{itemize}[leftmargin=*,labelsep=0.5em,nosep]
    \item Spearheaded development of a distributed career OS, increasing user engagement by 65\%.
    \item Optimized multi-agent orchestration layers, reducing processing latency from 15s to 4s.
    \item Implemented automated high-fidelity LaTeX generation for professional artifacts.
\end{itemize}

\vspace{8pt}
\textbf{Cloud Architectures Inc.} \hfill Seattle, WA \\
\textit{Fullstack Developer} \hfill 2019 -- 2022
\begin{itemize}[leftmargin=*,labelsep=0.5em,nosep]
    \item Developed real-time telemetry dashboards using D3.js and WebSockets.
    \item Scaled microservices infrastructure to handle 10k+ concurrent requests.
\end{itemize}

\section{SKILLS}
\textbf{Technical:} React, TypeScript, Node.js, Python, LaTeX, Docker, AWS, PostgreSQL \\
\textbf{Soft Skills:} Strategic Planning, Cross-functional Leadership, Technical Mentorship

\end{document}
"""

    mock_result = {
        "job_title": "Senior " + job_title,
        "company": "Tech Corp",
        "match_score": "94%",
        "job_description": "We are looking for a Senior Developer with experience in React and Node.js...",
        "tailored_resume_markdown": latex_content
    }

    # PERSISTENCE: Save to database
    db = SessionLocal()
    try:
        new_job = models.JobListing(
            title=mock_result["job_title"],
            company=mock_result["company"],
            location=location,
            description=mock_result["job_description"],
            match_score=mock_result["match_score"]
        )
        db.add(new_job)
        db.commit()
        db.refresh(new_job)
        
        new_resume = models.TailoredResume(
            job_id=new_job.id,
            resume_content=mock_result["tailored_resume_markdown"],
            resume_format="latex"
        )
        db.add(new_resume)
        db.commit()
        
        update_progress("Mission objectives achieved!", "SUCCESS", 100)
        
        # Add internal tracking IDs to returned result
        mock_result["job_id"] = new_job.id
        mock_result["resume_id"] = new_resume.id
    except Exception as e:
        update_progress(f"Error saving to DB: {e}", "ERROR")
        db.rollback()
    finally:
        db.close()
    
    return mock_result
