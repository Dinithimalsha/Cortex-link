import { create } from 'zustand';

interface GazeData {
    x: number;
    y: number;
    timestamp: number;
    velocity: number; // pixels per ms
    isFixated: boolean;
}

interface HumanState {
    gaze: GazeData;
    isCalibrated: boolean;
    setGaze: (x: number, y: number) => void;
    setCalibrated: (calibrated: boolean) => void;
}

const FIXATION_THRESHOLD_VELOCITY = 0.5; // pixels/ms (tunable)
// const FIXATION_WINDOW_MS = 1000; // 1 second to consider it a fixation

export const useHumanStore = create<HumanState>((set, get) => ({
    gaze: {
        x: 0,
        y: 0,
        timestamp: 0,
        velocity: 0,
        isFixated: false,
    },
    isCalibrated: false,

    setGaze: (x, y) => {
        const now = performance.now();
        const prev = get().gaze;

        // Calculate velocity
        const dt = now - prev.timestamp;
        let velocity = 0;

        if (dt > 0) {
            const dx = x - prev.x;
            const dy = y - prev.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            velocity = distance / dt;
        }

        // Simple fixation logic: if velocity is low for this frame.
        // Real fixation detection requires a sliding window, but for now we use instantaneous low velocity
        // combined with a "Fixation" state machine in Phase 3.
        // Here we just flag if the *current movement* is slow enough to be a fixation candidate.
        const isFixated = velocity < FIXATION_THRESHOLD_VELOCITY;

        set({
            gaze: {
                x,
                y,
                timestamp: now,
                velocity,
                isFixated,
            },
        });
    },

    setCalibrated: (calibrated) => set({ isCalibrated: calibrated }),
}));
