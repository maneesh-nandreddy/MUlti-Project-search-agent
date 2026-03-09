import React from 'react';
import { cn } from '../lib/utils';

interface LogEntry {
    timestamp: string;
    level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR';
    message: string;
    detail?: string;
}

interface TerminalFeedProps {
    logs: LogEntry[];
    isActive?: boolean;
}

const TerminalFeed: React.FC<TerminalFeedProps> = ({ logs, isActive = true }) => {
    return (
        <section className="space-y-4">
            <div className="flex justify-between items-center px-1">
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Telemetry / Logic Logs</h3>
                <div className="flex gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-500/30"></div>
                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-500/30"></div>
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500/30"></div>
                </div>
            </div>

            <div className="bg-[#050b0c]/80 backdrop-blur-md border border-primary/10 rounded-xl overflow-hidden shadow-2xl">
                <div className="bg-primary/5 px-4 py-2.5 border-b border-primary/10 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[14px] text-primary/70">terminal</span>
                        <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">AOS-Terminal v4.2</span>
                    </div>
                    {isActive && (
                        <span className="text-[9px] font-mono text-primary animate-pulse flex items-center gap-1.5 font-bold">
                            <span className="w-1 h-1 rounded-full bg-primary shadow-[0_0_8px_rgba(7,182,213,0.8)]"></span>
                            ACTIVE_STREAM
                        </span>
                    )}
                </div>

                <div className="p-5 font-mono text-[12px] space-y-1.5 h-72 overflow-y-auto terminal-scroll">
                    {logs.length === 0 && !isActive && (
                        <div className="h-full flex items-center justify-center text-slate-700 italic">
                            Awaiting mission initialization...
                        </div>
                    )}
                    {logs.map((log, index) => (
                        <div key={index} className="flex flex-col border-l border-white/5 pl-3 py-0.5 hover:bg-white/[0.02] transition-colors">
                            <p className="leading-relaxed">
                                <span className="text-slate-600 mr-2 text-[10px]">{log.timestamp}</span>
                                <span className={cn(
                                    "px-1.5 py-0.5 rounded-[4px] text-[9px] font-black uppercase tracking-tighter mr-2",
                                    log.level === 'INFO' && "bg-primary/10 text-primary",
                                    log.level === 'SUCCESS' && "bg-green-500/10 text-green-400",
                                    log.level === 'WARN' && "bg-yellow-500/10 text-yellow-500",
                                    log.level === 'ERROR' && "bg-red-500/10 text-red-500"
                                )}>
                                    {log.level}
                                </span>
                                <span className="text-slate-300 font-medium">{log.message}</span>
                            </p>
                            {log.detail && (
                                <p className="text-slate-500 ml-4 py-1 text-[11px] border-l border-primary/10 pl-3 mt-1 italic">
                                    <span className="text-primary/30 mr-2">↳</span> {log.detail}
                                </p>
                            )}
                        </div>
                    ))}
                    {isActive && <div className="w-2 h-4 bg-primary/40 animate-pulse inline-block align-middle ml-1"></div>}
                </div>
            </div>
        </section>
    );
};

export default TerminalFeed;
