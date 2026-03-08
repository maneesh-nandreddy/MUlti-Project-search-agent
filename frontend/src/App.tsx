import React, { useState } from 'react';
import { Search, Briefcase, FileText, CheckCircle2, PlayCircle, Loader2 } from 'lucide-react';
import axios from 'axios';

const App = () => {
    const [jobTitle, setJobTitle] = useState('');
    const [location, setLocation] = useState('');
    const [keywords, setKeywords] = useState('');
    const [status, setStatus] = useState<'idle' | 'searching' | 'evaluating' | 'generating' | 'success'>('idle');
    const [result, setResult] = useState<any>(null);

    const startSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!jobTitle || !location || !keywords) return;

        setStatus('searching');

        try {
            // Step 1: Trigger background task
            const res = await axios.post('http://localhost:8019/api/jobs/search', { job_title: jobTitle, location, keywords });
            const taskId = res.data.task_id;

            // Step 2: Poll for status
            const pollStatus = async () => {
                try {
                    const statusRes = await axios.get(`http://localhost:8019/api/jobs/status/${taskId}`);
                    const data = statusRes.data;

                    if (data.status === 'SUCCESS') {
                        setStatus('success');
                        setResult(data.result);
                    } else if (data.status === 'FAILURE') {
                        console.error('Task failed:', data.error);
                        setStatus('idle');
                    } else {
                        // Cycle through loading states for UI feedback
                        setStatus(prev => prev === 'searching' ? 'evaluating' : prev === 'evaluating' ? 'generating' : 'searching');
                        setTimeout(pollStatus, 2000);
                    }
                } catch (e) {
                    console.error('Polling error', e);
                    setStatus('idle');
                }
            };

            setTimeout(pollStatus, 2000);

        } catch (error) {
            console.error(error);
            setStatus('idle');
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-cyan-500/30 font-sans">
            {/* Header */}
            <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-br from-cyan-400 to-blue-600 p-2 rounded-xl">
                            <Briefcase className="w-6 h-6 text-white" />
                        </div>
                        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                            Agentic Career
                        </h1>
                    </div>
                    <div className="flex gap-4 text-sm font-medium text-slate-400">
                        <span className="hover:text-white transition-colors cursor-pointer">Dashboard</span>
                        <span className="hover:text-white transition-colors cursor-pointer">My Resumes</span>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">

                {/* Left Column: Form & Status */}
                <div className="lg:col-span-4 space-y-8">
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
                            <Search className="w-5 h-5 text-cyan-400" /> New Search
                        </h2>
                        <form onSubmit={startSearch} className="space-y-4 relative z-10">
                            <div>
                                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Job Title</label>
                                <input
                                    type="text"
                                    value={jobTitle} onChange={e => setJobTitle(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600"
                                    placeholder="e.g. Senior Frontend Engineer"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Location</label>
                                <input
                                    type="text"
                                    value={location} onChange={e => setLocation(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600"
                                    placeholder="e.g. Remote, San Francisco"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">My Top Skills (Keywords)</label>
                                <input
                                    type="text"
                                    value={keywords} onChange={e => setKeywords(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600"
                                    placeholder="e.g. React, Node, AWS, Python"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={status !== 'idle' && status !== 'success'}
                                className="w-full mt-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium py-3 rounded-xl shadow-lg shadow-cyan-500/20 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {status === 'idle' || status === 'success' ? (
                                    <><PlayCircle className="w-5 h-5" /> Launch Agents</>
                                ) : (
                                    <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Status Tracker */}
                    {status !== 'idle' && (
                        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-6 flex items-center gap-2">
                                Agent Activity
                            </h3>
                            <div className="space-y-6">
                                <StatusStep
                                    active={status === 'searching' || status === 'evaluating' || status === 'generating' || status === 'success'}
                                    completed={status === 'evaluating' || status === 'generating' || status === 'success'}
                                    title="Source Agent: Scraping Jobs"
                                />
                                <StatusStep
                                    active={status === 'evaluating' || status === 'generating' || status === 'success'}
                                    completed={status === 'generating' || status === 'success'}
                                    title="Recruiter Agent: Evaluating Match"
                                />
                                <StatusStep
                                    active={status === 'generating' || status === 'success'}
                                    completed={status === 'success'}
                                    title="Coach Agent: Tailoring Resume"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column: Visualization */}
                <div className="lg:col-span-8">
                    {result ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
                            {/* Job Description Card */}
                            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col h-[600px]">
                                <div className="flex justify-between items-start mb-6">
                                    <div>
                                        <h2 className="text-2xl font-bold text-white mb-1">{result.job_title}</h2>
                                        <p className="text-cyan-400 font-medium">{result.company}</p>
                                    </div>
                                    <div className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-sm font-bold border border-emerald-500/20">
                                        {result.match_score} Match
                                    </div>
                                </div>
                                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar text-sm whitespace-pre-line text-slate-300">
                                    {result.job_description}
                                </div>
                            </div>

                            {/* Generated Resume Card */}
                            <div className="bg-white rounded-3xl p-8 shadow-2xl flex flex-col h-[600px] text-slate-900 relative">
                                <div className="absolute -top-4 -right-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-3 rounded-full shadow-lg shadow-blue-500/30">
                                    <FileText className="w-6 h-6" />
                                </div>
                                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-6 border-b pb-4">Tailored Resume Output</h3>
                                <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar text-sm whitespace-pre-line prose prose-slate">
                                    {result.tailored_resume_markdown}
                                </div>
                                <button className="mt-4 w-full bg-slate-900 text-white font-medium py-3 rounded-xl hover:bg-slate-800 transition-colors">
                                    Download PDF
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full bg-slate-900/50 border border-slate-800 border-dashed rounded-3xl flex items-center justify-center flex-col text-slate-500 animate-pulse">
                            <Briefcase className="w-16 h-16 mb-4 opacity-20" />
                            <p className="text-lg">Waiting for Agent Instructions...</p>
                        </div>
                    )}
                </div>

            </main>
        </div>
    );
};

const StatusStep = ({ title, active, completed }: { title: string, active: boolean, completed: boolean }) => (
    <div className="flex gap-4 items-start">
        <div className="relative mt-1">
            {completed ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : active ? (
                <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
            ) : (
                <div className="w-5 h-5 rounded-full border-2 border-slate-700 bg-slate-800" />
            )}
            {!completed && active && (
                <div className="absolute top-6 left-1/2 w-0.5 h-full -ml-[1px] bg-gradient-to-b from-cyan-400/50 to-transparent" />
            )}
        </div>
        <div>
            <p className={`font-medium ${active ? 'text-white' : 'text-slate-500'}`}>{title}</p>
            {active && !completed && <p className="text-xs text-cyan-400/70 mt-1">Working on it...</p>}
            {completed && <p className="text-xs text-emerald-400/70 mt-1">Completed</p>}
        </div>
    </div>
);

export default App;
