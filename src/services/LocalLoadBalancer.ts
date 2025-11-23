import type { Task, OperatorState, HandoffEvent } from '../types/multiuser';

/**
 * Local Load Balancer: Implements Min-Stress routing algorithm
 * for task assignment in the multi-user simulation environment.
 */
export class LocalLoadBalancer {
    /**
     * Assign a task to the operator with the lowest stress level.
     * 
     * Algorithm: min(stressIndex) where capacity >= task.minCapacity
     */
    static assignTaskToLeastStressed(
        task: Task,
        operators: Map<string, OperatorState>
    ): string | null {
        const availableOperators = Array.from(operators.values()).filter(
            (op) => op.isOnline && op.capacity >= task.minCapacity
        );

        if (availableOperators.length === 0) return null;

        // Sort by stress (ascending) and return the least stressed
        const leastStressed = availableOperators.sort(
            (a, b) => a.stressIndex - b.stressIndex
        )[0];

        return leastStressed.id;
    }

    /**
     * Check if an operator should trigger a handoff (stress >80% for >3s).
     * 
     * In a real system, this would use a time-based check. For simulation,
     * we trigger immediately if stress exceeds threshold.
     */
    static shouldHandoff(operator: OperatorState): boolean {
        return (
            operator.stressIndex > 80 &&
            operator.currentTasks.length > 0
        );
    }

    /**
     * Determine handoff reason based on operator state.
     */
    static getHandoffReason(operator: OperatorState): HandoffEvent['reason'] {
        if (!operator.isOnline) return 'offline';
        if (operator.isFixated && operator.gazeRegion === 'off_screen') return 'gaze_loss';
        if (operator.stressIndex > 80) return 'stress_overload';
        return 'manual_request';
    }

    /**
     * Find the best task to handoff (highest priority).
     */
    static selectTaskToHandoff(tasks: Task[]): Task | null {
        if (tasks.length === 0) return null;

        const priorityMap = { critical: 4, high: 3, medium: 2, low: 1 };
        return tasks.sort((a, b) => priorityMap[b.priority] - priorityMap[a.priority])[0];
    }

    /**
     * Execute automatic handoff if conditions are met.
     * 
     * @returns HandoffEvent if handoff occurred, null otherwise
     */
    static autoHandoff(
        fromOperator: OperatorState,
        operators: Map<string, OperatorState>
    ): { taskId: string; toOperatorId: string; reason: HandoffEvent['reason'] } | null {
        if (!this.shouldHandoff(fromOperator)) return null;

        const taskToHandoff = this.selectTaskToHandoff(fromOperator.currentTasks);
        if (!taskToHandoff) return null;

        // Find available operator (excluding the source)
        const availableOperators = Array.from(operators.values()).filter(
            (op) => op.id !== fromOperator.id && op.isOnline && op.capacity >= taskToHandoff.minCapacity
        );

        if (availableOperators.length === 0) return null;

        const targetOperator = availableOperators.sort(
            (a, b) => a.stressIndex - b.stressIndex
        )[0];

        return {
            taskId: taskToHandoff.id,
            toOperatorId: targetOperator.id,
            reason: this.getHandoffReason(fromOperator),
        };
    }
}
