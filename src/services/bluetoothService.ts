// Web Bluetooth Service for Smartwatch Integration
// Supports Heart Rate, SpO2, and Battery monitoring

// Standard Bluetooth GATT Service UUIDs
const HEART_RATE_SERVICE = 'heart_rate';
const HEART_RATE_MEASUREMENT = 'heart_rate_measurement';
const BATTERY_SERVICE = 'battery_service';
const BATTERY_LEVEL = 'battery_level';

// Generic Health Thermometer (some devices expose SpO2 through custom or this service)
// Note: SpO2 isn't a standard GATT service, but many devices use custom UUIDs
const PULSE_OXIMETER_SERVICE = 0x1822; // Pulse Oximeter Service UUID

export interface BluetoothCallbacks {
    onHeartRate: (bpm: number) => void;
    onBattery: (level: number) => void;
    onSpO2?: (percentage: number) => void;
    onConnect: (deviceName: string) => void;
    onDisconnect: () => void;
    onError: (error: Error) => void;
}

class BluetoothService {
    private device: BluetoothDevice | null = null;
    private server: BluetoothRemoteGATTServer | null = null;
    private callbacks: BluetoothCallbacks | null = null;
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 3;

    // Check if Web Bluetooth is supported
    isSupported(): boolean {
        return 'bluetooth' in navigator;
    }

    // Request device and connect
    async connect(callbacks: BluetoothCallbacks): Promise<boolean> {
        if (!this.isSupported()) {
            callbacks.onError(new Error('Web Bluetooth is not supported in this browser. Please use Chrome or Edge.'));
            return false;
        }

        this.callbacks = callbacks;

        try {
            // Request device with heart rate service
            this.device = await navigator.bluetooth.requestDevice({
                filters: [
                    { services: [HEART_RATE_SERVICE] },
                ],
                optionalServices: [BATTERY_SERVICE, PULSE_OXIMETER_SERVICE]
            });

            if (!this.device) {
                throw new Error('No device selected');
            }

            // Listen for disconnect
            this.device.addEventListener('gattserverdisconnected', () => this.handleDisconnect());

            // Connect to GATT server
            this.server = await this.device.gatt?.connect() || null;

            if (!this.server) {
                throw new Error('Failed to connect to device');
            }

            callbacks.onConnect(this.device.name || 'Unknown Device');

            // Start monitoring services
            await this.startHeartRateMonitoring();
            await this.startBatteryMonitoring();

            // Try SpO2 if available
            try {
                await this.startSpO2Monitoring();
            } catch {
                console.log('SpO2 monitoring not available on this device');
            }

            this.reconnectAttempts = 0;
            return true;

        } catch (error) {
            if (error instanceof Error && error.name === 'NotFoundError') {
                callbacks.onError(new Error('No compatible devices found. Make sure your smartwatch is nearby and Bluetooth is enabled.'));
            } else {
                callbacks.onError(error instanceof Error ? error : new Error('Connection failed'));
            }
            return false;
        }
    }

    // Start heart rate monitoring
    private async startHeartRateMonitoring(): Promise<void> {
        if (!this.server) return;

        try {
            const service = await this.server.getPrimaryService(HEART_RATE_SERVICE);
            const characteristic = await service.getCharacteristic(HEART_RATE_MEASUREMENT);

            await characteristic.startNotifications();

            characteristic.addEventListener('characteristicvaluechanged', (event: Event) => {
                const value = (event.target as BluetoothRemoteGATTCharacteristic).value;
                if (value) {
                    const heartRate = this.parseHeartRate(value);
                    this.callbacks?.onHeartRate(heartRate);
                }
            });

            console.log('Heart rate monitoring started');
        } catch (error) {
            console.error('Heart rate service error:', error);
        }
    }

    // Parse heart rate measurement data
    private parseHeartRate(value: DataView): number {
        const flags = value.getUint8(0);
        const is16Bit = (flags & 0x01) !== 0;

        if (is16Bit) {
            return value.getUint16(1, true);
        }
        return value.getUint8(1);
    }

    // Start battery monitoring
    private async startBatteryMonitoring(): Promise<void> {
        if (!this.server) return;

        try {
            const service = await this.server.getPrimaryService(BATTERY_SERVICE);
            const characteristic = await service.getCharacteristic(BATTERY_LEVEL);

            // Read initial value
            const value = await characteristic.readValue();
            this.callbacks?.onBattery(value.getUint8(0));

            // Subscribe to notifications
            await characteristic.startNotifications();

            characteristic.addEventListener('characteristicvaluechanged', (event: Event) => {
                const val = (event.target as BluetoothRemoteGATTCharacteristic).value;
                if (val) {
                    this.callbacks?.onBattery(val.getUint8(0));
                }
            });

            console.log('Battery monitoring started');
        } catch (error) {
            console.log('Battery service not available:', error);
        }
    }

    // Start SpO2 monitoring (if supported)
    private async startSpO2Monitoring(): Promise<void> {
        if (!this.server || !this.callbacks?.onSpO2) return;

        try {
            const service = await this.server.getPrimaryService(PULSE_OXIMETER_SERVICE);
            const characteristics = await service.getCharacteristics();

            for (const char of characteristics) {
                if (char.properties.notify) {
                    await char.startNotifications();

                    char.addEventListener('characteristicvaluechanged', (event: Event) => {
                        const value = (event.target as BluetoothRemoteGATTCharacteristic).value;
                        if (value && value.byteLength >= 2) {
                            // SpO2 is typically the first or second byte
                            const spo2 = value.getUint8(1);
                            if (spo2 > 0 && spo2 <= 100) {
                                this.callbacks?.onSpO2?.(spo2);
                            }
                        }
                    });
                }
            }

            console.log('SpO2 monitoring started');
        } catch (error) {
            throw error; // Let caller handle
        }
    }

    // Handle disconnect
    private handleDisconnect(): void {
        console.log('Device disconnected');
        this.callbacks?.onDisconnect();

        // Attempt reconnection
        if (this.reconnectAttempts < this.maxReconnectAttempts && this.device?.gatt) {
            this.reconnectAttempts++;
            console.log(`Attempting reconnection (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);

            setTimeout(async () => {
                try {
                    this.server = await this.device!.gatt!.connect();
                    await this.startHeartRateMonitoring();
                    await this.startBatteryMonitoring();
                    this.callbacks?.onConnect(this.device!.name || 'Unknown Device');
                } catch (error) {
                    console.error('Reconnection failed:', error);
                }
            }, 2000);
        }
    }

    // Disconnect from device
    disconnect(): void {
        if (this.server?.connected) {
            this.device?.gatt?.disconnect();
        }
        this.device = null;
        this.server = null;
        this.callbacks?.onDisconnect();
    }

    // Check if connected
    isConnected(): boolean {
        return this.server?.connected ?? false;
    }

    // Get device name
    getDeviceName(): string | null {
        return this.device?.name || null;
    }
}

// Export singleton instance
export const bluetoothService = new BluetoothService();
// updated validator
// updated render
// updated model
// updated module
