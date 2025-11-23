import { motion } from 'framer-motion';
import { User, Activity, Eye, AlertCircle } from 'lucide-react';
import type { OperatorState, Task } from '../../types/multiuser';
import { useUIStore } from '../../store/useUIStore';
import { UIMode } from '../../services/AdaptiveLogic';

interface OperatorPanelProps {
    operator: OperatorState;
    onTaskComplete: (taskId: string) => void;
    onSimulateStress: (stressLevel: number) => void;
}

export function OperatorPanel({ operator, onTaskComplete, onSimulateStress }: OperatorPanelProps) {
    const mode = useUIStore((state) => state.mode);

    const getModeColor = (m: typeof mode) => {
        switch (m) {
            case UIMode.CRITICAL:
                return '#ef4444';
            case UIMode.FOCUSED:
                return '#eab308';
            default:
                return '#3b82f6';
        }
    };

    return (
        <motion.div
            style={{
                display: 'flex',
                flexDirection: 'column',
                height: '100vh',
                background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
                border: `2px solid ${getModeColor(mode)}`,
                position: 'relative',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            {/* Operator Header */}
            <div
                style={{
                    padding: '12px 16px',
                    background: 'rgba(0, 0, 0, 0.3)',
                    borderBottom: `1px solid ${getModeColor(mode)}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <User size={18} color={operator.isOnline ? '#10b981' : '#6b7280'} />
                    <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#fff' }}>
                        {operator.name} ({operator.role})
                    </span>
                </div>

                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div style={{ fontSize: '11px', color: '#9ca3af' }}>
                        <Activity size={14} style={{ display: 'inline', marginRight: '4px' }} />
                        {operator.heartRate} BPM
                    </div>
                    <div style={{ fontSize: '11px', color: '#9ca3af' }}>
                        <Eye size={14} style={{ display: 'inline', marginRight: '4px' }} />
                        {operator.gazeRegion}
                    </div>
                </div>
            </div>

            {/* Stress Indicator */}
            <div style={{ padding: '8px 16px', background: 'rgba(0, 0, 0, 0.2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', color: '#9ca3af' }}>STRESS INDEX</span>
                    <span style={{ fontSize: '11px', fontWeight: 'bold', color: getModeColor(mode) }}>
                        {Math.round(operator.stressIndex)}%
                    </span>
                </div>
                <div
                    style={{
                        width: '100%',
                        height: '6px',
                        background: 'rgba(255, 255, 255, 0.1)',
                        borderRadius: '3px',
                        overflow: 'hidden',
                    }}
                >
                    <motion.div
                        style={{
                            height: '100%',
                            background: getModeColor(mode),
                        }}
                        animate={{ width: `${operator.stressIndex}%` }}
                        transition={{ duration: 0.3 }}
                    />
                </div>

                {/* Stress Simulator Slider */}
                <div style={{ marginTop: '8px' }}>
                    <label style={{ fontSize: '10px', color: '#6b7280' }}>SIMULATE:</label>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={operator.stressIndex}
                        onChange={(e) => onSimulateStress(Number(e.target.value))}
                        style={{ width: '100%', marginTop: '4px' }}
                    />
                </div>
            </div>

            {/* Task Queue */}
            <div style={{ flex: 1, padding: '16px', overflowY: 'auto' }}>
                <h3 style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '12px' }}>
                    ACTIVE TASKS ({operator.currentTasks.length})
                </h3>

                {operator.currentTasks.length === 0 ? (
                    <div style={{ textAlign: 'center', color: '#6b7280', padding: '20px', fontSize: '12px' }}>
                        No active tasks
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {operator.currentTasks.map((task) => (
                            <TaskCard key={task.id} task={task} onComplete={onTaskComplete} />
                        ))}
                    </div>
                )}
            </div>

            {/* Mode Badge */}
            <motion.div
                style={{
                    position: 'absolute',
                    top: '50%',
                    right: '8px',
                    transform: 'translateY(-50%) rotate(90deg)',
                    padding: '4px 12px',
                    background: getModeColor(mode),
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    color: '#fff',
                }}
                initial={false}
                animate={{ scale: mode === UIMode.CRITICAL ? [1, 1.1, 1] : 1 }}
                transition={{ duration: 0.5, repeat: mode === UIMode.CRITICAL ? Infinity : 0 }}
            >
                {mode}
            </motion.div>
        </motion.div>
    );
}

function TaskCard({ task, onComplete }: { task: Task; onComplete: (id: string) => void }) {
    const getPriorityColor = (priority: Task['priority']) => {
        switch (priority) {
            case 'critical':
                return '#ef4444';
            case 'high':
                return '#f59e0b';
            case 'medium':
                return '#eab308';
            default:
                return '#3b82f6';
        }
    };

    return (
        <motion.div
            style={{
                padding: '12px',
                background: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '6px',
                borderLeft: `3px solid ${getPriorityColor(task.priority)}`,
                cursor: 'pointer',
            }}
            whileHover={{ scale: 1.02, background: 'rgba(255, 255, 255, 0.08)' }}
            onClick={() => onComplete(task.id)}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#fff', marginBottom: '4px' }}>
                        {task.title}
                    </div>
                    <div style={{ fontSize: '10px', color: '#9ca3af' }}>
                        {task.description}
                    </div>
                </div>
                <div
                    style={{
                        fontSize: '9px',
                        padding: '2px 6px',
                        background: getPriorityColor(task.priority),
                        borderRadius: '3px',
                        color: '#fff',
                        fontWeight: 'bold',
                    }}
                >
                    {task.priority.toUpperCase()}
                </div>
            </div>
            {task.droneId && (
                <div style={{ marginTop: '6px', fontSize: '10px', color: '#6b7280' }}>
                    <AlertCircle size={10} style={{ display: 'inline', marginRight: '4px' }} />
                    Drone: {task.droneId}
                </div>
            )}
        </motion.div>
    );
}
