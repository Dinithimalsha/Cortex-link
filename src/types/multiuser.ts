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
    minCapacity: number; // Required operator capacity (0-100)
}

export interface OperatorState {
    id: string;
    name: string;
    role: 'primary' | 'backup' | 'supervisor';
    heartRate: number;
    stressIndex: number;
    gazeRegion: string;
    isFixated: boolean;
    currentTasks: Task[];
    capacity: number; // 0-100 (inverse of stress)
    isOnline: boolean;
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
