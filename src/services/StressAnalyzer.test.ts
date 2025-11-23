import { describe, it, expect, beforeEach } from 'vitest';
import { StressAnalyzer } from './StressAnalyzer';
import fc from 'fast-check';

describe('StressAnalyzer', () => {
    let analyzer: StressAnalyzer;

    beforeEach(() => {
        analyzer = new StressAnalyzer(30);
    });

    it('should calculate RMSSD correctly for known values', () => {
        // RR: 800, 810, 800
        // Diffs: 10, -10
        // Squared Diffs: 100, 100
        // Mean Squared Diff: 200 / 2 = 100
        // RMSSD: sqrt(100) = 10
        analyzer.addRRInterval(800);
        analyzer.addRRInterval(810);
        analyzer.addRRInterval(800);

        expect(analyzer.calculateRMSSD()).toBe(10);
    });

    it('should return 0 RMSSD for less than 2 intervals', () => {
        analyzer.addRRInterval(800);
        expect(analyzer.calculateRMSSD()).toBe(0);
    });

    it('should maintain window size', () => {
        const smallAnalyzer = new StressAnalyzer(3);
        smallAnalyzer.addRRInterval(100);
        smallAnalyzer.addRRInterval(200);
        smallAnalyzer.addRRInterval(300);
        smallAnalyzer.addRRInterval(400); // Should push out 100

        // Remaining: 200, 300, 400
        // Diffs: 100, 100
        // Mean Sq: (10000 + 10000) / 2 = 10000
        // RMSSD: 100
        expect(smallAnalyzer.calculateRMSSD()).toBe(100);
    });

    // Property-based testing
    it('should always return Stress Index between 0 and 100', () => {
        fc.assert(
            fc.property(fc.array(fc.integer({ min: 300, max: 1500 }), { minLength: 2, maxLength: 50 }), (intervals) => {
                const propAnalyzer = new StressAnalyzer(100);
                intervals.forEach(i => propAnalyzer.addRRInterval(i));

                const stress = propAnalyzer.getStressIndex();
                return stress >= 0 && stress <= 100;
            })
        );
    });

    it('should calculate lower stress for higher variability (property)', () => {
        // High variability sequence vs Low variability sequence
        const highVar = [800, 900, 800, 900]; // Diff 100
        const lowVar = [800, 810, 800, 810]; // Diff 10

        const analyzerHigh = new StressAnalyzer();
        highVar.forEach(i => analyzerHigh.addRRInterval(i));

        const analyzerLow = new StressAnalyzer();
        lowVar.forEach(i => analyzerLow.addRRInterval(i));

        // Higher RMSSD = Lower Stress
        expect(analyzerHigh.calculateRMSSD()).toBeGreaterThan(analyzerLow.calculateRMSSD());
        expect(analyzerHigh.getStressIndex()).toBeLessThan(analyzerLow.getStressIndex());
    });
});
