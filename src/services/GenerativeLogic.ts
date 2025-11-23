/**
 * Pure functions to map Stress Index (0-100) to Audio/Visual parameters.
 * Separated for property-based testing.
 */

export const GenerativeLogic = {
    // --- Visual Mappings ---

    /**
     * Maps Stress (0-100) to Tunnel Speed.
     * Low Stress: Slow (0.1)
     * High Stress: Fast (2.0)
     */
    getTunnelSpeed: (stress: number): number => {
        const normalized = Math.max(0, Math.min(100, stress)) / 100;
        // Exponential curve for dramatic effect at high stress
        return 0.1 + (normalized * normalized * 1.9);
    },

    /**
     * Maps Stress (0-100) to Field of View (FOV).
     * Low Stress: Normal (75)
     * High Stress: Tunnel Vision (100)
     */
    getFOV: (stress: number): number => {
        const normalized = Math.max(0, Math.min(100, stress)) / 100;
        return 75 + (normalized * 25);
    },

    /**
     * Maps Stress (0-100) to Color Hue.
     * Low Stress: Blue/Cyan (200)
     * High Stress: Red/Orange (0)
     */
    getTunnelHue: (stress: number): number => {
        const normalized = Math.max(0, Math.min(100, stress)) / 100;
        return 200 - (normalized * 200);
    },

    /**
     * Maps Stress (0-100) to Distortion Factor.
     * Low Stress: None (0)
     * High Stress: High (1.0)
     */
    getDistortion: (stress: number): number => {
        const normalized = Math.max(0, Math.min(100, stress)) / 100;
        return normalized > 0.5 ? (normalized - 0.5) * 2 : 0;
    },

    // --- Audio Mappings ---

    /**
     * Maps Stress (0-100) to BPM.
     * Low Stress: 60 BPM
     * High Stress: 140 BPM
     */
    getBPM: (stress: number): number => {
        const normalized = Math.max(0, Math.min(100, stress)) / 100;
        return 60 + (normalized * 80);
    },

    /**
     * Maps Stress (0-100) to Note Probability (Density).
     * Low Stress: Sparse (0.2)
     * High Stress: Dense (0.9)
     */
    getNoteProbability: (stress: number): number => {
        const normalized = Math.max(0, Math.min(100, stress)) / 100;
        return 0.2 + (normalized * 0.7);
    }
};
