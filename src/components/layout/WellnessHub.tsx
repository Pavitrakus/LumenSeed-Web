// WellnessHub - Right sidebar with health tracking widgets
import {
    Heart,
    Droplet,
    Pill,
    Phone,
    Plus,
    Calendar,
    Watch,
    Bluetooth,
    BluetoothConnected,
    Battery,
    Activity,
    Loader2
} from 'lucide-react';
import { useHealthData } from '../../contexts/HealthDataContext';
import { useSmartwatch } from '../../hooks/useSmartwatch';

export function WellnessHub() {
    const {
        currentVitals,
        hydrationToday,
        hydrationGoal,
        addHydration,
        todayMood,
        addMoodEntry,
        sleepData,
        medications,
        toggleMedication
    } = useHealthData();

    const {
        isSupported,
        isConnecting,
        isConnected,
        deviceName,
        heartRate,
        spo2,
        batteryLevel,
        connect,
        disconnect,
        error
    } = useSmartwatch();

    const moodEmojis = [
        { value: 'great' as const, emoji: '😄' },
        { value: 'good' as const, emoji: '🙂' },
        { value: 'okay' as const, emoji: '😐' },
        { value: 'bad' as const, emoji: '😔' },
        { value: 'awful' as const, emoji: '😫' },
    ];

    const hydrationPercentage = Math.min((hydrationToday / hydrationGoal) * 100, 100);

    return (
        <aside className="hidden xl:flex w-80 h-full flex-col z-30 transition-transform duration-300 ease-in-out">
            <div className="glass-panel w-full h-full rounded-[2.5rem] flex flex-col shadow-xl relative overflow-hidden p-6">

                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-teal-500" />
                        Wellness Hub
                    </h3>
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                </div>

                <div className="flex-1 overflow-y-auto no-scrollbar space-y-6 pr-1">

                    {/* Smartwatch Connection */}
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1">
                            <Watch className="w-3 h-3" />
                            Smartwatch
                        </p>
                        {isSupported ? (
                            <div className="bg-white/60 p-4 rounded-2xl border border-white shadow-sm">
                                {isConnected ? (
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <BluetoothConnected className="w-4 h-4 text-teal-500" />
                                                <span className="text-xs font-bold text-slate-700 truncate max-w-[120px]">
                                                    {deviceName}
                                                </span>
                                            </div>
                                            {batteryLevel !== null && (
                                                <div className="flex items-center gap-1 text-xs text-slate-500">
                                                    <Battery className="w-3 h-3" />
                                                    {batteryLevel}%
                                                </div>
                                            )}
                                        </div>
                                        <button
                                            onClick={disconnect}
                                            className="w-full py-2 text-xs font-bold text-red-500 bg-red-50 rounded-lg hover:bg-red-100 transition"
                                        >
                                            Disconnect
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={connect}
                                        disabled={isConnecting}
                                        className="w-full py-3 bg-gradient-to-r from-teal-500 to-teal-400 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:shadow-lg transition disabled:opacity-50"
                                    >
                                        {isConnecting ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Connecting...
                                            </>
                                        ) : (
                                            <>
                                                <Bluetooth className="w-4 h-4" />
                                                Connect Watch
                                            </>
                                        )}
                                    </button>
                                )}
                                {error && (
                                    <p className="text-[10px] text-red-500 mt-2">{error}</p>
                                )}
                            </div>
                        ) : (
                            <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs text-amber-700">
                                Web Bluetooth not supported. Use Chrome or Edge.
                            </div>
                        )}
                    </div>

                    {/* Vitals Widget */}
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 flex justify-between items-center">
                            Daily Vitals
                            <span className="text-[9px] bg-teal-50 text-teal-600 px-2 py-0.5 rounded-full">
                                {isConnected ? 'Live' : 'Demo'}
                            </span>
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="bg-white/60 p-4 rounded-2xl border border-white shadow-sm flex flex-col items-center justify-center hover:scale-105 transition group cursor-default">
                                <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center mb-2 group-hover:bg-red-100 transition">
                                    <Heart className="w-4 h-4 text-red-400" fill={heartRate ? "currentColor" : "none"} />
                                </div>
                                <span className={`text-lg font-bold ${heartRate ? 'text-red-500' : 'text-slate-700'}`}>
                                    {heartRate ?? currentVitals?.heartRate ?? 72}
                                </span>
                                <span className="text-[10px] text-slate-400 font-bold">BPM</span>
                            </div>
                            <div className="bg-white/60 p-4 rounded-2xl border border-white shadow-sm flex flex-col items-center justify-center hover:scale-105 transition group cursor-default">
                                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center mb-2 group-hover:bg-blue-100 transition">
                                    <Droplet className="w-4 h-4 text-blue-400" />
                                </div>
                                <span className={`text-lg font-bold ${spo2 ? 'text-blue-500' : 'text-slate-700'}`}>
                                    {spo2 ?? currentVitals?.spo2 ?? 98}%
                                </span>
                                <span className="text-[10px] text-slate-400 font-bold">SpO2</span>
                            </div>
                        </div>
                    </div>

                    {/* Hydration Tracker */}
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Hydration</p>
                        <div className="bg-white/40 p-4 rounded-2xl border border-white/60">
                            <div className="flex justify-between mb-2">
                                <span className="text-xs font-bold text-slate-600">Goal: {hydrationGoal}ml</span>
                                <span className="text-xs font-bold text-blue-500">{hydrationToday}ml</span>
                            </div>
                            <div className="w-full bg-white h-2 rounded-full mb-4 overflow-hidden">
                                <div
                                    className="bg-blue-400 h-full rounded-full transition-all duration-500"
                                    style={{ width: `${hydrationPercentage}%` }}
                                />
                            </div>
                            <div className="flex justify-between">
                                {[200, 200, 200, 200].map((amount, i) => (
                                    <button
                                        key={i}
                                        onClick={() => addHydration(amount)}
                                        className="w-8 h-8 rounded-full bg-blue-50 text-blue-400 hover:bg-blue-400 hover:text-white transition flex items-center justify-center text-xs"
                                        title={`Add ${amount}ml`}
                                    >
                                        <Droplet className="w-3 h-3" />
                                    </button>
                                ))}
                                <button
                                    onClick={() => addHydration(100)}
                                    className="w-8 h-8 rounded-full bg-white text-slate-300 border border-slate-100 hover:border-blue-200 transition flex items-center justify-center text-xs"
                                    title="Add 100ml"
                                >
                                    <Plus className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Mood Tracker */}
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Daily Mood</p>
                        <div className="flex justify-between bg-white/40 p-3 rounded-2xl border border-white/60">
                            {moodEmojis.map((m) => (
                                <button
                                    key={m.value}
                                    onClick={() => addMoodEntry(m.value)}
                                    className={`text-2xl hover:scale-125 transition hover:-translate-y-1 ${todayMood === m.value ? 'opacity-100 scale-110 drop-shadow-sm' : 'opacity-50 hover:opacity-100'
                                        }`}
                                    title={m.value}
                                >
                                    {m.emoji}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Sleep Analysis */}
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Sleep Quality</p>
                        <div className="bg-indigo-900/5 p-4 rounded-2xl border border-indigo-100/50 relative overflow-hidden">
                            <div className="flex items-end justify-between h-16 mb-2 gap-1">
                                {sleepData.slice(-7).map((day, i) => {
                                    const heightPercent = day.quality || 10;
                                    const isToday = i === sleepData.length - 1;
                                    return (
                                        <div
                                            key={i}
                                            className={`w-full rounded-t-sm transition-all ${isToday
                                                ? 'bg-indigo-500 shadow-lg shadow-indigo-500/30'
                                                : day.quality ? 'bg-indigo-200' : 'bg-indigo-100'
                                                }`}
                                            style={{ height: `${heightPercent}%` }}
                                        />
                                    );
                                })}
                            </div>
                            <div className="flex justify-between text-[9px] text-slate-400 font-bold uppercase">
                                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
                                    <span key={day} className={i === 4 ? 'text-indigo-600' : ''}>
                                        {day}
                                    </span>
                                ))}
                            </div>
                            <div className="absolute top-2 right-3 text-right">
                                <p className="text-xl font-bold text-indigo-900 leading-none">
                                    {Math.floor(sleepData[sleepData.length - 2]?.duration / 60 || 0)}h {(sleepData[sleepData.length - 2]?.duration % 60 || 0)}m
                                </p>
                                <p className="text-[9px] text-indigo-400 font-bold uppercase">Last Night</p>
                            </div>
                        </div>
                    </div>

                    {/* Upcoming Appointments */}
                    <div>
                        <div className="flex justify-between items-end mb-3">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Upcoming</p>
                            <button className="text-[10px] text-teal-600 font-bold hover:underline flex items-center gap-1">
                                <Plus className="w-3 h-3" /> Add
                            </button>
                        </div>
                        <div className="space-y-2">
                            <div className="bg-white/60 p-3 rounded-xl border border-white flex items-center gap-3 hover:shadow-sm transition cursor-pointer">
                                <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-600 flex flex-col items-center justify-center border border-teal-100 text-xs font-bold">
                                    <span className="text-[8px] uppercase">Dec</span>
                                    <span className="text-sm leading-none">28</span>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-700">Dr. Sarah Smith</p>
                                    <p className="text-[10px] text-slate-500">Cardiology • 2:00 PM</p>
                                </div>
                                <Calendar className="w-4 h-4 text-slate-300 ml-auto" />
                            </div>
                        </div>
                    </div>


                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1">
                            <Pill className="w-3 h-3" />
                            Medications
                        </p>
                        <div className="space-y-2">
                            {medications.map((med) => (
                                <div
                                    key={med.id}
                                    className="flex items-center gap-3 p-3 bg-white/40 rounded-xl border border-white hover:bg-white/60 transition cursor-pointer group"
                                    onClick={() => toggleMedication(med.id)}
                                >
                                    <div className="relative flex-shrink-0">
                                        <input
                                            type="checkbox"
                                            checked={med.taken}
                                            onChange={() => { }}
                                            className="peer appearance-none w-5 h-5 border-2 border-gray-300 rounded-md checked:bg-teal-500 checked:border-teal-500 transition-colors cursor-pointer"
                                        />
                                        {med.taken && (
                                            <svg className="absolute top-1 left-1 w-3 h-3 text-white pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                            </svg>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-xs font-bold group-hover:text-teal-700 transition truncate ${med.taken ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                                            {med.name}
                                        </p>
                                        <p className="text-[10px] text-slate-400 truncate">{med.dosage} • {med.schedule}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100/50">
                    <button className="w-full py-3 bg-red-50 text-red-600 rounded-xl border border-red-100 font-bold text-xs flex items-center justify-center gap-2 hover:bg-red-100 transition shadow-sm hover:shadow-md group relative overflow-hidden">
                        <span className="absolute inset-0 w-full h-full bg-red-200/20 scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                        <div className="w-6 h-6 rounded-full bg-red-200 flex items-center justify-center z-10">
                            <Phone className="w-3 h-3" />
                        </div>
                        <span className="z-10">Emergency SOS</span>
                    </button>
                </div>
            </div>
        </aside>
    );
}
// updated parser
// updated controller
// updated style
// updated logic
// updated model
// updated binding
// updated query
// updated factory
// updated util
// updated query
// updated module
// updated function
