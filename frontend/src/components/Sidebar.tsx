import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '../lib/utils';

const Sidebar = () => {
    const navItems = [
        { name: 'Mission Control', path: '/', icon: 'dashboard' },
        { name: 'Agent Status', path: '/status', icon: 'memory' },
        { name: 'Job Board', path: '/jobs', icon: 'work' },
        { name: 'Documents', path: '/resumes', icon: 'description' },
    ];

    return (
        <aside className="w-64 border-r border-primary/10 bg-[#0f2023]/50 backdrop-blur-xl flex flex-col shrink-0">
            <div className="p-6 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                    <span className="material-symbols-outlined text-[#0f2023] font-bold">rocket_launch</span>
                </div>
                <div className="flex flex-col">
                    <h1 className="text-slate-100 text-base font-bold tracking-tight">Agentic OS</h1>
                    <p className="text-primary text-[10px] font-bold uppercase tracking-widest">Active • v1.0.4</p>
                </div>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => cn(
                            "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group cursor-pointer",
                            isActive
                                ? "bg-primary/10 text-primary shadow-sm"
                                : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                        )}
                    >
                        {({ isActive }) => (
                            <>
                                <span className={cn(
                                    "material-symbols-outlined text-[22px]",
                                    "transition-transform group-hover:scale-110",
                                    isActive && "font-bold"
                                )}>
                                    {item.icon}
                                </span>
                                <p className={cn(
                                    "text-sm",
                                    isActive ? "font-bold" : "font-medium"
                                )}>
                                    {item.name}
                                </p>
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-primary/10">
                <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:bg-white/5 hover:text-slate-100 cursor-pointer transition-all group">
                    <span className="material-symbols-outlined text-[20px] group-hover:text-primary transition-colors">settings</span>
                    <p className="text-xs font-bold uppercase tracking-widest opacity-80">Settings</p>
                </div>

                {/* Resume Upload - Document Intelligence */}
                <div className="mt-4 px-3 flex flex-col gap-2">
                    <input
                        type="file"
                        id="sidebar-resume-upload"
                        className="hidden"
                        accept=".pdf"
                        onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const formData = new FormData();
                            formData.append('file', file);
                            try {
                                const res = await fetch('http://localhost:8019/api/profile/upload', {
                                    method: 'POST',
                                    body: formData
                                });
                                const data = await res.json();
                                alert(`Intelligence Intercepted: ${data.message}\n\nParsed Highlights: ${data.parsed_highlights}`);
                            } catch (err) {
                                console.error(err);
                                alert('Failed to intercept document.');
                            }
                        }}
                    />
                    <button
                        onClick={() => document.getElementById('sidebar-resume-upload')?.click()}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-primary/20 text-primary hover:bg-primary/10 transition-all duration-300 group overflow-hidden relative"
                    >
                        <div className="absolute inset-0 bg-primary/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                        <span className="material-symbols-outlined text-[20px] z-10 font-bold">cloud_upload</span>
                        <span className="text-[10px] font-black uppercase tracking-widest z-10">Upload Intel</span>
                    </button>
                </div>

                <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/10 relative overflow-hidden group animate-pulse-soft">
                    <div className="absolute top-0 right-0 w-12 h-12 bg-primary/10 rounded-full blur-xl -translate-y-1/2 translate-x-1/2 group-hover:bg-primary/20 transition-all duration-700"></div>
                    <div className="flex justify-between items-center mb-2">
                        <p className="text-[10px] text-primary font-black uppercase tracking-[0.15em]">Core Engine</p>
                        <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(7,182,213,0.8)]"></span>
                            <span className="text-[9px] text-primary font-black">NOMINAL</span>
                        </div>
                    </div>
                    <div className="w-full bg-slate-800/50 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-primary h-full w-[94%] shadow-[0_0_8px_rgba(7,182,213,0.4)] transition-all duration-[2000ms]"></div>
                    </div>
                    <div className="flex justify-between items-center mt-3">
                        <p className="text-[9px] text-slate-500 font-bold">Latency: 12ms</p>
                        <p className="text-[9px] text-slate-400 font-black">V1.0.4</p>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
