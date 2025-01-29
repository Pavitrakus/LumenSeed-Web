// Settings Screen
import type { ReactNode } from 'react';
import {
    User,
    Palette,
    Leaf,
    Zap,
    Sparkles,
    LogOut,
    Watch,
    BluetoothConnected
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import type { ThemeType } from '../../contexts/ThemeContext';
import { useHealthData } from '../../contexts/HealthDataContext';

export function SettingsScreen() {
    const { userName, setUserName, signOut, user } = useAuth();
    const { theme, setTheme } = useTheme();
    const { isDeviceConnected, deviceName } = useHealthData();

    const themes: { id: ThemeType; name: string; icon: ReactNode; colors: string[]; preview: string }[] = [
        {
            id: 'standard',
            name: 'Lumen Standard',
            icon: <Leaf className="w-6 h-6" />,
            colors: ['bg-teal-500', 'bg-teal-400', 'bg-teal-300'],
            preview: 'bg-teal-50'
        },
        {
            id: 'anime',
            name: 'Anime Mode',
            icon: <Zap className="w-6 h-6" />,
            colors: ['bg-yellow-300', 'bg-red-500', 'bg-black'],
            preview: 'bg-yellow-50'
        },
        {
            id: 'barbie',
            name: 'Barbie World',
            icon: <Sparkles className="w-6 h-6" />,
            colors: ['bg-pink-500', 'bg-pink-400', 'bg-pink-300'],
            preview: 'bg-pink-50'
        },
    ];

    return (
        <section className="h-full flex flex-col glass-panel rounded-[2.5rem] overflow-hidden animate-pop-in shadow-2xl relative">

            {/* Header Banner */}
            <div className="h-40 bg-gradient-to-r from-teal-500 to-indigo-500 relative flex items-end p-8">
                <div
                    className="absolute top-0 left-0 w-full h-full opacity-30"
                    style={{
                        backgroundImage: 'radial-gradient(circle at center, white 2px, transparent 2.5px)',
                        backgroundSize: '24px 24px'
                    }}
                />
                <div className="flex items-end gap-6 translate-y-10 relative z-10">
                    <div className="w-24 h-24 rounded-full border-4 border-white bg-white shadow-xl overflow-hidden relative group cursor-pointer">
                        <img
                            src={user?.photoURL || `https://api.dicebear.com/7.x/notionists/svg?seed=${userName}&backgroundColor=b6e3f4`}
                            alt="Profile"
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div className="mb-2">
                        <h2 className="text-3xl font-bold text-white drop-shadow-md">
                            {userName}
                        </h2>
                        <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-white text-xs font-medium border border-white/30">
                            {user?.isAnonymous ? 'Guest Account' : 'Pro User'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Settings Content */}
            <div className="flex-1 overflow-y-auto pt-14 p-8 bg-white/50">
                <div className="max-w-4xl mx-auto space-y-10">

                    {/* Personalization */}
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <User className="w-5 h-5 text-teal-500" />
                            Personalization
                        </h3>
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                    Display Name
                                </label>
                                <input
                                    type="text"
                                    value={userName}
                                    onChange={(e) => setUserName(e.target.value)}
                                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2 text-slate-700 focus:ring-2 focus:ring-teal-400 focus:outline-none transition-all"
                                />
                            </div>

                            {/* Connected Device */}
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                    Connected Device
                                </label>
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDeviceConnected ? 'bg-teal-100 text-teal-600' : 'bg-slate-100 text-slate-400'
                                        }`}>
                                        {isDeviceConnected ? <BluetoothConnected className="w-5 h-5" /> : <Watch className="w-5 h-5" />}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-700">
                                            {isDeviceConnected ? deviceName : 'No device connected'}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {isDeviceConnected ? 'Syncing health data' : 'Connect via Wellness Hub'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Themes */}
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <Palette className="w-5 h-5 text-pink-500" />
                            Appearance & Themes
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {themes.map((t) => (
                                <div
                                    key={t.id}
                                    onClick={() => setTheme(t.id)}
                                    className={`cursor-pointer group relative overflow-hidden rounded-xl transition-all ${theme === t.id
                                        ? 'ring-2 ring-teal-500 ring-offset-2'
                                        : 'hover:shadow-lg'
                                        }`}
                                >
                                    <div className={`h-32 ${t.preview} relative`}>
                                        {t.id === 'anime' && (
                                            <div
                                                className="absolute inset-0 opacity-20"
                                                style={{
                                                    background: 'repeating-linear-gradient(45deg, #000 0, #000 1px, transparent 0, transparent 10px)'
                                                }}
                                            />
                                        )}
                                        {t.id === 'barbie' && (
                                            <div
                                                className="absolute inset-0 opacity-30"
                                                style={{
                                                    backgroundImage: 'radial-gradient(#ffb7e6 20%, transparent 20%)',
                                                    backgroundPosition: '0 0, 15px 15px',
                                                    backgroundSize: '30px 30px'
                                                }}
                                            />
                                        )}
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg ${t.colors[0]} text-white`}>
                                                {t.icon}
                                            </div>
                                        </div>
                                    </div>
                                    <div className={`p-3 text-center text-sm font-bold ${t.id === 'anime' ? 'bg-black text-white font-mono' :
                                        t.id === 'barbie' ? 'bg-pink-500 text-white' :
                                            'bg-white text-slate-700'
                                        }`}>
                                        {t.name}
                                    </div>

                                    {/* Color swatches */}
                                    <div className="absolute top-2 right-2 flex gap-1">
                                        {t.colors.map((color, i) => (
                                            <div key={i} className={`w-3 h-3 rounded-full ${color} border border-white shadow-sm`} />
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Sign Out */}
                    <div className="pt-6 border-t border-gray-200">
                        <button
                            onClick={signOut}
                            className="flex items-center gap-3 px-4 py-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition font-bold text-sm"
                        >
                            <LogOut className="w-5 h-5" />
                            Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
// updated query
// updated handler
// updated transformer
// updated style
// updated render
// updated query
// updated util
// updated module
// updated emitter
