import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { API_BASE } from '../lib/api';

interface Resume {
    id: number;
    job_id: number;
    resume_content: string;
    resume_format: string;
    created_at: string;
}

const ResumeGallery = () => {
    const [resumes, setResumes] = useState<Resume[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchResumes = async () => {
            try {
                const res = await axios.get(`${API_BASE}/api/resumes`);
                setResumes(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchResumes();
    }, []);

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <header className="flex justify-between items-end border-b border-primary/10 pb-6">
                <div>
                    <h2 className="text-3xl font-black text-slate-100 tracking-tight">Agent Artifacts</h2>
                    <p className="text-slate-400 text-sm mt-1">Generated resumes and professional profiles.</p>
                </div>
            </header>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="glass-panel rounded-2xl p-6 h-64 animate-pulse" />
                    ))}
                </div>
            ) : resumes.length === 0 ? (
                <div className="py-24 text-center bg-primary/5 rounded-3xl border border-primary/10 border-dashed">
                    <span className="material-symbols-outlined text-6xl text-slate-700 mb-4 font-thin">description</span>
                    <p className="text-slate-500 text-lg font-medium">No artifacts found in the system matrix.</p>
                    <button onClick={() => navigate('/')} className="mt-4 text-primary font-bold hover:underline transition-all underline-offset-8 uppercase tracking-widest text-xs">Initiate Mission →</button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {resumes.map((resume) => (
                        <div key={resume.id} className="glass-panel rounded-2xl p-6 hover:shadow-2xl hover:shadow-primary/5 transition-all group flex flex-col justify-between border-b-2 border-b-transparent hover:border-b-primary">
                            <div>
                                <div className="flex justify-between items-start mb-6">
                                    <div className="bg-primary/10 p-2.5 rounded-2xl group-hover:bg-primary transition-all duration-300">
                                        <span className="material-symbols-outlined text-primary group-hover:text-[#0f2023] text-2xl font-bold transition-colors">file_present</span>
                                    </div>
                                    <span className={cn(
                                        "text-[9px] font-black px-3 py-1 rounded-full tracking-[0.15em] uppercase border transition-all",
                                        resume.resume_format === 'latex'
                                            ? "bg-gradient-to-r from-indigo-500/10 to-purple-500/10 text-indigo-400 border-indigo-500/30 shadow-[0_0_10px_rgba(99,102,241,0.1)]"
                                            : "bg-primary/10 text-primary border-primary/20"
                                    )}>
                                        {resume.resume_format === 'latex' ? 'Premium LaTeX' : resume.resume_format}
                                    </span>
                                </div>

                                <h3 className="text-lg font-bold text-slate-100 mb-4 line-clamp-1 tracking-tight">Profile Artifact #{resume.id}</h3>

                                <div className="space-y-2.5 mb-8">
                                    <div className="flex items-center gap-2.5 text-slate-500 text-[11px] font-bold tracking-tight">
                                        <span className="material-symbols-outlined text-sm text-primary">calendar_today</span>
                                        <span>{new Date(resume.created_at).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center gap-2.5 text-slate-500 text-[11px] font-bold tracking-tight">
                                        <span className="material-symbols-outlined text-sm text-primary">tag</span>
                                        <span>Link ID: {resume.job_id}</span>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => navigate(`/resumes/edit/${resume.id}`)}
                                className="w-full bg-slate-800/80 hover:bg-primary text-slate-100 hover:text-[#0f2023] font-black py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 border border-slate-700 hover:border-transparent uppercase tracking-widest text-[10px]"
                            >
                                <span className="material-symbols-outlined text-sm font-bold">edit_note</span>
                                Modify Artifact
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ResumeGallery;
