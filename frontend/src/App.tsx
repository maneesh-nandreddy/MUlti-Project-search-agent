import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import JobsLibrary from './pages/JobsLibrary';
import ResumeGallery from './pages/ResumeGallery';
import ResumeEditor from './pages/ResumeEditor';

const App = () => {
    return (
        <BrowserRouter>
            <div className="flex h-screen overflow-hidden bg-background-dark text-slate-300 font-display transition-colors duration-500 selection:bg-primary/30">
                {/* Background Grid Pattern */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none -z-10" style={{ backgroundImage: 'radial-gradient(var(--color-primary) 0.5px, transparent 0.5px)', backgroundSize: '24px 24px' }}></div>

                {/* Rebranded Sidebar */}
                <Sidebar />

                {/* Execution Core Area */}
                <main className="flex-1 overflow-y-auto relative bg-background-dark/20 flex flex-col">
                    {/* Top Right Glow */}
                    <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[140px] -z-10 pointer-events-none"></div>

                    <div className="flex-1 p-10 max-w-[1400px] mx-auto w-full">
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/jobs" element={<JobsLibrary />} />
                            <Route path="/resumes" element={<ResumeGallery />} />
                            <Route path="/resumes/edit/:id" element={<ResumeEditor />} />
                            <Route path="/resumes/new" element={<ResumeEditor />} />
                            <Route path="/settings" element={<div className="p-20 text-center"><h2 className="text-2xl font-black text-slate-100 opacity-20 uppercase tracking-[0.5em]">Settings Panel</h2><p className="text-slate-500 mt-4 tracking-widest text-xs uppercase font-bold">Preferences coming soon...</p></div>} />
                            {/* Potential Status/Monitoring page */}
                            <Route path="/status" element={<div className="p-20 text-center"><h2 className="text-2xl font-black text-slate-100 opacity-20 uppercase tracking-[0.5em]">System Monitor Offline</h2><p className="text-slate-500 mt-4 tracking-widest text-xs uppercase font-bold">Awaiting Agentic OS Core expansion...</p></div>} />
                        </Routes>
                    </div>
                </main>
            </div>
        </BrowserRouter>
    );
};

export default App;
