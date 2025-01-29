// useSmartwatch hook - React hook for smartwatch data
import { useState, useCallback, useEffect } from 'react';
import { bluetoothService } from '../services/bluetoothService';
import { useHealthData } from '../contexts/HealthDataContext';

interface UseSmartwatch {
    isSupported: boolean;
    isConnecting: boolean;
    isConnected: boolean;
    deviceName: string | null;
    error: string | null;
    heartRate: number | null;
    spo2: number | null;
    batteryLevel: number | null;
    connect: () => Promise<void>;
    disconnect: () => void;
}

export function useSmartwatch(): UseSmartwatch {
    const { updateVitals, setDeviceConnection } = useHealthData();

    const [isConnecting, setIsConnecting] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [deviceName, setDeviceName] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [heartRate, setHeartRate] = useState<number | null>(null);
    const [spo2, setSpo2] = useState<number | null>(null);
    const [batteryLevel, setBatteryLevel] = useState<number | null>(null);

    const isSupported = bluetoothService.isSupported();

    const connect = useCallback(async () => {
        setIsConnecting(true);
        setError(null);

        const success = await bluetoothService.connect({
            onHeartRate: (bpm) => {
                setHeartRate(bpm);
                updateVitals({ heartRate: bpm });
            },
            onBattery: (level) => {
                setBatteryLevel(level);
                updateVitals({ batteryLevel: level });
            },
            onSpO2: (percentage) => {
                setSpo2(percentage);
                updateVitals({ spo2: percentage });
            },
            onConnect: (name) => {
                setIsConnected(true);
                setDeviceName(name);
                setIsConnecting(false);
                setDeviceConnection(true, name);
            },
            onDisconnect: () => {
                setIsConnected(false);
                setDeviceName(null);
                setDeviceConnection(false);
            },
            onError: (err) => {
                setError(err.message);
                setIsConnecting(false);
            }
        });

        if (!success) {
            setIsConnecting(false);
        }
    }, [updateVitals, setDeviceConnection]);

    const disconnect = useCallback(() => {
        bluetoothService.disconnect();
        setIsConnected(false);
        setDeviceName(null);
        setHeartRate(null);
        setSpo2(null);
        setBatteryLevel(null);
    }, []);

    // Clean up on unmount
    useEffect(() => {
        return () => {
            if (bluetoothService.isConnected()) {
                bluetoothService.disconnect();
            }
        };
    }, []);

    return {
        isSupported,
        isConnecting,
        isConnected,
        deviceName,
        error,
        heartRate,
        spo2,
        batteryLevel,
        connect,
        disconnect
    };
}
// updated emitter
// updated handler
// updated emitter
// updated config
// updated emitter
// updated module
// updated provider
// updated controller
// updated query
// updated transformer
// updated util
// updated dispatcher
// updated component
// updated state
// updated binding
// updated render
// updated model
