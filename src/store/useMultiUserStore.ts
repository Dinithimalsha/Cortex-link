import { create } from 'zustand';
import type { Task, OperatorState, HandoffEvent } from '../types/multiuser';

interface MultiUserState {
    simulationMode: 'single' | 'multi';
    operators: Map<string, OperatorState>;
    taskQueue: Task[];
    handoffHistory: HandoffEvent[];

    // Actions
    setSimulationMode: (mode: 'single' | 'multi') => void;
    addOperator: (operator: OperatorState) => void;
    updateOperatorState: (id: string, updates: Partial<OperatorState>) => void;
    createTask: (task: Omit<Task, 'id' | 'createdAt' | 'status'>) => void;
    assignTask: (taskId: string, operatorId: string) => void;
    completeTask: (taskId: string) => void;
    handoffTask: (taskId: string, fromId: string, toId: string, reason: HandoffEvent['reason']) => void;
    simulateStress: (operatorId: string, stressLevel: number) => void;
}

export const useMultiUserStore = create<MultiUserState>((set) => ({
    simulationMode: 'single',
    operators: new Map(),
    taskQueue: [],
    handoffHistory: [],

    setSimulationMode: (mode) => set({ simulationMode: mode }),

    addOperator: (operator) => set((state) => {
        const newOperators = new Map(state.operators);
        newOperators.set(operator.id, operator);
        return { operators: newOperators };
    }),

    updateOperatorState: (id, updates) => set((state) => {
        const newOperators = new Map(state.operators);
        const operator = newOperators.get(id);
        if (operator) {
            newOperators.set(id, { ...operator, ...updates });
        }
        return { operators: newOperators };
    }),

    createTask: (taskTemplate) => set((state) => {
        const newTask: Task = {
            ...taskTemplate,
            id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            createdAt: Date.now(),
            status: 'pending',
        };
        return { taskQueue: [...state.taskQueue, newTask] };
    }),

    assignTask: (taskId, operatorId) => set((state) => {
        const task = state.taskQueue.find(t => t.id === taskId);
        const operator = state.operators.get(operatorId);

        if (!task || !operator) return state;

        // Update task
        const updatedQueue = state.taskQueue.map(t =>
            t.id === taskId ? { ...t, assignedTo: operatorId, status: 'active' as const } : t
        );

        // Update operator
        const newOperators = new Map(state.operators);
        newOperators.set(operatorId, {
            ...operator,
            currentTasks: [...operator.currentTasks, task],
        });

        return { taskQueue: updatedQueue, operators: newOperators };
    }),

    completeTask: (taskId) => set((state) => {
        const task = state.taskQueue.find(t => t.id === taskId);
        if (!task || !task.assignedTo) return state;

        // Update task
        const updatedQueue = state.taskQueue.map(t =>
            t.id === taskId ? { ...t, status: 'completed' as const } : t
        );

        // Remove from operator
        const operator = state.operators.get(task.assignedTo);
        if (operator) {
            const newOperators = new Map(state.operators);
            newOperators.set(task.assignedTo, {
                ...operator,
                currentTasks: operator.currentTasks.filter(t => t.id !== taskId),
            });
            return { taskQueue: updatedQueue, operators: newOperators };
        }

        return { taskQueue: updatedQueue };
    }),

    handoffTask: (taskId, fromId, toId, reason) => set((state) => {
        const task = state.taskQueue.find(t => t.id === taskId);
        const fromOp = state.operators.get(fromId);
        const toOp = state.operators.get(toId);

        if (!task || !fromOp || !toOp) return state;

        // Create handoff event
        const handoffEvent: HandoffEvent = {
            id: `handoff-${Date.now()}`,
            timestamp: Date.now(),
            taskId,
            fromOperator: fromId,
            toOperator: toId,
            reason,
            fromStress: fromOp.stressIndex,
            toStress: toOp.stressIndex,
        };

        // Update task assignment
        const updatedQueue = state.taskQueue.map(t =>
            t.id === taskId ? { ...t, assignedTo: toId } : t
        );

        // Update operators
        const newOperators = new Map(state.operators);
        newOperators.set(fromId, {
            ...fromOp,
            currentTasks: fromOp.currentTasks.filter(t => t.id !== taskId),
        });
        newOperators.set(toId, {
            ...toOp,
            currentTasks: [...toOp.currentTasks, task],
        });

        return {
            taskQueue: updatedQueue,
            operators: newOperators,
            handoffHistory: [...state.handoffHistory, handoffEvent],
        };
    }),

    simulateStress: (operatorId, stressLevel) => set((state) => {
        const operator = state.operators.get(operatorId);
        if (!operator) return state;

        const newOperators = new Map(state.operators);
        newOperators.set(operatorId, {
            ...operator,
            stressIndex: stressLevel,
            capacity: 100 - stressLevel,
            heartRate: Math.round(60 + (stressLevel * 0.8)), // Simulate HR based on stress
        });

        return { operators: newOperators };
    }),
}));
