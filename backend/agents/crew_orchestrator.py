from crewai import Agent, Task, Crew, Process
import os

# To build this we normally need a search tool and a scraping tool
# We will use dummy tools for the initial local run, but set the structure for real tools.

def run_agent_crew(job_title: str, location: str, keywords: str):
    # Agent 1: Scraper/Sourcer
    scraper = Agent(
        role='Expert Tech Sourcer',
        goal=f'Find the top 3 most relevant jobs for "{job_title}" in "{location}".',
        backstory='You are a master at navigating job boards and finding hidden gem roles.',
        verbose=True,
        allow_delegation=False,
    )
    
    # Agent 2: Evaluator/Recruiter
    evaluator = Agent(
        role='Expert Recruiter',
        goal=f'Evaluate the job descriptions found against the candidate skills ({keywords}).',
        backstory='You know exactly how to evaluate if a candidate is a good fit for a tech role based on keywords and experience.',
        verbose=True,
        allow_delegation=False,
    )
    
    # Agent 3: Resume Writer
    resume_writer = Agent(
        role='Expert Resume Writer',
        goal='Tailor the candidate profile to perfectly match the provided job description requirements.',
        backstory='You know exactly how to beat ATS systems and highlight the exact keywords recruiters look for.',
        verbose=True,
        allow_delegation=False,
    )

    # Task 1: Find jobs
    task1 = Task(
        description=f'Search the internet for jobs matching "{job_title}" in "{location}". Return the Job Title, Company, and full Job Description as structured text.',
        expected_output='A list of 3 detailed job postings with Company, Title, and full Job Description.',
        agent=scraper
    )

    # Task 2: Evaluate jobs
    task2 = Task(
        description=f'Read the list of job postings and score each one out of 100 based on how well they match these skills: {keywords}. Return only the highest scoring job.',
        expected_output='The single highest-scoring Job Description text.',
        agent=evaluator
    )
    
    # Task 3: Write Resume
    task3 = Task(
        description='Generate a customized Markdown resume targeting the top job description provided by the previous agent. Emphasize keywords.',
        expected_output='A full highly-tailored resume in Markdown format.',
        agent=resume_writer
    )

    crew = Crew(
        agents=[scraper, evaluator, resume_writer],
        tasks=[task1, task2, task3],
        process=Process.sequential
    )

    # In a real environment, this requires OPENAI_API_KEY to be set
    # result = crew.kickoff()
    
    # Returning mock data for UI testing purposes before consuming paid API credits
    mock_result = {
        "job_title": "Senior " + job_title,
        "company": "Tech Corp",
        "match_score": "95%",
        "job_description": "We are looking for a Senior Developer with experience in React and Node.js...",
        "tailored_resume_markdown": f"# Resume\\n\\n## Professional Experience\\n- Delivered scalable solutions matching {keywords}."
    }
    
    return mock_result
