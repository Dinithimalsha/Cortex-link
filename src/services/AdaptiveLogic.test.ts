import { describe, it, expect } from 'vitest';
import { AdaptiveLogic, UIMode } from './AdaptiveLogic';

describe('AdaptiveLogic', () => {
    describe('determineUIMode', () => {
        it('should return CRITICAL when stress > 70, fixated, and errors > 3', () => {
            const mode = AdaptiveLogic.determineUIMode({
                stressIndex: 80,
                isFixated: true,
                droneErrorCount: 5,
            });
            expect(mode).toBe(UIMode.CRITICAL);
        });

        it('should return FOCUSED when stress > 50', () => {
            const mode = AdaptiveLogic.determineUIMode({
                stressIndex: 60,
                isFixated: false,
                droneErrorCount: 0,
            });
            expect(mode).toBe(UIMode.FOCUSED);
        });

        it('should return FOCUSED when fixated', () => {
            const mode = AdaptiveLogic.determineUIMode({
                stressIndex: 30,
                isFixated: true,
                droneErrorCount: 0,
            });
            expect(mode).toBe(UIMode.FOCUSED);
        });

        it('should return NORMAL when stress < 50, not fixated', () => {
            const mode = AdaptiveLogic.determineUIMode({
                stressIndex: 40,
                isFixated: false,
                droneErrorCount: 0,
            });
            expect(mode).toBe(UIMode.NORMAL);
        });

        it('should NOT return CRITICAL if not all conditions met', () => {
            // High stress but not fixated
            let mode = AdaptiveLogic.determineUIMode({
                stressIndex: 80,
                isFixated: false,
                droneErrorCount: 5,
            });
            expect(mode).not.toBe(UIMode.CRITICAL);

            // High stress, fixated, but low errors
            mode = AdaptiveLogic.determineUIMode({
                stressIndex: 80,
                isFixated: true,
                droneErrorCount: 1,
            });
            expect(mode).not.toBe(UIMode.CRITICAL);
        });

        it('should prioritize CRITICAL over FOCUSED', () => {
            // Both CRITICAL and FOCUSED conditions met, should return CRITICAL
            const mode = AdaptiveLogic.determineUIMode({
                stressIndex: 75,
                isFixated: true,
                droneErrorCount: 5,
            });
            expect(mode).toBe(UIMode.CRITICAL);
        });
    });

    describe('getModeDescription', () => {
        it('should return correct descriptions for each mode', () => {
            expect(AdaptiveLogic.getModeDescription(UIMode.NORMAL)).toContain('NORMAL');
            expect(AdaptiveLogic.getModeDescription(UIMode.FOCUSED)).toContain('FOCUSED');
            expect(AdaptiveLogic.getModeDescription(UIMode.CRITICAL)).toContain('CRITICAL');
        });
    });
});
