export interface OperatorState {
    id: string;
    name: string;
    role: 'primary' | 'backup' | 'supervisor';
    heartRate: number;
    stressIndex: number;
    gazeRegion: string;
    isFixated: boolean;
    currentTasks: Task[];
    capacity: number;
    isOnline: boolean;
    socketId?: string;
}

export interface Task {
    id: string;
    type: 'drone_monitoring' | 'alert_response' | 'system_check';
    priority: 'low' | 'medium' | 'high' | 'critical';
    droneId?: string;
    title: string;
    description: string;
    createdAt: number;
    assignedTo?: string;
    status: 'pending' | 'active' | 'completed';
    minCapacity: number;
}

export interface HandoffEvent {
    id: string;
    timestamp: number;
    taskId: string;
    fromOperator: string;
    toOperator: string;
    reason: 'stress_overload' | 'manual_request' | 'offline' | 'gaze_loss';
    fromStress: number;
    toStress: number;
}

// Socket.io event types
export interface ServerToClientEvents {
    task_assigned: (data: { taskId: string; task: Task }) => void;
    task_handoff: (data: { task: Task; fromOperator: string }) => void;
    operator_state_update: (data: { operators: Record<string, OperatorState> }) => void;
    handoff_event: (event: HandoffEvent) => void;
    connection_confirmed: (data: { operatorId: string }) => void;
}

export interface ClientToServerEvents {
    operator_connect: (data: { operator: OperatorState }) => void;
    operator_state: (data: { state: Partial<OperatorState> }) => void;
    task_created: (data: { task: Omit<Task, 'id' | 'createdAt' | 'status'> }) => void;
    task_completed: (data: { taskId: string }) => void;
    manual_handoff: (data: { taskId: string; toOperatorId: string }) => void;
    disconnect: () => void;
}
