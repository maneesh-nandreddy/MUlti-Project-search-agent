import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { cn } from '../lib/utils';

interface Job {
    id: number;
    title: string;
    company: string;
    location: string;
    description: string;
    match_score: string;
    created_at: string;
}

const JobsLibrary = () => {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const res = await axios.get('http://localhost:8019/api/jobs');
                setJobs(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, []);

    return (
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden animate-in fade-in duration-700 -m-10">
            {/* Header */}
            <header className="h-20 border-b border-primary/10 bg-[#0f2023]/50 backdrop-blur-md flex items-center justify-between px-10 shrink-0 z-10">
                <div className="flex items-center gap-8 flex-1">
                    <h2 className="text-2xl font-black text-slate-100 tracking-tight uppercase">Jobs Library</h2>
                    <div className="relative max-w-md w-full">
                        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xl">search</span>
                        <input
                            className="w-full bg-primary/5 border border-primary/10 rounded-xl py-3 pl-12 pr-4 text-sm text-slate-100 placeholder:text-slate-600 focus:ring-2 focus:ring-primary/50 transition-all outline-none"
                            placeholder="Filter by role, company, or skills..."
                            type="text"
                        />
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <button className="size-11 rounded-xl flex items-center justify-center hover:bg-primary/10 text-slate-400 hover:text-primary transition-all">
                        <span className="material-symbols-outlined">notifications</span>
                    </button>
                    <div className="h-8 w-[1px] bg-primary/10"></div>
                    <div className="flex items-center gap-3 pl-2">
                        <div className="text-right">
                            <p className="text-sm font-bold text-slate-100 leading-none tracking-tight">Maneesh Reddy</p>
                            <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-1">Lead Architect</p>
                        </div>
                        <div className="size-10 rounded-xl bg-primary/20 border-2 border-primary shadow-lg shadow-primary/20 flex items-center justify-center text-primary font-black">MR</div>
                    </div>
                </div>
            </header>

            {/* Library View */}
            <div className="flex-1 overflow-y-auto p-10 space-y-10">
                {/* Filter Bar */}
                <div className="flex items-center justify-between">
                    <div className="flex gap-3">
                        <button className="px-5 py-2 rounded-full bg-primary text-[#0f2023] text-xs font-black uppercase tracking-widest shadow-lg shadow-primary/20">All Matches</button>
                        <button className="px-5 py-2 rounded-full border border-primary/20 hover:bg-primary/10 text-slate-400 hover:text-slate-100 text-xs font-bold transition-all">High Probability (&gt;90%)</button>
                        <button className="px-5 py-2 rounded-full border border-primary/20 hover:bg-primary/10 text-slate-400 hover:text-slate-100 text-xs font-bold transition-all">Recently Added</button>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest mr-2">Deep Scraping Sources:</span>
                        <div className="flex -space-x-2">
                            <SourceIcon label="LI" color="bg-blue-600" />
                            <SourceIcon label="IN" color="bg-indigo-600" />
                            <SourceIcon label="GH" color="bg-slate-700" />
                        </div>
                    </div>
                </div>

                {/* Jobs Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {loading ? (
                        <>
                            <LoadingCard />
                            <LoadingCard />
                            <LoadingCard />
                        </>
                    ) : (
                        jobs.map((job) => (
                            <JobCard key={job.id} job={job} />
                        ))
                    )}
                </div>

                {/* Footer Info */}
                <div className="mt-12 flex justify-between items-center border-t border-primary/10 pt-8 pb-4">
                    <p className="text-xs text-slate-500 font-medium">Showing {jobs.length} of 142 AI-intercepted opportunities</p>
                    <div className="flex gap-2">
                        <button className="size-9 rounded-lg border border-primary/20 flex items-center justify-center hover:bg-primary/10 text-slate-400 transition-all"><span className="material-symbols-outlined text-sm">chevron_left</span></button>
                        <button className="size-9 rounded-lg bg-primary text-[#0f2023] font-black text-xs flex items-center justify-center shadow-lg shadow-primary/10">1</button>
                        <button className="size-9 rounded-lg border border-primary/20 flex items-center justify-center hover:bg-primary/10 text-slate-400 text-xs font-bold transition-all">2</button>
                        <button className="size-9 rounded-lg border border-primary/20 flex items-center justify-center hover:bg-primary/10 text-slate-400 text-xs font-bold transition-all">3</button>
                        <button className="size-9 rounded-lg border border-primary/20 flex items-center justify-center hover:bg-primary/10 text-slate-400 transition-all"><span className="material-symbols-outlined text-sm">chevron_right</span></button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SourceIcon = ({ label, color }: { label: string, color: string }) => (
    <div className={cn(
        "size-7 rounded-full border-2 border-[#0f2023] flex items-center justify-center text-[10px] font-black text-white shadow-xl",
        color
    )}>
        {label}
    </div>
);

const JobCard = ({ job }: { job: Job }) => {
    const score = parseInt(job.match_score) || 85;
    const offset = 100 - score;

    return (
        <div className="group glass-panel rounded-2xl p-6 hover:border-primary/50 transition-all hover:shadow-2xl hover:shadow-primary/5 flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -z-10 opacity-0 group-hover:opacity-100 transition-all duration-500"></div>

            <div className="flex justify-between items-start mb-6">
                <div className="flex gap-4">
                    <div className="size-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:bg-primary transition-all duration-300">
                        <span className="material-symbols-outlined text-primary group-hover:text-[#0f2023] text-2xl font-bold transition-colors">cloud</span>
                    </div>
                    <div>
                        <h3 className="font-black text-lg text-slate-100 leading-tight group-hover:text-primary transition-colors tracking-tight line-clamp-1">{job.title}</h3>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1.5">{job.company} • {job.location}</p>
                    </div>
                </div>

                {/* Circular Score */}
                <div className="relative size-14 shrink-0">
                    <svg className="size-full transform -rotate-90" viewBox="0 0 36 36">
                        <circle className="stroke-slate-800" cx="18" cy="18" fill="none" r="16" strokeWidth="3"></circle>
                        <circle
                            className="stroke-primary transition-all duration-1000 ease-out"
                            cx="18" cy="18" fill="none" r="16"
                            strokeDasharray="100"
                            strokeDashoffset={offset}
                            strokeWidth="3"
                            strokeLinecap="round"
                        ></circle>
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center text-[11px] font-black text-primary">{score}%</div>
                </div>
            </div>

            <div className="flex gap-2 mb-6">
                <span className="px-2.5 py-1 rounded bg-blue-500/10 text-blue-400 text-[10px] font-black uppercase tracking-widest border border-blue-500/20">LinkedIn</span>
                <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-400 text-[10px] font-black uppercase tracking-widest border border-slate-700">Full-time</span>
            </div>

            <div className="bg-[#050b0c] border border-primary/10 rounded-xl p-4 mb-6 flex-1">
                <h4 className="text-[10px] font-black uppercase text-primary tracking-[0.15em] mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm">analytics</span> Agent Insights
                </h4>
                <div className="space-y-3">
                    <div className="flex items-start gap-3">
                        <span className="material-symbols-outlined text-green-500 text-sm mt-0.5 font-black">check_circle</span>
                        <p className="text-xs leading-relaxed text-slate-300 font-medium"><span className="text-slate-100 font-bold">Fits:</span> JD matches your K8s and Docker mastery perfectly.</p>
                    </div>
                    <div className="flex items-start gap-3">
                        <span className="material-symbols-outlined text-amber-500 text-sm mt-0.5 font-black">error</span>
                        <p className="text-xs leading-relaxed text-slate-400 font-medium"><span className="text-slate-100 font-bold">Gap:</span> Not willing to relocate? Role is San Francisco based.</p>
                    </div>
                </div>
            </div>

            <div className="flex gap-3">
                <button
                    onClick={async () => {
                        try {
                            const res = await axios.post('http://localhost:8019/api/jobs/search', {
                                job_title: job.title,
                                location: job.location,
                                keywords: "Automated Mission"
                            });
                            alert(`Mission Launched! Artifact ID: ${res.data.task_id}\n\nAgents are now evaluating JD alignment and pre-tailoring your resume.`);
                        } catch (err) {
                            console.error(err);
                            alert('Failed to launch mission.');
                        }
                    }}
                    className="flex-1 bg-primary text-[#0f2023] text-[11px] font-black uppercase tracking-[0.15em] py-3 rounded-xl hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-primary/10 transition-all"
                >
                    Apply Now
                </button>
                <button className="size-11 rounded-xl border border-primary/20 flex items-center justify-center hover:bg-primary/10 text-slate-500 hover:text-primary transition-all active:scale-95">
                    <span className="material-symbols-outlined font-black">bookmark</span>
                </button>
            </div>
        </div>
    );
};

const LoadingCard = () => (
    <div className="glass-panel rounded-2xl p-6 overflow-hidden flex flex-col">
        <div className="flex justify-between items-start mb-6">
            <div className="flex gap-4 w-full">
                <div className="size-14 rounded-2xl bg-slate-800 shimmer shrink-0"></div>
                <div className="space-y-3 w-full">
                    <div className="h-5 bg-slate-800 shimmer rounded w-3/4"></div>
                    <div className="h-3 bg-slate-800 shimmer rounded w-1/2"></div>
                </div>
            </div>
            <div className="size-14 rounded-full border-2 border-slate-800 shimmer shrink-0"></div>
        </div>
        <div className="flex gap-2 mb-6">
            <div className="h-5 w-20 bg-slate-800 shimmer rounded"></div>
            <div className="h-5 w-20 bg-slate-800 shimmer rounded"></div>
        </div>
        <div className="h-28 bg-[#050b0c] rounded-xl mb-6 shimmer"></div>
        <div className="flex gap-3">
            <div className="flex-1 h-11 bg-slate-800 shimmer rounded-xl"></div>
            <div className="size-11 bg-slate-800 shimmer rounded-xl"></div>
        </div>
    </div>
);

export default JobsLibrary;
