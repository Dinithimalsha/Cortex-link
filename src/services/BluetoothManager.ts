import { useHeartRateStore } from '../store/useHeartRateStore';
import { stressAnalyzer } from './StressAnalyzer';

// Exported for testing
export const parseHeartRate = (value: DataView): { heartRate: number, rrIntervals: number[] } => {
    const flags = value.getUint8(0);
    const is16Bit = (flags & 0x01) === 1;
    const rrIntervalPresent = (flags & 0x10) === 0x10;

    let offset = 1;
    let heartRate: number;

    if (is16Bit) {
        heartRate = value.getUint16(offset, true);
        offset += 2;
    } else {
        heartRate = value.getUint8(offset);
        offset += 1;
    }

    // Skip Energy Expended if present (Bit 3)
    const energyExpendedPresent = (flags & 0x08) === 0x08;
    if (energyExpendedPresent) {
        offset += 2;
    }

    const rrIntervals: number[] = [];
    if (rrIntervalPresent) {
        while (offset + 1 < value.byteLength) {
            const rr = value.getUint16(offset, true);
            // RR intervals are in 1/1024 seconds units per BLE spec
            // Convert to milliseconds: (rr / 1024) * 1000
            const rrMs = (rr / 1024) * 1000;
            rrIntervals.push(rrMs);
            offset += 2;
        }
    }

    return { heartRate, rrIntervals };
};

export class BluetoothManager {
    private device: BluetoothDevice | null = null;
    private server: BluetoothRemoteGATTServer | null = null;
    private service: BluetoothRemoteGATTService | null = null;
    private characteristic: BluetoothRemoteGATTCharacteristic | null = null;
    private simulationInterval: any = null;

    async connect() {
        try {
            useHeartRateStore.getState().setIsConnecting(true);
            useHeartRateStore.getState().setError(null);
            stressAnalyzer.reset();

            // Request device with Heart Rate service
            this.device = await navigator.bluetooth.requestDevice({
                filters: [{ services: ['heart_rate'] }],
                optionalServices: ['heart_rate']
            });

            if (!this.device) throw new Error('No device selected');

            this.device.addEventListener('gattserverdisconnected', this.onDisconnected);

            this.server = await this.device.gatt!.connect();
            this.service = await this.server.getPrimaryService('heart_rate');
            this.characteristic = await this.service.getCharacteristic('heart_rate_measurement');

            await this.characteristic.startNotifications();
            this.characteristic.addEventListener('characteristicvaluechanged', this.handleHeartRateChanged);

            useHeartRateStore.getState().setIsConnected(true);
            useHeartRateStore.getState().setDeviceId(this.device.name || this.device.id);
        } catch (error: any) {
            console.error('Connection failed', error);
            useHeartRateStore.getState().setError(error.message);
            useHeartRateStore.getState().setIsConnected(false);
        } finally {
            useHeartRateStore.getState().setIsConnecting(false);
        }
    }

    startSimulation() {
        this.disconnect(); // Ensure no active connection
        useHeartRateStore.getState().setIsConnecting(true);
        stressAnalyzer.reset();

        setTimeout(() => {
            useHeartRateStore.getState().setIsConnected(true);
            useHeartRateStore.getState().setDeviceId("Simulator-01");
            useHeartRateStore.getState().setIsConnecting(false);

            this.simulationInterval = setInterval(() => {
                // Simulate heart rate 60-100
                const simulatedHR = Math.floor(Math.random() * (100 - 60 + 1)) + 60;

                // Simulate RR intervals (inverse to HR roughly)
                // 60 BPM = 1000ms RR
                // 100 BPM = 600ms RR
                // Add some jitter for HRV
                const baseRR = (60 / simulatedHR) * 1000;
                const jitter = (Math.random() - 0.5) * 50; // +/- 25ms
                const rr = baseRR + jitter;

                stressAnalyzer.addRRInterval(rr);

                useHeartRateStore.getState().setHeartRate(simulatedHR);
                useHeartRateStore.getState().setMetrics(
                    Math.round(stressAnalyzer.calculateRMSSD()),
                    stressAnalyzer.getStressIndex()
                );
            }, 1000);
        }, 1000); // Fake connection delay
    }

    disconnect() {
        if (this.simulationInterval) {
            clearInterval(this.simulationInterval);
            this.simulationInterval = null;
            this.onDisconnected();
            return;
        }

        if (this.device && this.device.gatt?.connected) {
            this.device.gatt.disconnect();
        }
    }

    private onDisconnected = () => {
        useHeartRateStore.getState().setIsConnected(false);
        useHeartRateStore.getState().setHeartRate(0);
        useHeartRateStore.getState().setMetrics(0, 0);
        console.log('Device disconnected');
    };

    private handleHeartRateChanged = (event: Event) => {
        const characteristic = event.target as BluetoothRemoteGATTCharacteristic;
        const value = characteristic.value;
        if (!value) return;

        const { heartRate, rrIntervals } = parseHeartRate(value);

        rrIntervals.forEach(rr => stressAnalyzer.addRRInterval(rr));

        useHeartRateStore.getState().setHeartRate(heartRate);
        useHeartRateStore.getState().setMetrics(
            Math.round(stressAnalyzer.calculateRMSSD()),
            stressAnalyzer.getStressIndex()
        );
    };
}

export const bluetoothManager = new BluetoothManager();
