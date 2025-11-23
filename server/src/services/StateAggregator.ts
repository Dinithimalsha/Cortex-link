import type { OperatorState } from '../types';

/**
 * StateAggregator: Centralized operator state management
 * Maintains real-time biometric data for all connected operators
 */
export class StateAggregator {
    private operators: Map<string, OperatorState> = new Map();

    /**
     * Update operator state with new biometric data
     */
    updateOperatorState(id: string, updates: Partial<OperatorState>): void {
        const existing = this.operators.get(id);
        if (existing) {
            this.operators.set(id, { ...existing, ...updates });
        } else {
            // New operator - create entry
            this.operators.set(id, updates as OperatorState);
        }
    }

    /**
     * Get specific operator state
     */
    getOperatorState(id: string): OperatorState | undefined {
        return this.operators.get(id);
    }

    /**
     * Get all connected operators
     */
    getAllOperators(): Map<string, OperatorState> {
        return new Map(this.operators);
    }

    /**
     * Get all operators as plain object (for Socket.io broadcasting)
     */
    getAllOperatorsAsObject(): Record<string, OperatorState> {
        const obj: Record<string, OperatorState> = {};
        this.operators.forEach((state, id) => {
            obj[id] = state;
        });
        return obj;
    }

    /**
     * Remove operator (on disconnect)
     */
    removeOperator(id: string): void {
        this.operators.delete(id);
    }

    /**
     * Get operator count
     */
    getOperatorCount(): number {
        return this.operators.size;
    }

    /**
     * Clear all operators (for testing)
     */
    clear(): void {
        this.operators.clear();
    }
}

export const stateAggregator = new StateAggregator();
