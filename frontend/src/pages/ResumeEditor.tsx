import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { API_BASE } from '../lib/api';

const ResumeEditor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [content, setContent] = useState('');
    const [format, setFormat] = useState('latex');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeFile, setActiveFile] = useState('main.tex');

    useEffect(() => {
        const fetchResume = async () => {
            if (!id) {
                // Mock default LaTeX content
                setContent('\\documentclass{resume}\n\\usepackage[left=0.75in,top=0.6in,right=0.75in,bottom=0.6in]{geometry}\n\n\\name{Alex Architect}\n\\address{San Francisco, CA}\n\\contact{alex@agentic.os | 555-0123}\n\n\\begin{document}\n\n% AI Generated Impact Statement\n\\begin{rSection}{Experience}\n\n\\begin{rSubsection}{Agentic Systems}{2022 - Present}{Senior Engineer}{Remote}\n\\item Spearheaded the development of a distributed career OS.\n\\item Optimized bullet point generation latency by 45\\%.\n\\item Managed a team of 12 AI agents for automated testing.\n\\end{rSubsection}\n\n\\end{rSection}\n\\end{document}');
                setLoading(false);
                return;
            }
            try {
                const res = await axios.get(`${API_BASE}/api/resumes/${id}`);
                setContent(res.data.resume_content);
                setFormat(res.data.resume_format || 'latex');
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchResume();
    }, [id]);

    const handleSave = async () => {
        if (!id) return;
        setSaving(true);
        try {
            await axios.put(`${API_BASE}/api/resumes/${id}`, {
                resume_content: content,
                resume_format: format
            });
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    const handleAIRefactor = async () => {
        setSaving(true);
        // Simulate Agentic Refactor logic
        setTimeout(() => {
            setContent(prev => {
                if (prev.includes('AI-Optimized')) return prev;
                return prev.replace('\\begin{document}', '\\begin{document}\n% AI-Optimized for High-Alignment Mission\n');
            });
            setSaving(false);
        }, 1500);
    };

    if (loading) return (
        <div className="p-24 flex flex-col items-center justify-center animate-pulse-soft">
            <span className="material-symbols-outlined text-6xl text-primary font-thin animate-spin mb-4">memory</span>
            <p className="text-slate-500 font-black uppercase tracking-[0.25em] text-sm">Decoding Matrix Artifact...</p>
        </div>
    );

    return (
        <div className="h-[calc(100vh-80px)] flex flex-col -m-10 box-border overflow-hidden bg-background-dark font-display">
            {/* Top Navigation Bar */}
            <header className="flex items-center justify-between border-b border-[#1e2e31] bg-[#0f2023] px-6 py-3 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="text-primary hover:scale-110 transition-transform cursor-pointer" onClick={() => navigate('/resumes')}>
                        <span className="material-symbols-outlined text-3xl font-bold">architecture</span>
                    </div>
                    <div>
                        <h2 className="text-slate-100 text-sm font-bold leading-tight uppercase tracking-widest">LaTeX Architect</h2>
                        <p className="text-xs text-slate-400 font-medium">Agentic Career OS <span className="mx-1 text-primary/30">•</span> v2.4.0</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="hidden md:flex items-center gap-6 mr-6 border-r border-[#1e2e31] pr-6">
                        <button className="text-slate-400 text-sm hover:text-primary transition-colors font-medium">File</button>
                        <button className="text-slate-400 text-sm hover:text-primary transition-colors font-medium">Edit</button>
                        <button className="text-slate-400 text-sm hover:text-primary transition-colors font-medium">Templates</button>
                    </div>
                    <div className="flex gap-2">
                        <button
                            className="group flex items-center justify-center gap-2 px-4 py-2 bg-slate-800/50 text-slate-400 border border-slate-700/50 rounded-lg hover:bg-slate-700/50 hover:text-slate-100 transition-all text-xs font-black uppercase tracking-widest"
                            onClick={() => {
                                const hasDocClass = content.includes('\\documentclass');
                                const hasBeginDoc = content.includes('\\begin{document}');
                                alert(hasDocClass && hasBeginDoc ? "Matrix Structure Valid: Ready for compilation." : "Matrix Warning: Missing core LaTeX structures.");
                            }}
                        >
                            <span className="material-symbols-outlined text-lg">fact_check</span>
                            Pre-check
                        </button>
                        <button
                            onClick={handleAIRefactor}
                            disabled={saving}
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg hover:bg-indigo-500/20 hover:text-indigo-300 transition-all text-xs font-black uppercase tracking-widest disabled:opacity-50"
                        >
                            <span className={cn("material-symbols-outlined text-lg", saving && "animate-spin")}>precision_manufacturing</span>
                            AI Refactor
                        </button>
                        <button
                            onClick={async () => {
                                if (!id) return;
                                setSaving(true);
                                try {
                                    await handleSave();
                                    // Visual feedback for compilation start
                                    const link = document.createElement('a');
                                    link.href = `${API_BASE}/api/resumes/${id}/compile`;
                                    link.target = '_blank';
                                    link.click();
                                } finally {
                                    setSaving(false);
                                }
                            }}
                            disabled={saving}
                            className="flex items-center justify-center gap-2 px-5 py-2 bg-primary text-[#0f2023] rounded-lg hover:brightness-110 active:scale-95 transition-all text-xs font-black uppercase tracking-widest shadow-lg shadow-primary/20 disabled:opacity-50"
                        >
                            <span className={cn("material-symbols-outlined text-lg", saving && "animate-spin")}>
                                {saving ? 'sync' : 'picture_as_pdf'}
                            </span>
                            {saving ? 'Processing...' : 'Compile PDF'}
                        </button>
                    </div>
                    <div className="ml-4 flex items-center gap-3 pl-4 border-l border-[#1e2e31]">
                        <div className="size-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-primary font-black text-[10px] tracking-tighter">MR</div>
                    </div>
                </div>
            </header>

            <main className="flex flex-1 overflow-hidden">
                {/* Sidebar Navigator */}
                <aside className="w-64 border-r border-[#1e2e31] flex flex-col bg-[#0f2023] shrink-0">
                    <div className="p-4 space-y-1 overflow-y-auto terminal-scroll flex-1">
                        <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-5 px-3">Project Navigator</div>

                        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary/10 text-primary group transition-all">
                            <span className="material-symbols-outlined text-xl">folder_open</span>
                            <span className="text-sm font-bold tracking-tight">Artifacts</span>
                            <span className="material-symbols-outlined text-xs ml-auto font-bold">expand_more</span>
                        </button>

                        <div className="ml-4 pl-4 border-l border-[#1e2e31] space-y-1 mt-2">
                            <button
                                onClick={() => setActiveFile('main.tex')}
                                className={cn(
                                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all group",
                                    activeFile === 'main.tex' ? "text-primary bg-primary/5 shadow-sm" : "text-slate-500 hover:text-slate-100"
                                )}
                            >
                                <span className="material-symbols-outlined text-lg font-medium">description</span>
                                <span className="text-xs font-bold tracking-tight">main.tex</span>
                            </button>
                            <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-slate-500 hover:text-slate-100 transition-all group">
                                <span className="material-symbols-outlined text-lg font-medium">settings_b_roll</span>
                                <span className="text-xs font-bold tracking-tight">styles.cls</span>
                            </button>
                        </div>

                        <div className="pt-8">
                            <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-5 px-3">Agentic Matrix</div>
                            <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-slate-500 hover:bg-white/5 hover:text-slate-100 transition-all group">
                                <span className="material-symbols-outlined text-xl">history</span>
                                <span className="text-xs font-bold tracking-tight">Versions</span>
                            </button>
                        </div>
                    </div>

                    {/* AI Status */}
                    <div className="p-5 bg-primary/5 border-t border-[#1e2e31] relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-16 h-16 bg-primary/10 rounded-full blur-2xl -z-10 group-hover:bg-primary/20 transition-all duration-500"></div>
                        <div className="flex items-center gap-3 mb-3">
                            <div className="relative">
                                <span className="material-symbols-outlined text-primary font-bold">psychology</span>
                                <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full border-2 border-[#1e2e31]"></span>
                            </div>
                            <span className="text-[10px] font-black text-slate-200 uppercase tracking-widest">Agent Active</span>
                        </div>
                        <p className="text-[10px] text-slate-500 mb-3 font-medium leading-relaxed italic">Ready to optimize bullet points for target JD alignment.</p>
                        <div className="w-full bg-[#1e2e31] rounded-full h-1 overflow-hidden">
                            <div className="bg-primary h-full rounded-full w-3/4 shadow-[0_0_10px_rgba(7,182,213,0.3)]"></div>
                        </div>
                    </div>
                </aside>

                {/* Main Workspace */}
                <section className="flex-1 flex overflow-hidden">
                    {/* Code Editor Matrix */}
                    <div className="w-1/2 flex flex-col border-r border-[#1e2e31] bg-[#0d1617]">
                        <div className="flex items-center bg-[#111b1d] border-b border-[#1e2e31] h-10 px-4">
                            <div className="flex items-center gap-2 px-4 h-full border-b-2 border-primary bg-[#1a2729] text-primary">
                                <span className="material-symbols-outlined text-sm font-bold">description</span>
                                <span className="text-[10px] font-black uppercase tracking-[0.2em]">{activeFile}</span>
                            </div>
                        </div>

                        <div className="flex-1 flex font-mono text-sm overflow-hidden group">
                            <div className="bg-[#0b1213] text-slate-600 text-right select-none py-6 px-4 border-r border-slate-800/50 w-14 shrink-0 text-xs font-medium">
                                {Array.from({ length: 30 }).map((_, i) => (
                                    <div key={i} className="leading-relaxed">{i + 1}</div>
                                ))}
                            </div>
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                className="flex-1 bg-transparent text-slate-300 p-6 focus:outline-none resize-none terminal-scroll leading-relaxed placeholder:text-slate-800 caret-primary"
                                spellCheck={false}
                            />
                        </div>

                        {/* Editor Footer */}
                        <div className="flex items-center justify-between px-6 py-2.5 bg-[#0f2023] border-t border-[#1e2e31] text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">
                            <div className="flex gap-6">
                                <span>Matrix: Pos 14, 21</span>
                                <span>Encoding: UTF-8</span>
                            </div>
                            <div className="flex gap-4">
                                <span className="text-primary flex items-center gap-1.5 font-black">
                                    <span className="material-symbols-outlined text-xs font-bold animate-pulse-soft">check_circle</span>
                                    Sync: Operational
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Preview Panel (A4 Mode) */}
                    <div className="w-1/2 bg-slate-900/50 p-10 flex justify-center overflow-y-auto terminal-scroll">
                        <div className="bg-white text-black shadow-2xl w-[210mm] min-h-[297mm] p-[20mm] transform scale-90 origin-top mb-16 relative">
                            {/* Watermark */}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none">
                                <span className="text-9xl font-black -rotate-45 uppercase tracking-[0.5em] text-black">Draft</span>
                            </div>

                            <div className="text-center mb-10">
                                <h1 className="text-4xl font-black tracking-tighter uppercase border-b-2 border-black pb-3 mb-3 font-display">Alex Architect</h1>
                                <p className="text-sm font-bold text-slate-700 tracking-wide">San Francisco, CA • alex@agentic.os • 555-0123</p>
                            </div>

                            <div className="mb-8">
                                <h2 className="text-lg font-black uppercase tracking-[0.2em] bg-slate-50 px-3 py-1.5 mb-5 border-l-4 border-black">Professional Experience</h2>

                                <div className="mb-6 group/item">
                                    <div className="flex justify-between items-baseline mb-1">
                                        <h3 className="font-black text-base uppercase tracking-tight">Agentic Systems</h3>
                                        <span className="text-sm font-bold italic">2022 – Present</span>
                                    </div>
                                    <div className="flex justify-between items-baseline mb-3">
                                        <span className="italic font-bold text-sm text-slate-600">Senior Software Engineer</span>
                                        <span className="text-sm font-medium">Remote</span>
                                    </div>
                                    <ul className="list-disc ml-6 text-sm space-y-2 leading-relaxed font-medium">
                                        <li>Spearheaded the development of a distributed career OS using React and Rust core.</li>
                                        <li className="bg-primary/5 border-l-2 border-primary pl-3 py-1">Optimized bullet point generation latency by 45% using LLM orchestration layers and vector search.</li>
                                        <li>Managed a team of 12 AI agents for automated regression testing and high-throughput CI/CD pipelines.</li>
                                    </ul>
                                </div>

                                <div className="mb-6">
                                    <div className="flex justify-between items-baseline mb-1">
                                        <h3 className="font-black text-base uppercase tracking-tight">Cloud Architectures Inc.</h3>
                                        <span className="text-sm font-bold italic">2019 – 2022</span>
                                    </div>
                                    <div className="flex justify-between items-baseline mb-3">
                                        <span className="italic font-bold text-sm text-slate-600">Fullstack Developer</span>
                                        <span className="text-sm font-medium text-slate-600">Seattle, WA</span>
                                    </div>
                                    <ul className="list-disc ml-6 text-sm space-y-2 leading-relaxed font-medium">
                                        <li>Built and scaled a data visualization dashboard for Fortune 500 clients using D3.js.</li>
                                        <li>Implemented secure OAuth2 authentication flow across 15+ distributed microservices.</li>
                                    </ul>
                                </div>
                            </div>

                            <div>
                                <h2 className="text-lg font-black uppercase tracking-[0.2em] bg-slate-50 px-3 py-1.5 mb-5 border-l-4 border-black">Core Competencies</h2>
                                <div className="flex flex-wrap gap-y-1 text-sm font-medium">
                                    <span className="font-bold mr-2 uppercase tracking-tighter shadow-sm bg-slate-100 px-2 py-0.5 rounded">Languages:</span> TypeScript, Python, Rust, Go, LaTeX
                                </div>
                                <div className="flex flex-wrap gap-y-1 text-sm font-medium mt-3">
                                    <span className="font-bold mr-2 uppercase tracking-tighter shadow-sm bg-slate-100 px-2 py-0.5 rounded">Infra:</span> AWS, Kubernetes, Docker, Terraform
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Floating Quick Actions */}
            <div className="fixed bottom-8 right-8 flex flex-col gap-4">
                <button className="size-14 bg-primary text-[#0f2023] rounded-full flex items-center justify-center shadow-2xl shadow-primary/40 hover:scale-110 active:scale-95 transition-all group z-30">
                    <span className="material-symbols-outlined font-black text-2xl group-hover:rotate-12 transition-transform">bolt</span>
                </button>
            </div>
        </div>
    );
};

export default ResumeEditor;
