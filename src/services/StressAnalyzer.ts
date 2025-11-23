export class StressAnalyzer {
    private rrIntervals: number[] = [];
    private readonly windowSize: number;

    constructor(windowSize: number = 30) {
        this.windowSize = windowSize;
    }

    /**
     * Adds a new RR-Interval (in milliseconds) to the rolling window.
     * @param interval RR-Interval in ms
     */
    addRRInterval(interval: number) {
        this.rrIntervals.push(interval);
        if (this.rrIntervals.length > this.windowSize) {
            this.rrIntervals.shift();
        }
    }

    /**
     * Calculates the Root Mean Square of Successive Differences (RMSSD).
     * RMSSD is the standard time-domain measure for short-term HRV.
     * Higher RMSSD = Higher Parasympathetic activity (Relaxation).
     * @returns RMSSD in ms, or 0 if not enough data.
     */
    calculateRMSSD(): number {
        if (this.rrIntervals.length < 2) return 0;

        let sumSquaredDiffs = 0;
        for (let i = 1; i < this.rrIntervals.length; i++) {
            const diff = this.rrIntervals[i] - this.rrIntervals[i - 1];
            sumSquaredDiffs += diff * diff;
        }

        const meanSquaredDiff = sumSquaredDiffs / (this.rrIntervals.length - 1);
        return Math.sqrt(meanSquaredDiff);
    }

    /**
     * Calculates a normalized Stress Index (0-100).
     * Uses an inverted scale of RMSSD.
     * Baseline assumption: 
     * - RMSSD > 50ms = Low Stress (Relaxed)
     * - RMSSD < 20ms = High Stress (Anxious/Focus)
     * @returns Stress Index (0 = Relaxed, 100 = Stressed)
     */
    getStressIndex(): number {
        const rmssd = this.calculateRMSSD();

        // Map RMSSD to Stress. 
        // We'll use a simple linear mapping for now, clamped between 20 and 100.
        // 100ms RMSSD -> 0 Stress
        // 20ms RMSSD -> 100 Stress

        const minRMSSD = 20;
        const maxRMSSD = 100;

        if (rmssd >= maxRMSSD) return 0;
        if (rmssd <= minRMSSD) return 100;

        // Linear interpolation
        // stress = 100 - ((rmssd - min) / (max - min)) * 100
        const normalized = (rmssd - minRMSSD) / (maxRMSSD - minRMSSD);
        return Math.round(100 - (normalized * 100));
    }

    reset() {
        this.rrIntervals = [];
    }
}

export const stressAnalyzer = new StressAnalyzer();
