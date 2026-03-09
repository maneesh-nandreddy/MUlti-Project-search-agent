import { useEffect, useState } from 'react';
import axios from 'axios';
import { cn } from '../lib/utils';
import { API_BASE } from '../lib/api';

interface StatItem {
    label: string;
    value: string | number;
    isPrimary?: boolean;
}

const StatsGrid = () => {
    const [stats, setStats] = useState<StatItem[]>([
        { label: 'Total Scraped', value: '1,204' },
        { label: 'High Alignment', value: '0', isPrimary: true },
        { label: 'Applications Sent', value: '0' },
        { label: 'Interviews Booked', value: '2', isPrimary: true },
    ]);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get(`${API_BASE}/api/stats`);
                setStats([
                    { label: 'Total Scraped', value: res.data.total_scraped.toLocaleString() },
                    { label: 'High Alignment', value: res.data.high_alignment, isPrimary: true },
                    { label: 'Applications Sent', value: res.data.applications_sent },
                    { label: 'Interviews Booked', value: res.data.interviews_booked, isPrimary: true },
                ]);
            } catch (err) {
                console.error('Failed to fetch stats', err);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pb-10">
            {stats.map((stat, index) => (
                <div
                    key={index}
                    className={cn(
                        "glass-panel p-6 rounded-xl transition-all duration-300 hover:scale-[1.02]",
                        stat.isPrimary ? "border-primary/40 bg-primary/5 shadow-lg shadow-primary/5" : "hover:border-primary/20"
                    )}
                >
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
                    <p className={cn(
                        "text-3xl font-black tracking-tight",
                        stat.isPrimary ? "text-primary" : "text-slate-100"
                    )}>
                        {stat.value}
                    </p>
                </div>
            ))}
        </div>
    );
};

export default StatsGrid;
