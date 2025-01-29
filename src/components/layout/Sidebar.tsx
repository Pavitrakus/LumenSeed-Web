// Sidebar Navigation Component
import {
    FileText,
    MessageCircleHeart,
    Eye,
    Settings,
    Heart,
    LogOut,
    Clock,
    GitBranch
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useHealthData } from '../../contexts/HealthDataContext';

export type ModuleType = 'medigen' | 'carechat' | 'diagnovision' | 'timeline' | 'settings';

interface SidebarProps {
    activeModule: ModuleType;
    onModuleChange: (module: ModuleType) => void;
    isOpen: boolean;
    onClose: () => void;
}

const modules = [
    { id: 'medigen' as ModuleType, name: 'MediGen', subtitle: 'Interpreter', icon: FileText, color: 'text-teal-500' },
    { id: 'carechat' as ModuleType, name: 'CareChat', subtitle: 'Wellness Pal', icon: MessageCircleHeart, color: 'text-pink-500' },
    { id: 'diagnovision' as ModuleType, name: 'DiagnoVision', subtitle: 'Visual Scan', icon: Eye, color: 'text-indigo-500' },
];

export function Sidebar({ activeModule, onModuleChange, isOpen, onClose }: SidebarProps) {
    const { userName, signOut, user } = useAuth();
    const { chatSessions, reports } = useHealthData();

    const handleModuleClick = (module: ModuleType) => {
        onModuleChange(module);
        onClose();
    };

    // Combine recent sessions for history
    const recentHistory = [
        ...chatSessions.slice(0, 3).map(s => ({
            type: 'chat',
            title: s.title,
            id: s.id,
            color: 'bg-pink-400'
        })),
        ...reports.slice(0, 3).map(r => ({
            type: 'report',
            title: r.title,
            id: r.id,
            color: 'bg-teal-400'
        })),
    ].slice(0, 5);

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 md:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'
                    } md:relative md:translate-x-0 w-72 h-full flex flex-col z-40 transition-transform duration-300 ease-in-out p-4 md:p-0`}
            >
                <div className="glass-panel w-full h-full rounded-[2.5rem] flex flex-col shadow-xl relative overflow-hidden">

                    {/* Header / Logo */}
                    <div className="p-8 flex flex-col items-center border-b border-gray-100/50 relative">
                        <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-teal-50/50 to-transparent" />
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-teal-400 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-teal-500/40 mb-3 animate-float cursor-pointer hover:scale-105 transition-transform">
                            <Heart className="w-8 h-8" fill="currentColor" />
                        </div>
                        <h1 className="font-bold text-2xl text-slate-800 tracking-tight">
                            LumenSeed<span className="text-teal-500">AI</span>
                        </h1>
                        <span className="px-3 py-1 bg-teal-100 text-teal-700 text-[10px] font-bold tracking-wider rounded-full mt-2">
                            MEDICAL SUITE
                        </span>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 overflow-y-auto py-4 px-4 space-y-2 no-scrollbar">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">
                            Modules
                        </p>

                        {modules.map((module) => (
                            <button
                                key={module.id}
                                onClick={() => handleModuleClick(module.id)}
                                className={`nav-item w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all group relative overflow-hidden ${activeModule === module.id
                                    ? 'active-nav bg-white/50 text-slate-800 shadow-sm'
                                    : 'text-slate-600 hover:bg-white/50 hover:text-slate-800'
                                    }`}
                            >
                                <div className={`w-10 h-10 rounded-xl bg-white shadow-sm group-hover:scale-110 group-hover:shadow-md transition-all flex items-center justify-center z-10 ${activeModule === module.id ? module.color : 'text-slate-400 group-hover:' + module.color
                                    }`}>
                                    <module.icon className="w-5 h-5" />
                                </div>
                                <div className="text-left z-10">
                                    <p className="font-bold text-sm">{module.name}</p>
                                    <p className="text-[10px] text-slate-400">{module.subtitle}</p>
                                </div>
                            </button>
                        ))}

                        {/* History Section */}
                        <div className="pt-4 mt-2 border-t border-gray-100/50">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 px-2 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Recent Sessions
                            </p>
                            <div className="space-y-1">
                                {recentHistory.length === 0 ? (
                                    <p className="text-xs text-slate-400 px-2 italic">No history yet...</p>
                                ) : (
                                    recentHistory.map((item) => (
                                        <button
                                            key={item.id}
                                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/40 text-xs text-slate-600 truncate transition flex items-center gap-2 group"
                                        >
                                            <div className={`w-1.5 h-1.5 rounded-full ${item.color} group-hover:scale-125 transition flex-shrink-0`} />
                                            <span className="truncate">{item.title}</span>
                                        </button>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Health Journey Timeline */}
                        <div className="pt-4 mt-2 border-t border-gray-100/50">
                            <button
                                onClick={() => handleModuleClick('timeline')}
                                className={`nav-item w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all group relative overflow-hidden ${activeModule === 'timeline'
                                    ? 'active-nav bg-gradient-to-r from-green-50 to-emerald-50 text-slate-800 shadow-sm border border-green-100'
                                    : 'text-slate-600 hover:bg-green-50/50 hover:text-slate-800'
                                    }`}
                            >
                                <div className={`w-10 h-10 rounded-xl bg-white shadow-sm group-hover:scale-110 group-hover:shadow-md transition-all flex items-center justify-center z-10 ${activeModule === 'timeline' ? 'text-green-500' : 'text-slate-400 group-hover:text-green-500'
                                    }`}>
                                    <GitBranch className="w-5 h-5" />
                                </div>
                                <div className="text-left z-10">
                                    <p className="font-bold text-sm">Health Journey</p>
                                    <p className="text-[10px] text-slate-400">Activity Timeline</p>
                                </div>
                            </button>
                        </div>
                    </nav>

                    {/* Bottom Section */}
                    <div className="p-4 mt-auto space-y-3 border-t border-gray-100/50 pt-4">
                        <button
                            onClick={() => handleModuleClick('settings')}
                            className={`nav-item w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all group ${activeModule === 'settings'
                                ? 'active-nav bg-white/50 text-slate-800'
                                : 'text-slate-500 hover:bg-white/50 hover:text-slate-800'
                                }`}
                        >
                            <Settings className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                            <span className="font-bold text-sm">Settings</span>
                        </button>

                        {/* User Card */}
                        <div className="glass-panel rounded-2xl p-3 flex items-center gap-3 cursor-pointer hover:bg-white/80 transition-colors group">
                            <div className="relative">
                                <img
                                    src={user?.photoURL || `https://api.dicebear.com/7.x/notionists/svg?seed=${userName}&backgroundColor=b6e3f4`}
                                    alt="User"
                                    className="w-10 h-10 rounded-full border-2 border-white shadow-sm group-hover:scale-105 transition-transform"
                                />
                                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-white rounded-full" />
                            </div>
                            <div className="overflow-hidden flex-1">
                                <p className="text-sm font-bold text-slate-700 truncate">{userName}</p>
                                <p className="text-[10px] text-slate-500 font-medium">
                                    {user?.isAnonymous ? 'Guest' : 'Pro User'}
                                </p>
                            </div>
                            <button
                                onClick={(e) => { e.stopPropagation(); signOut(); }}
                                className="w-8 h-8 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition flex items-center justify-center"
                                title="Sign Out"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}
// updated config
// updated helper
// updated logic
// updated render
// updated view
// updated config
// updated parser
// updated transformer
// updated util
// updated binding
// updated component
// updated builder
// updated view
