import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import type {
    ServerToClientEvents,
    ClientToServerEvents,
    Task,
    OperatorState,
} from './types';
import { stateAggregator } from './services/StateAggregator';
import { LoadBalancer } from './services/LoadBalancer';
import { HandoffManager } from './services/HandoffManager';
import { forensicLogger } from './services/ForensicLogger';
import forensicsRouter from './routes/forensics';

const app = express();
const httpServer = createServer(app);

// Configure Socket.io with TypeScript types
const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: {
        origin: 'http://localhost:5173', // Vite dev server
        methods: ['GET', 'POST'],
    },
});

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/forensics', forensicsRouter);

// Initialize Handoff Manager
const handoffManager = new HandoffManager(io, stateAggregator);
handoffManager.startMonitoring();

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        operators: stateAggregator.getOperatorCount(),
        uptime: process.uptime(),
        forensics: forensicLogger.getStats(),
    });
});

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log(`[Server] Client connected: ${socket.id}`);

    // Operator registration
    socket.on('operator_connect', ({ operator }) => {
        const operatorWithSocket: OperatorState = {
            ...operator,
            socketId: socket.id,
            isOnline: true,
        };

        stateAggregator.updateOperatorState(operator.id, operatorWithSocket);
        socket.emit('connection_confirmed', { operatorId: operator.id });

        // Log event
        forensicLogger.logEvent({
            timestamp: Date.now(),
            eventType: 'operator_connect',
            operatorId: operator.id,
            metadata: { socketId: socket.id, role: operator.role },
        });

        // Broadcast updated operator states to all clients
        io.emit('operator_state_update', {
            operators: stateAggregator.getAllOperatorsAsObject(),
        });

        console.log(`[Server] Operator registered: ${operator.id} (${operator.name})`);
    });

    // Operator state updates (biometric data)
    socket.on('operator_state', ({ state }) => {
        // Find operator by socket ID
        const operators = stateAggregator.getAllOperators();
        let operatorId: string | null = null;

        operators.forEach((op, id) => {
            if (op.socketId === socket.id) {
                operatorId = id;
            }
        });

        if (operatorId) {
            stateAggregator.updateOperatorState(operatorId, state);

            // Log biometric data
            const operator = stateAggregator.getOperatorState(operatorId);
            if (operator) {
                forensicLogger.logBiometric({
                    timestamp: Date.now(),
                    operatorId,
                    heartRate: operator.heartRate,
                    stressIndex: operator.stressIndex,
                    gazeX: 0, // TODO: Get from state
                    gazeY: 0,
                    isFixated: operator.isFixated,
                    activeTasks: operator.currentTasks.map(t => t.id),
                });
            }

            // Broadcast to all clients
            io.emit('operator_state_update', {
                operators: stateAggregator.getAllOperatorsAsObject(),
            });
        }
    });

    // Task creation
    socket.on('task_created', ({ task }) => {
        const newTask: Task = {
            ...task,
            id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            createdAt: Date.now(),
            status: 'pending',
        };

        // Assign to least-stressed operator
        const operators = stateAggregator.getAllOperators();
        const targetOperatorId = LoadBalancer.assignTaskToLeastStressed(newTask, operators);

        if (targetOperatorId) {
            newTask.assignedTo = targetOperatorId;
            newTask.status = 'active';

            const targetOperator = stateAggregator.getOperatorState(targetOperatorId);
            if (targetOperator) {
                targetOperator.currentTasks.push(newTask);
                stateAggregator.updateOperatorState(targetOperatorId, targetOperator);

                // Register task with handoff manager
                handoffManager.addTask(newTask);

                // Notify assigned operator
                io.to(targetOperator.socketId!).emit('task_assigned', {
                    taskId: newTask.id,
                    task: newTask,
                });

                console.log(`[Server] Task ${newTask.id} assigned to ${targetOperatorId}`);
            }
        }
    });

    // Task completion
    socket.on('task_completed', ({ taskId }) => {
        const operators = stateAggregator.getAllOperators();

        operators.forEach((operator, id) => {
            const taskIndex = operator.currentTasks.findIndex((t) => t.id === taskId);
            if (taskIndex !== -1) {
                operator.currentTasks.splice(taskIndex, 1);
                stateAggregator.updateOperatorState(id, operator);
                handoffManager.removeTask(taskId);

                console.log(`[Server] Task ${taskId} completed by ${id}`);
            }
        });
    });

    // Manual handoff request
    socket.on('manual_handoff', ({ taskId, toOperatorId }) => {
        handoffManager.executeHandoff(
            socket.id, // Assuming socket.id maps to operator
            toOperatorId,
            taskId,
            'manual_request'
        );
    });

    // Disconnection
    socket.on('disconnect', () => {
        console.log(`[Server] Client disconnected: ${socket.id}`);

        // Find and mark operator offline
        const operators = stateAggregator.getAllOperators();
        operators.forEach((op, id) => {
            if (op.socketId === socket.id) {
                stateAggregator.updateOperatorState(id, { isOnline: false });

                // Broadcast update
                io.emit('operator_state_update', {
                    operators: stateAggregator.getAllOperatorsAsObject(),
                });
            }
        });
    });
});

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
    console.log(`\n🚀 Hive Server running on http://localhost:${PORT}`);
    console.log(`   WebSocket endpoint: ws://localhost:${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/health\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received. Shutting down gracefully...');
    handoffManager.stopMonitoring();
    httpServer.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});
