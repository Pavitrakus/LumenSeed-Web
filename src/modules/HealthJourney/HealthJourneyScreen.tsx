// Health Journey Timeline - GitHub-style Activity Heatmap
import { useState, useMemo } from 'react';
import {
    GitBranch,
    Activity,
    FileText,
    MessageCircle,
    Heart,
    Eye,
    TrendingUp
} from 'lucide-react';
import { useHealthData } from '../../contexts/HealthDataContext';

interface DayActivity {
    date: Date;
    count: number;
    details: {
        reports: number;
        chats: number;
        scans: number;
        vitals: number;
    };
}

export function HealthJourneyScreen() {
    const { timelineData } = useHealthData();
    const [selectedDay, setSelectedDay] = useState<DayActivity | null>(null);

    // Generate 365 days of timeline data
    const timelineDays = useMemo(() => {
        const days: DayActivity[] = [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (let i = 364; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);

            const dateKey = date.toISOString().split('T')[0];
            const savedData = timelineData[dateKey];

            days.push({
                date,
                count: savedData?.count || 0,
                details: savedData?.details || { reports: 0, chats: 0, scans: 0, vitals: 0 }
            });
        }

        return days;
    }, [timelineData]);

    // Calculate stats
    const stats = useMemo(() => {
        const total = timelineDays.reduce((sum, d) => sum + d.count, 0);
        const activeDays = timelineDays.filter(d => d.count > 0).length;
        const streak = calculateStreak(timelineDays);
        const maxDay = Math.max(...timelineDays.map(d => d.count));
        return { total, activeDays, streak, maxDay };
    }, [timelineDays]);

    function calculateStreak(days: DayActivity[]): number {
        let streak = 0;
        for (let i = days.length - 1; i >= 0; i--) {
            if (days[i].count > 0) streak++;
            else break;
        }
        return streak;
    }

    const getIntensityClass = (count: number) => {
        if (count === 0) return 'bg-gray-100 dark:bg-slate-700';
        if (count === 1) return 'bg-green-200';
        if (count === 2) return 'bg-green-400';
        if (count === 3) return 'bg-green-500';
        return 'bg-green-600';
    };

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    // Get month labels for the grid
    const getMonthLabels = () => {
        const labels: { month: string; col: number }[] = [];
        let currentMonth = -1;

        timelineDays.forEach((day, index) => {
            const month = day.date.getMonth();
            if (month !== currentMonth) {
                currentMonth = month;
                labels.push({ month: months[month], col: Math.floor(index / 7) });
            }
        });

        return labels;
    };

    const handleDayClick = (day: DayActivity) => {
        setSelectedDay(day);
    };

    return (
        <section className="h-full flex flex-col glass-panel rounded-[2.5rem] p-6 md:p-8 animate-pop-in shadow-2xl relative overflow-hidden">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-slate-800 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-green-400 to-emerald-500 flex items-center justify-center text-white shadow-lg shadow-green-400/30">
                            <GitBranch className="w-5 h-5" />
                        </div>
                        Health <span className="bg-gradient-to-r from-green-400 to-emerald-600 text-transparent bg-clip-text">Journey</span>
                    </h2>
                    <p className="text-slate-500 text-sm mt-1 ml-[52px]">Your 365-day wellness activity portfolio</p>
                </div>

                {/* Legend */}
                <div className="flex gap-2 text-xs font-bold text-slate-400 items-center bg-white/50 px-4 py-2 rounded-full">
                    <span>Less</span>
                    <div className="w-3 h-3 bg-gray-100 rounded-sm"></div>
                    <div className="w-3 h-3 bg-green-200 rounded-sm"></div>
                    <div className="w-3 h-3 bg-green-400 rounded-sm"></div>
                    <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
                    <div className="w-3 h-3 bg-green-600 rounded-sm"></div>
                    <span>More</span>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                <div className="bg-white/60 backdrop-blur rounded-2xl p-4 border border-white/60">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total Activities</p>
                    <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
                </div>
                <div className="bg-white/60 backdrop-blur rounded-2xl p-4 border border-white/60">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Active Days</p>
                    <p className="text-2xl font-bold text-green-600">{stats.activeDays}</p>
                </div>
                <div className="bg-white/60 backdrop-blur rounded-2xl p-4 border border-white/60">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Current Streak</p>
                    <p className="text-2xl font-bold text-orange-500">{stats.streak} 🔥</p>
                </div>
                <div className="bg-white/60 backdrop-blur rounded-2xl p-4 border border-white/60">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Best Day</p>
                    <p className="text-2xl font-bold text-purple-600">{stats.maxDay}</p>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col lg:flex-row gap-6 overflow-hidden">

                {/* Heatmap Container */}
                <div className="flex-1 bg-white/50 rounded-2xl p-6 border border-white/60 overflow-hidden">
                    <div className="overflow-x-auto pb-4 no-scrollbar">
                        <div className="min-w-max">
                            {/* Month Labels */}
                            <div className="flex text-[10px] text-slate-400 mb-2 pl-8">
                                {getMonthLabels().map((label, i) => (
                                    <span
                                        key={i}
                                        className="absolute"
                                        style={{ left: `${label.col * 14 + 32}px` }}
                                    >
                                        {label.month}
                                    </span>
                                ))}
                            </div>

                            {/* Weekday Labels + Grid */}
                            <div className="flex gap-1">
                                <div className="flex flex-col gap-1 text-[10px] text-slate-400 mr-2 pt-4">
                                    <span className="h-3">Mon</span>
                                    <span className="h-3"></span>
                                    <span className="h-3">Wed</span>
                                    <span className="h-3"></span>
                                    <span className="h-3">Fri</span>
                                    <span className="h-3"></span>
                                    <span className="h-3">Sun</span>
                                </div>

                                {/* Heatmap Grid */}
                                <div
                                    className="grid gap-[3px]"
                                    style={{
                                        gridTemplateRows: 'repeat(7, 12px)',
                                        gridAutoFlow: 'column',
                                        gridAutoColumns: '12px'
                                    }}
                                >
                                    {timelineDays.map((day, i) => (
                                        <div
                                            key={i}
                                            onClick={() => handleDayClick(day)}
                                            className={`w-3 h-3 rounded-[3px] ${getIntensityClass(day.count)} 
                                                hover:ring-2 hover:ring-slate-400 hover:scale-125 
                                                transition-all cursor-pointer
                                                ${i === timelineDays.length - 1 ? 'ring-2 ring-slate-300' : ''}`}
                                            title={`${day.date.toDateString()}: ${day.count} activities`}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Day Details Panel */}
                <div className="w-full lg:w-80 bg-white/60 backdrop-blur rounded-2xl p-6 border border-white/60 overflow-y-auto">
                    {selectedDay ? (
                        <div className="space-y-4 animate-pop-in">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-bold text-slate-800">
                                    {selectedDay.date.toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric'
                                    })}
                                </h3>
                                {selectedDay.count > 0 && (
                                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                                        {selectedDay.count} Activities
                                    </span>
                                )}
                            </div>

                            {selectedDay.count > 0 ? (
                                <div className="space-y-3">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-teal-50 p-3 rounded-xl border border-teal-100">
                                            <div className="flex items-center gap-2 mb-1">
                                                <FileText className="w-4 h-4 text-teal-600" />
                                                <span className="text-xs font-bold text-teal-600">Reports</span>
                                            </div>
                                            <p className="text-xl font-bold text-teal-700">{selectedDay.details.reports}</p>
                                        </div>
                                        <div className="bg-pink-50 p-3 rounded-xl border border-pink-100">
                                            <div className="flex items-center gap-2 mb-1">
                                                <MessageCircle className="w-4 h-4 text-pink-600" />
                                                <span className="text-xs font-bold text-pink-600">Chats</span>
                                            </div>
                                            <p className="text-xl font-bold text-pink-700">{selectedDay.details.chats}</p>
                                        </div>
                                        <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Eye className="w-4 h-4 text-indigo-600" />
                                                <span className="text-xs font-bold text-indigo-600">Scans</span>
                                            </div>
                                            <p className="text-xl font-bold text-indigo-700">{selectedDay.details.scans}</p>
                                        </div>
                                        <div className="bg-red-50 p-3 rounded-xl border border-red-100">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Heart className="w-4 h-4 text-red-500" />
                                                <span className="text-xs font-bold text-red-500">Vitals</span>
                                            </div>
                                            <p className="text-xl font-bold text-red-600">{selectedDay.details.vitals}</p>
                                        </div>
                                    </div>

                                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border border-green-100">
                                        <div className="flex items-center gap-2 mb-2">
                                            <TrendingUp className="w-4 h-4 text-green-600" />
                                            <span className="text-xs font-bold text-green-600 uppercase tracking-wider">Daily Summary</span>
                                        </div>
                                        <p className="text-sm text-slate-600">
                                            You were active with your health tracking on this day. Keep up the great work! 💪
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-8 opacity-60">
                                    <Activity className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                                    <p className="text-sm text-slate-400 font-medium">No activity recorded</p>
                                    <p className="text-xs text-slate-400 mt-1">Use the health modules to build your journey!</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4 animate-bounce-slight">
                                <GitBranch className="w-8 h-8 text-slate-300" />
                            </div>
                            <p className="text-sm font-bold">Select a day</p>
                            <p className="text-xs mt-1">Click on any square to view details</p>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
// updated route
// updated component
// updated handler
// updated model
// updated emitter
// updated provider
// updated transformer
// updated state
// updated parser
