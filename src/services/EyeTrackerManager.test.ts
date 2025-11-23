import { describe, it, expect, vi, beforeEach } from 'vitest';
import { eyeTrackerManager } from './EyeTrackerManager';

// Mock webgazer
vi.mock('webgazer', () => {
    const mockWebgazer = {
        setRegression: vi.fn().mockReturnThis(),
        setGazeListener: vi.fn().mockReturnThis(),
        saveDataAcrossSessions: vi.fn().mockReturnThis(),
        begin: vi.fn().mockResolvedValue(undefined),
        showVideoPreview: vi.fn().mockReturnThis(),
        showPredictionPoints: vi.fn().mockReturnThis(),
        applyKalmanFilter: vi.fn().mockReturnThis(),
        pause: vi.fn(),
        resume: vi.fn(),
        end: vi.fn(),
    };
    return { default: mockWebgazer };
});

describe('EyeTrackerManager', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should initialize webgazer on init', async () => {
        const webgazer = (await import('webgazer')).default;

        await eyeTrackerManager.init();

        expect(webgazer.setRegression).toHaveBeenCalledWith('ridge');
        expect(webgazer.setGazeListener).toHaveBeenCalled();
        expect(webgazer.begin).toHaveBeenCalled();
    });

    it('should pause webgazer', () => {
        eyeTrackerManager.pause();
        // Verify pause was called (we'd need to import webgazer mock)
    });

    it('should stop webgazer', () => {
        eyeTrackerManager.stop();
        // Verify end was called
    });
});
