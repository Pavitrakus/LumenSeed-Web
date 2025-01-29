// Health Data Context - Central health data store
import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ReactNode } from 'react';

// Types for health data
export interface VitalReading {
    timestamp: Date;
    heartRate?: number;
    spo2?: number;
    bloodPressure?: { systolic: number; diastolic: number };
    steps?: number;
    batteryLevel?: number;
}

// Timeline data for Health Journey
export interface TimelineDayData {
    count: number;
    details: {
        reports: number;
        chats: number;
        scans: number;
        vitals: number;
    };
}

export interface TimelineData {
    [dateKey: string]: TimelineDayData;
}

export interface MedicalReport {
    id: string;
    date: Date;
    type: 'text' | 'image';
    content: string;
    summary: string;
    title: string;
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string | Array<{ type: string; text?: string; image_url?: { url: string } }>;
    timestamp: Date;
}

export interface ChatSession {
    id: string;
    title: string;
    messages: ChatMessage[];
    createdAt: Date;
}

export interface MoodEntry {
    date: Date;
    mood: 'great' | 'good' | 'okay' | 'bad' | 'awful';
}

export interface HydrationLog {
    date: Date;
    amount: number; // ml
}

export interface SleepData {
    date: Date;
    duration: number; // minutes
    quality: number; // 0-100
}

export interface Medication {
    id: string;
    name: string;
    dosage: string;
    schedule: string;
    taken: boolean;
}

interface HealthDataContextType {
    // Vitals (from smartwatch)
    currentVitals: VitalReading | null;
    vitalsHistory: VitalReading[];
    updateVitals: (vitals: Partial<VitalReading>) => void;

    // Medical reports
    reports: MedicalReport[];
    addReport: (report: Omit<MedicalReport, 'id'>) => void;

    // Chat sessions
    chatSessions: ChatSession[];
    currentChatSession: ChatSession | null;
    addChatSession: (session: Omit<ChatSession, 'id'>) => void;
    setCurrentChatSession: (session: ChatSession | null) => void;

    // Mood tracking
    moodEntries: MoodEntry[];
    addMoodEntry: (mood: MoodEntry['mood']) => void;
    todayMood: MoodEntry['mood'] | null;

    // Hydration
    hydrationToday: number;
    hydrationGoal: number;
    addHydration: (amount: number) => void;

    // Sleep
    sleepData: SleepData[];
    addSleepData: (data: Omit<SleepData, 'date'>) => void;

    // Medications
    medications: Medication[];
    toggleMedication: (id: string) => void;

    // Device connection
    isDeviceConnected: boolean;
    deviceName: string | null;
    setDeviceConnection: (connected: boolean, name?: string) => void;

    // Get AI context summary
    getHealthContext: () => string;

    // Health Journey Timeline
    timelineData: TimelineData;
    updateTimelineActivity: (type: 'reports' | 'chats' | 'scans' | 'vitals') => void;
}

const HealthDataContext = createContext<HealthDataContextType | undefined>(undefined);

export function HealthDataProvider({ children }: { children: ReactNode }) {
    // Vitals state
    const [currentVitals, setCurrentVitals] = useState<VitalReading | null>(null);
    const [vitalsHistory, setVitalsHistory] = useState<VitalReading[]>([]);

    // Reports state
    const [reports, setReports] = useState<MedicalReport[]>([]);

    // Timeline state (Health Journey)
    const [timelineData, setTimelineData] = useState<TimelineData>(() => {
        const saved = localStorage.getItem('lumen_timeline');
        return saved ? JSON.parse(saved) : {};
    });

    // Save timeline to localStorage when it changes
    useEffect(() => {
        localStorage.setItem('lumen_timeline', JSON.stringify(timelineData));
    }, [timelineData]);

    // Chat state
    const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
    const [currentChatSession, setCurrentChatSession] = useState<ChatSession | null>(null);

    // Mood state
    const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([]);

    // Hydration state
    const [hydrationToday, setHydrationToday] = useState(1250);
    const hydrationGoal = 2000;

    // Sleep state
    const [sleepData, setSleepData] = useState<SleepData[]>([
        { date: new Date(Date.now() - 6 * 86400000), duration: 360, quality: 40 },
        { date: new Date(Date.now() - 5 * 86400000), duration: 420, quality: 60 },
        { date: new Date(Date.now() - 4 * 86400000), duration: 390, quality: 50 },
        { date: new Date(Date.now() - 3 * 86400000), duration: 450, quality: 70 },
        { date: new Date(Date.now() - 2 * 86400000), duration: 480, quality: 85 },
        { date: new Date(Date.now() - 1 * 86400000), duration: 444, quality: 75 },
        { date: new Date(), duration: 0, quality: 0 },
    ]);

    // Medications state
    const [medications, setMedications] = useState<Medication[]>([
        { id: '1', name: 'Amoxicillin', dosage: '500mg', schedule: 'After lunch', taken: false },
        { id: '2', name: 'Vitamin D', dosage: '1000 IU', schedule: 'Morning', taken: true },
    ]);

    // Device connection state
    const [isDeviceConnected, setIsDeviceConnected] = useState(false);
    const [deviceName, setDeviceName] = useState<string | null>(null);

    // Update vitals
    const updateVitals = useCallback((vitals: Partial<VitalReading>) => {
        const newReading: VitalReading = {
            timestamp: new Date(),
            ...currentVitals,
            ...vitals,
        };
        setCurrentVitals(newReading);
        setVitalsHistory(prev => [...prev.slice(-100), newReading]); // Keep last 100 readings
    }, [currentVitals]);

    // Add report
    const addReport = useCallback((report: Omit<MedicalReport, 'id'>) => {
        const newReport: MedicalReport = {
            ...report,
            id: Date.now().toString(),
        };
        setReports(prev => [newReport, ...prev]);
    }, []);

    // Add chat session
    const addChatSession = useCallback((session: Omit<ChatSession, 'id'>) => {
        const newSession: ChatSession = {
            ...session,
            id: Date.now().toString(),
        };
        setChatSessions(prev => [newSession, ...prev]);
    }, []);

    // Add mood entry
    const addMoodEntry = useCallback((mood: MoodEntry['mood']) => {
        const entry: MoodEntry = {
            date: new Date(),
            mood,
        };
        setMoodEntries(prev => [...prev, entry]);
    }, []);

    // Get today's mood
    const todayMood = moodEntries.find(e =>
        e.date.toDateString() === new Date().toDateString()
    )?.mood || null;

    // Add hydration
    const addHydration = useCallback((amount: number) => {
        setHydrationToday(prev => Math.min(prev + amount, 5000));
    }, []);

    // Add sleep data
    const addSleepData = useCallback((data: Omit<SleepData, 'date'>) => {
        setSleepData(prev => [...prev, { ...data, date: new Date() }]);
    }, []);

    // Toggle medication
    const toggleMedication = useCallback((id: string) => {
        setMedications(prev =>
            prev.map(med => med.id === id ? { ...med, taken: !med.taken } : med)
        );
    }, []);

    // Set device connection
    const setDeviceConnection = useCallback((connected: boolean, name?: string) => {
        setIsDeviceConnected(connected);
        setDeviceName(name || null);
    }, []);

    // Update timeline activity (for Health Journey)
    const updateTimelineActivity = useCallback((type: 'reports' | 'chats' | 'scans' | 'vitals') => {
        const today = new Date().toISOString().split('T')[0];
        setTimelineData(prev => {
            const existing = prev[today] || { count: 0, details: { reports: 0, chats: 0, scans: 0, vitals: 0 } };
            return {
                ...prev,
                [today]: {
                    count: existing.count + 1,
                    details: {
                        ...existing.details,
                        [type]: existing.details[type] + 1
                    }
                }
            };
        });
    }, []);

    // Generate health context for AI
    const getHealthContext = useCallback(() => {
        const parts: string[] = [];

        // Current vitals
        if (currentVitals) {
            parts.push(`Current vitals: Heart Rate ${currentVitals.heartRate || 'N/A'} BPM, SpO2 ${currentVitals.spo2 || 'N/A'}%`);
        }

        // Recent reports
        if (reports.length > 0) {
            const recent = reports[0];
            parts.push(`Latest medical report (${recent.date.toLocaleDateString()}): ${recent.summary.substring(0, 200)}...`);
        }

        // Today's stats
        parts.push(`Today's hydration: ${hydrationToday}ml of ${hydrationGoal}ml goal`);

        if (todayMood) {
            parts.push(`Today's mood: ${todayMood}`);
        }

        // Sleep
        const lastSleep = sleepData[sleepData.length - 2];
        if (lastSleep) {
            const hours = Math.floor(lastSleep.duration / 60);
            const mins = lastSleep.duration % 60;
            parts.push(`Last night's sleep: ${hours}h ${mins}m`);
        }

        // Medications
        const pendingMeds = medications.filter(m => !m.taken);
        if (pendingMeds.length > 0) {
            parts.push(`Pending medications: ${pendingMeds.map(m => m.name).join(', ')}`);
        }

        return parts.join('\n');
    }, [currentVitals, reports, hydrationToday, hydrationGoal, todayMood, sleepData, medications]);

    return (
        <HealthDataContext.Provider value={{
            currentVitals,
            vitalsHistory,
            updateVitals,
            reports,
            addReport,
            chatSessions,
            currentChatSession,
            addChatSession,
            setCurrentChatSession,
            moodEntries,
            addMoodEntry,
            todayMood,
            hydrationToday,
            hydrationGoal,
            addHydration,
            sleepData,
            addSleepData,
            medications,
            toggleMedication,
            isDeviceConnected,
            deviceName,
            setDeviceConnection,
            getHealthContext,
            timelineData,
            updateTimelineActivity,
        }}>
            {children}
        </HealthDataContext.Provider>
    );
}

export function useHealthData() {
    const context = useContext(HealthDataContext);
    if (context === undefined) {
        throw new Error('useHealthData must be used within a HealthDataProvider');
    }
    return context;
}
// updated module
// updated schema
// updated binding
// updated function
// updated emitter
// updated query
// updated variable
// updated query
// updated resolver
// updated formatter
// updated query
// updated resolver
// updated variable
// updated helper
// updated logic
// updated factory
// updated binding
