export const UIMode = {
    NORMAL: 'NORMAL',
    FOCUSED: 'FOCUSED',
    CRITICAL: 'CRITICAL',
} as const;

export type UIMode = typeof UIMode[keyof typeof UIMode];

interface AdaptiveInputs {
    stressIndex: number;
    isFixated: boolean;
    droneErrorCount: number;
}

/**
 * Heuristic rules to determine the appropriate UI mode based on operator state
 * and system complexity.
 */
export class AdaptiveLogic {
    /**
     * Determines the UI mode based on current inputs.
     * 
     * Rules:
     * - CRITICAL: High stress (>70) + Fixation + Multiple errors (>3)
     *   → Operator is overwhelmed, show only critical data
     * - FOCUSED: Moderate stress (>50) OR Fixation
     *   → Operator is experiencing some load, reduce non-essentials
     * - NORMAL: Otherwise
     *   → Operator is handling the load well, show all data
     */
    static determineUIMode(inputs: AdaptiveInputs): UIMode {
        const { stressIndex, isFixated, droneErrorCount } = inputs;

        // CRITICAL: Operator is in panic state
        if (stressIndex > 70 && isFixated && droneErrorCount > 3) {
            return UIMode.CRITICAL;
        }

        // FOCUSED: Operator is experiencing moderate load
        if (stressIndex > 50 || isFixated) {
            return UIMode.FOCUSED;
        }

        // NORMAL: Operator is handling the load
        return UIMode.NORMAL;
    }

    /**
     * Get a human-readable description of the UI mode.
     */
    static getModeDescription(mode: UIMode): string {
        switch (mode) {
            case UIMode.CRITICAL:
                return 'CRITICAL: Showing only essential data';
            case UIMode.FOCUSED:
                return 'FOCUSED: Reducing non-essential information';
            case UIMode.NORMAL:
                return 'NORMAL: Full data visibility';
        }
    }
}
