import React, { useState } from 'react';
import axios from 'axios';
import TerminalFeed from '../components/TerminalFeed';
import StatsGrid from '../components/StatsGrid';
import { cn } from '../lib/utils';
import { API_BASE } from '../lib/api';

interface LogEntry {
    timestamp: string;
    level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR';
    message: string;
    detail?: string;
}

const Dashboard = () => {
    const [jobTitle, setJobTitle] = useState('');
    const [location, setLocation] = useState('');
    const [keywords] = useState('');
    const [status, setStatus] = useState<'idle' | 'searching' | 'evaluating' | 'generating' | 'success'>('idle');
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [progress, setProgress] = useState(0);
    const [baseResumeText, setBaseResumeText] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    const addLog = (message: string, level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' = 'INFO', detail?: string) => {
        const timestamp = new Date().toLocaleTimeString('en-GB', { hour12: false });
        setLogs(prev => [...prev, { timestamp, level, message, detail }]);
    };

    const startSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!jobTitle || !location) return;

        setStatus('searching');
        setLogs([]);
        setProgress(0);
        addLog('Connecting to Agentic Core...', 'INFO');

        try {
            const apiBase = API_BASE;
            const res = await axios.post(`${apiBase}/api/jobs/search`, {
                job_title: jobTitle,
                location,
                keywords: keywords || 'General',
                resume_text: baseResumeText
            });
            const taskId = res.data.task_id;

            addLog(`Mission accepted. Task ID: ${taskId}`, 'SUCCESS');

            const pollStatus = async () => {
                try {
                    const statusRes = await axios.get(`${apiBase}/api/jobs/status/${taskId}`);
                    const data = statusRes.data;

                    if (data.status === 'SUCCESS') {
                        setStatus('success');
                        setProgress(100);
                        addLog('Mission objectives achieved!', 'SUCCESS', 'Check Resume Gallery for the final output.');
                    } else if (data.status === 'FAILURE') {
                        setStatus('idle');
                        addLog(`Mission failed: ${data.error}`, 'ERROR');
                    } else if (data.status === 'PROGRESS') {
                        const meta = data.meta;
                        if (meta) {
                            if (meta.progress !== undefined) setProgress(meta.progress);
                            if (meta.message) {
                                // Update status based on progress thresholds for the 3-step visualization
                                if (meta.progress < 40) setStatus('searching');
                                else if (meta.progress < 75) setStatus('evaluating');
                                else setStatus('generating');

                                addLog(meta.message, meta.level || 'INFO');
                            }
                        }
                        setTimeout(pollStatus, 1500);
                    } else {
                        // PENDING or other states
                        setTimeout(pollStatus, 2000);
                    }
                } catch {
                    addLog('Network sync error', 'WARN', 'Attempting reconnect...');
                    setTimeout(pollStatus, 3000);
                }
            };

            setTimeout(pollStatus, 1000);

        } catch {
            addLog('Mission abort: API unreachable', 'ERROR');
            setStatus('idle');
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await axios.post(`${API_BASE}/api/profile/upload`, formData);
            setBaseResumeText(res.data.full_text);
            addLog(`Intelligence Intercepted: ${file.name} processed`, 'SUCCESS');
        } catch (err) {
            console.error(err);
            addLog('Failed to intercept document.', 'ERROR');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header / Mission Brief */}
            <header className="flex justify-between items-end border-b border-primary/10 pb-6">
                <div>
                    <h2 className="text-3xl font-black text-slate-100 tracking-tight">Mission Control</h2>
                    <p className="text-slate-400 text-sm mt-1">Orchestrating career automation agents in real-time.</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex -space-x-2">
                        <div className="w-8 h-8 rounded-full border-2 border-[#0f2023] bg-slate-700" title="Agent Alpha"></div>
                        <div className="w-8 h-8 rounded-full border-2 border-[#0f2023] bg-slate-600" title="Agent Beta"></div>
                        <div className="w-8 h-8 rounded-full border-2 border-[#0f2023] bg-primary flex items-center justify-center text-[10px] font-bold text-[#0f2023]">+3</div>
                    </div>
                    <button className="bg-primary text-[#0f2023] font-bold px-4 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-primary/90 transition-all shadow-lg shadow-primary/20">
                        <span className="material-symbols-outlined text-sm font-bold">add</span> New Mission
                    </button>
                </div>
            </header>

            {/* Launch Section */}
            <section className="glass-panel rounded-2xl p-8 relative overflow-hidden group border-white/5 animate-glow-border">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] -z-10 group-hover:bg-primary/10 transition-all duration-700"></div>
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                            <span className="material-symbols-outlined text-primary text-sm font-bold">rocket</span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-100 uppercase tracking-tight">Initiate New Agent</h3>
                    </div>

                    <div className="flex items-center gap-3">
                        <input
                            type="file"
                            id="base-resume-upload"
                            className="hidden"
                            accept=".pdf"
                            onChange={handleFileUpload}
                        />
                        <button
                            type="button"
                            onClick={() => document.getElementById('base-resume-upload')?.click()}
                            disabled={isUploading}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-primary/20 text-primary hover:bg-primary/10 transition-all text-[10px] font-black uppercase tracking-widest disabled:opacity-50"
                        >
                            <span className={cn("material-symbols-outlined text-sm", isUploading && "animate-spin")}>
                                {isUploading ? 'sync' : 'upload_file'}
                            </span>
                            {baseResumeText ? 'Resume Loaded' : 'Upload Base Intel'}
                        </button>
                    </div>
                </div>

                {baseResumeText && (
                    <div className="mb-8 animate-in fade-in zoom-in-95 duration-500">
                        <div className="flex items-center justify-between mb-2 px-1">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Intercepted Profile Data (Editable)</label>
                            <button
                                onClick={() => setBaseResumeText('')}
                                className="text-[10px] font-bold text-red-400/60 hover:text-red-400 uppercase tracking-widest transition-colors"
                            >
                                Clear Intel
                            </button>
                        </div>
                        <textarea
                            value={baseResumeText}
                            onChange={(e) => setBaseResumeText(e.target.value)}
                            placeholder="Paste or upload your base resume here..."
                            className="w-full bg-[#050b0c]/50 border border-white/5 rounded-xl p-4 text-xs font-mono text-slate-400 placeholder:text-slate-700 focus:ring-1 focus:ring-primary/30 focus:border-primary/30 transition-all outline-none min-h-[120px] terminal-scroll"
                        />
                    </div>
                )}

                <form onSubmit={startSearch} className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end">
                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-primary uppercase tracking-[0.2em] ml-1 opacity-70">Job Title / Target</label>
                        <div className="relative group/input">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within/input:text-primary transition-colors flex items-center justify-center">
                                <span className="material-symbols-outlined text-xl">search</span>
                            </div>
                            <input
                                value={jobTitle}
                                onChange={e => setJobTitle(e.target.value)}
                                className="premium-input"
                                placeholder="Senior Frontend Engineer"
                                type="text"
                            />
                        </div>
                    </div>
                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-primary uppercase tracking-[0.2em] ml-1 opacity-70">Target Location</label>
                        <div className="relative group/input">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within/input:text-primary transition-colors flex items-center justify-center">
                                <span className="material-symbols-outlined text-xl">location_on</span>
                            </div>
                            <input
                                value={location}
                                onChange={e => setLocation(e.target.value)}
                                className="premium-input"
                                placeholder="Remote, USA"
                                type="text"
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={status !== 'idle' && status !== 'success'}
                        className="bg-primary text-[#0f2023] font-black h-[54px] rounded-xl flex items-center justify-center gap-3 shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 group/btn"
                    >
                        <span className="material-symbols-outlined font-black group-hover:translate-x-1 transition-transform">play_arrow</span>
                        <span className="tracking-widest text-xs">START MISSION</span>
                    </button>
                </form>
            </section>

            {/* Pipeline Visualization */}
            <section className="space-y-5">
                <div className="flex justify-between items-center px-2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Active Pipeline Flow</h3>
                    {status !== 'idle' && (
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] text-primary bg-primary/10 px-2.5 py-1 rounded-full font-bold uppercase tracking-tighter border border-primary/20">Alpha-Core Active</span>
                            <span className="text-[10px] text-slate-400 font-mono tracking-tighter">{progress}% Complete</span>
                        </div>
                    )}
                </div>
                <div className="relative glass-panel rounded-2xl p-10 flex justify-between items-center overflow-hidden">
                    <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-800 -translate-y-1/2 z-0 mx-10 max-w-[calc(100%-80px)] rounded-full">
                        <div
                            className="h-full bg-primary transition-all duration-1000 shadow-[0_0_15px_rgba(7,182,213,0.5)]"
                            style={{ width: `${progress}%` }}
                        ></div>
                    </div>

                    <StepItem
                        icon="dataset"
                        label="Scraping"
                        status={status === 'evaluating' || status === 'generating' || status === 'success' ? 'complete' : status === 'searching' ? 'active' : 'queued'}
                    />
                    <StepItem
                        icon="psychology"
                        label="Evaluating"
                        status={status === 'generating' || status === 'success' ? 'complete' : status === 'evaluating' ? 'active' : 'queued'}
                    />
                    <StepItem
                        icon="edit_note"
                        label="Tailoring"
                        status={status === 'success' ? 'complete' : status === 'generating' ? 'active' : 'queued'}
                    />
                </div>
            </section>

            {/* Logs & Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8">
                    <TerminalFeed logs={logs} isActive={status !== 'idle' && status !== 'success'} />
                </div>
                <div className="lg:col-span-4 self-end">
                    <StatsGrid />
                </div>
            </div>
        </div>
    );
};

const StepItem = ({ icon, label, status }: { icon: string, label: string, status: 'complete' | 'active' | 'queued' }) => (
    <div className={cn(
        "relative z-10 flex flex-col items-center gap-4 transition-all duration-500",
        status === 'queued' && "opacity-30 grayscale"
    )}>
        <div className={cn(
            "w-14 h-14 rounded-full flex items-center justify-center transition-all duration-500",
            status === 'complete' ? "bg-primary text-[#0f2023] shadow-[0_0_20px_rgba(7,182,213,0.3)]" :
                status === 'active' ? "bg-primary text-[#0f2023] animate-pulse shadow-[0_0_30px_rgba(7,182,213,0.6)]" :
                    "bg-slate-800 text-slate-500 border border-slate-700"
        )}>
            <span className="material-symbols-outlined font-black text-2xl">{icon}</span>
        </div>
        <div className="text-center">
            <p className={cn("text-sm font-bold", status === 'active' ? "text-primary" : "text-slate-100")}>{label}</p>
            <p className="text-[10px] text-primary uppercase font-bold tracking-widest mt-0.5">{status}</p>
        </div>
    </div>
);

export default Dashboard;
