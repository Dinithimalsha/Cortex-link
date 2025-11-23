import { Server } from 'socket.io';
import type { HandoffEvent, Task, OperatorState } from '../types';
import { StateAggregator } from './StateAggregator';
import { LoadBalancer } from './LoadBalancer';

/**
 * HandoffManager: Orchestrates automatic task migrations
 * Continuously monitors operator states and triggers handoffs when needed
 */
export class HandoffManager {
    private io: Server;
    private stateAggregator: StateAggregator;
    private monitoringInterval: NodeJS.Timeout | null = null;
    private handoffHistory: HandoffEvent[] = [];
    private tasks: Map<string, Task> = new Map();

    constructor(io: Server, stateAggregator: StateAggregator) {
        this.io = io;
        this.stateAggregator = stateAggregator;
    }

    /**
     * Start continuous monitoring for handoff conditions
     */
    startMonitoring(): void {
        if (this.monitoringInterval) return; // Already running

        console.log('[HandoffManager] Starting monitoring...');
        this.monitoringInterval = setInterval(() => {
            this.checkForHandoffs();
        }, 1000); // Check every second
    }

    /**
     * Stop monitoring
     */
    stopMonitoring(): void {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = null;
            console.log('[HandoffManager] Monitoring stopped');
        }
    }

    /**
     * Check all operators for handoff conditions
     */
    private checkForHandoffs(): void {
        const operators = this.stateAggregator.getAllOperators();

        operators.forEach((operator) => {
            const handoff = LoadBalancer.autoHandoff(operator, operators);
            if (handoff) {
                this.executeHandoff(operator.id, handoff.toOperatorId, handoff.taskId, handoff.reason);
            }
        });
    }

    /**
     * Execute a task handoff
     */
    executeHandoff(
        fromOperatorId: string,
        toOperatorId: string,
        taskId: string,
        reason: HandoffEvent['reason']
    ): void {
        const fromOperator = this.stateAggregator.getOperatorState(fromOperatorId);
        const toOperator = this.stateAggregator.getOperatorState(toOperatorId);
        const task = this.tasks.get(taskId);

        if (!fromOperator || !toOperator || !task) {
            console.error('[HandoffManager] Invalid handoff attempt:', {
                fromOperatorId,
                toOperatorId,
                taskId,
            });
            return;
        }

        // Create handoff event
        const event: HandoffEvent = {
            id: `handoff-${Date.now()}`,
            timestamp: Date.now(),
            taskId,
            fromOperator: fromOperatorId,
            toOperator: toOperatorId,
            reason,
            fromStress: fromOperator.stressIndex,
            toStress: toOperator.stressIndex,
        };

        // Update task assignment
        task.assignedTo = toOperatorId;
        this.tasks.set(taskId, task);

        // Update operator states
        fromOperator.currentTasks = fromOperator.currentTasks.filter((t) => t.id !== taskId);
        toOperator.currentTasks.push(task);

        this.stateAggregator.updateOperatorState(fromOperatorId, fromOperator);
        this.stateAggregator.updateOperatorState(toOperatorId, toOperator);

        // Store handoff event
        this.handoffHistory.push(event);

        // Broadcast handoff to clients
        this.io.to(toOperator.socketId!).emit('task_handoff', {
            task,
            fromOperator: fromOperatorId,
        });

        this.io.emit('handoff_event', event);

        console.log(`[HandoffManager] Task ${taskId} handed from ${fromOperatorId} to ${toOperatorId}`);
    }

    /**
     * Register a new task
     */
    addTask(task: Task): void {
        this.tasks.set(task.id, task);
    }

    /**
     * Remove a completed task
     */
    removeTask(taskId: string): void {
        this.tasks.delete(taskId);
    }

    /**
     * Get handoff history
     */
    getHistory(): HandoffEvent[] {
        return [...this.handoffHistory];
    }
}
