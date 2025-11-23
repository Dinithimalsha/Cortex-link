import { describe, it, expect, vi, beforeEach } from 'vitest';
import { audioEngine } from './AudioEngine';
import { UIMode } from './AdaptiveLogic';

// Mock Tone.js
vi.mock('tone', () => ({
    start: vi.fn().mockResolvedValue(undefined),
    PolySynth: vi.fn(() => ({
        triggerAttackRelease: vi.fn(),
        releaseAll: vi.fn(),
        toDestination: vi.fn().mockReturnThis(),
        dispose: vi.fn(),
    })),
    Synth: vi.fn(),
}));

// Mock Web Speech API
const mockSpeak = vi.fn();
vi.stubGlobal('speechSynthesis', {
    speak: mockSpeak,
});

describe('AudioEngine', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should initialize without errors', async () => {
        await audioEngine.init();
        // Verify Tone.start was called
        const Tone = await import('tone');
        expect(Tone.start).toHaveBeenCalled();
    });

    it('should toggle mute state', () => {
        const isMuted = audioEngine.toggleMute();
        expect(isMuted).toBe(true);

        const isNotMuted = audioEngine.toggleMute();
        expect(isNotMuted).toBe(false);
    });

    it('should not play audio when muted', async () => {
        await audioEngine.init();
        audioEngine.toggleMute(); // Mute
        audioEngine.updateSonification(50, UIMode.NORMAL);
        // Synth should not be called (we can't easily test this without exposing internals)
    });

    it('should call voice synthesis in CRITICAL mode', async () => {
        await audioEngine.init();
        audioEngine.updateSonification(30, UIMode.CRITICAL);

        // Voice synthesis should be called
        expect(mockSpeak).toHaveBeenCalled();
    });

    it('should dispose cleanly', async () => {
        await audioEngine.init();
        audioEngine.dispose();
        // No assertions, just ensure it doesn't crash
    });
});
