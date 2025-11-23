import { create } from 'zustand';
import type { Drone } from '../workers/simulation.worker';

interface FleetState {
    drones: Drone[];
    worker: Worker | null;
    initWorker: () => void;
    terminateWorker: () => void;
}

export const useFleetStore = create<FleetState>((set, get) => ({
    drones: [],
    worker: null,

    initWorker: () => {
        if (get().worker) return;

        const worker = new Worker(new URL('../workers/simulation.worker.ts', import.meta.url), {
            type: 'module',
        });

        worker.onmessage = (e) => {
            if (e.data.type === 'UPDATE') {
                set({ drones: e.data.payload });
            }
        };

        set({ worker });
    },

    terminateWorker: () => {
        const { worker } = get();
        if (worker) {
            worker.terminate();
            set({ worker: null });
        }
    },
}));
