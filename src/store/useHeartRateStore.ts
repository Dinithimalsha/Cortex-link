import { create } from 'zustand';

interface HeartRateState {
  isConnected: boolean;
  isConnecting: boolean;
  heartRate: number;
  hrv: number;
  stressIndex: number;
  history: { timestamp: number; heartRate: number; stressIndex: number }[];
  deviceId: string | null;
  error: string | null;
  setIsConnected: (isConnected: boolean) => void;
  setIsConnecting: (isConnecting: boolean) => void;
  setHeartRate: (heartRate: number) => void;
  setMetrics: (hrv: number, stressIndex: number) => void;
  setDeviceId: (deviceId: string | null) => void;
  setError: (error: string | null) => void;
}

export const useHeartRateStore = create<HeartRateState>((set) => ({
  isConnected: false,
  isConnecting: false,
  heartRate: 0,
  hrv: 0,
  stressIndex: 0,
  history: [],
  deviceId: null,
  error: null,
  setIsConnected: (isConnected) => set({ isConnected }),
  setIsConnecting: (isConnecting) => set({ isConnecting }),
  setHeartRate: (heartRate) => set((state) => {
    const now = Date.now();
    // Keep last 60 points (approx 60 seconds if 1hz)
    const newHistory = [...state.history, { timestamp: now, heartRate, stressIndex: state.stressIndex }];
    if (newHistory.length > 60) newHistory.shift();
    return { heartRate, history: newHistory };
  }),
  setMetrics: (hrv, stressIndex) => set({ hrv, stressIndex }),
  setDeviceId: (deviceId) => set({ deviceId }),
  setError: (error) => set({ error }),
}));
