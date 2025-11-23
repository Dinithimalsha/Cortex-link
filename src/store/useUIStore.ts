import { create } from 'zustand';
import { UIMode } from '../services/AdaptiveLogic';

interface UIState {
    mode: UIMode;
    setMode: (mode: UIMode) => void;
}

export const useUIStore = create<UIState>((set) => ({
    mode: UIMode.NORMAL,
    setMode: (mode) => set({ mode }),
}));
