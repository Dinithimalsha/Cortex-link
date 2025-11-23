import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, ArrowRightLeft, Clock, Wifi, WifiOff } from 'lucide-react';
import { OperatorPanel } from './OperatorPanel';
import { useMultiUserStore } from '../../store/useMultiUserStore';
import { LocalLoadBalancer } from '../../services/LocalLoadBalancer';
import { hiveClient } from '../../services/HiveClient';
import type { OperatorState } from '../../types/multiuser';

export function SplitScreen() {
    const {
        operators,
        taskQueue,
        handoffHistory,
        addOperator,
        createTask,
        assignTask,
        completeTask,
        handoffTask,
        simulateStress,
    } = useMultiUserStore();

    const [autoHandoffEnabled, setAutoHandoffEnabled] = useState(true);
    const [hiveConnected, setHiveConnected] = useState(false);

    const handleHiveToggle = () => {
        if (hiveConnected) {
            hiveClient.disconnect();
            setHiveConnected(false);
        } else {
            const socket = hiveClient.connect();

            socket.on('connection_confirmed', () => {
                setHiveConnected(true);
                console.log('[SplitScreen] Connected to Hive');
            });

            socket.on('disconnect', () => {
                setHiveConnected(false);
            });

            // Register operators with Hive
            operators.forEach((operator) => {
                socket.emit('operator_connect', { operator });
            });
        }
    };

    // Initialize operators
    useEffect(() => {
        const operatorA: OperatorState = {
            id: 'op_alpha',
            name: 'Operator Alpha',
            role: 'primary',
            heartRate: 70,
            stressIndex: 30,
            gazeRegion: 'map_zone',
            isFixated: false,
            currentTasks: [],
            capacity: 70,
            isOnline: true,
        };

        const operatorB: OperatorState = {
            id: 'op_beta',
            name: 'Operator Beta',
            role: 'backup',
            heartRate: 65,
            stressIndex: 25,
            gazeRegion: 'telemetry_zone',
            isFixated: false,
            currentTasks: [],
            capacity: 75,
            isOnline: true,
        };

        addOperator(operatorA);
        addOperator(operatorB);

        // Create initial tasks
        createTask({
            type: 'drone_monitoring',
            priority: 'high',
            title: 'Monitor Drone Fleet',
            description: 'Keep watch on all active drones',
            minCapacity: 30,
        });

        createTask({
            type: 'alert_response',
            priority: 'critical',
            droneId: 'DRONE-05',
            title: 'Battery Critical',
            description: 'Drone 05 battery below 15%',
            minCapacity: 40,
        });

        createTask({
            type: 'system_check',
            priority: 'medium',
            title: 'System Health Check',
            description: 'Verify all systems operational',
            minCapacity: 20,
        });
    }, [addOperator, createTask]);

    // Auto-assign unassigned tasks
    useEffect(() => {
        const unassignedTasks = taskQueue.filter(t => !t.assignedTo && t.status === 'pending');

        unassignedTasks.forEach((task) => {
            const targetOperatorId = LocalLoadBalancer.assignTaskToLeastStressed(task, operators);
            if (targetOperatorId) {
                assignTask(task.id, targetOperatorId);
            }
        });
    }, [taskQueue, operators, assignTask]);

    // Auto-handoff logic
    useEffect(() => {
        if (!autoHandoffEnabled) return;

        const checkInterval = setInterval(() => {
            operators.forEach((operator) => {
                const handoff = LocalLoadBalancer.autoHandoff(operator, operators);
                if (handoff) {
                    handoffTask(handoff.taskId, operator.id, handoff.toOperatorId, handoff.reason);
                }
            });
        }, 1000); // Check every second

        return () => clearInterval(checkInterval);
    }, [operators, autoHandoffEnabled, handoffTask]);

    const operatorsList = Array.from(operators.values());

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#0f172a' }}>
            {/* Control Panel */}
            <div
                style={{
                    padding: '12px 20px',
                    background: 'linear-gradient(90deg, #1e293b, #334155)',
                    borderBottom: '2px solid #475569',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Users size={20} color="#10b981" />
                    <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#fff' }}>
                        MULTI-USER SIMULATION
                    </span>
                </div>

                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    {/* Hive Connection Toggle */}
                    <button
                        onClick={handleHiveToggle}
                        style={{
                            padding: '6px 12px',
                            background: hiveConnected ? 'rgba(16, 185, 129, 0.2)' : 'rgba(107, 114, 128, 0.2)',
                            border: `1px solid ${hiveConnected ? '#10b981' : '#6b7280'}`,
                            borderRadius: '6px',
                            color: hiveConnected ? '#10b981' : '#6b7280',
                            fontSize: '11px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                        }}
                    >
                        {hiveConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
                        {hiveConnected ? 'HIVE CONNECTED' : 'CONNECT TO HIVE'}
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                            type="checkbox"
                            checked={autoHandoffEnabled}
                            onChange={(e) => setAutoHandoffEnabled(e.target.checked)}
                            id="auto-handoff"
                        />
                        <label htmlFor="auto-handoff" style={{ fontSize: '12px', color: '#9ca3af', cursor: 'pointer' }}>
                            Auto Handoff
                        </label>
                    </div>

                    <div style={{ fontSize: '11px', color: '#9ca3af' }}>
                        <ArrowRightLeft size={14} style={{ display: 'inline', marginRight: '4px' }} />
                        {handoffHistory.length} handoffs
                    </div>
                </div>
            </div>

            {/* Split View */}
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                {operatorsList[0] && (
                    <div style={{ flex: 1, borderRight: '1px solid #334155' }}>
                        <OperatorPanel
                            operator={operatorsList[0]}
                            onTaskComplete={completeTask}
                            onSimulateStress={(level) => simulateStress(operatorsList[0].id, level)}
                        />
                    </div>
                )}

                {operatorsList[1] && (
                    <div style={{ flex: 1 }}>
                        <OperatorPanel
                            operator={operatorsList[1]}
                            onTaskComplete={completeTask}
                            onSimulateStress={(level) => simulateStress(operatorsList[1].id, level)}
                        />
                    </div>
                )}
            </div>

            {/* Handoff History Panel */}
            {handoffHistory.length > 0 && (
                <motion.div
                    style={{
                        maxHeight: '150px',
                        overflowY: 'auto',
                        background: 'rgba(0, 0, 0, 0.4)',
                        borderTop: '1px solid #475569',
                        padding: '8px 12px',
                    }}
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                >
                    <div style={{ fontSize: '10px', color: '#6b7280', marginBottom: '6px', fontWeight: 'bold' }}>
                        HANDOFF HISTORY
                    </div>
                    {handoffHistory.slice(-5).reverse().map((event) => (
                        <div
                            key={event.id}
                            style={{
                                fontSize: '10px',
                                color: '#9ca3af',
                                padding: '4px 0',
                                borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                            }}
                        >
                            <Clock size={10} style={{ display: 'inline', marginRight: '4px' }} />
                            {new Date(event.timestamp).toLocaleTimeString()} - Task {event.taskId.slice(0, 8)} handed from{' '}
                            <span style={{ color: '#ef4444' }}>{event.fromOperator}</span> ({event.fromStress}% stress) to{' '}
                            <span style={{ color: '#10b981' }}>{event.toOperator}</span> ({event.toStress}% stress) - Reason:{' '}
                            {event.reason}
                        </div>
                    ))}
                </motion.div>
            )}
        </div>
    );
}
