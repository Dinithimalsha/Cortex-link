/* eslint-disable no-restricted-globals */

// Types
export interface Drone {
    id: string;
    position: { x: number; y: number; z: number };
    velocity: { x: number; y: number; z: number };
    battery: number;
    status: 'IDLE' | 'FLYING' | 'RETURNING' | 'ERROR';
    logs: string[];
}

// Configuration
const DRONE_COUNT = 20;
const UPDATE_RATE_MS = 100;
const MAP_BOUNDS = 50;

// State
let drones: Drone[] = [];

// Initialization
function initSimulation() {
    drones = Array.from({ length: DRONE_COUNT }, (_, i) => ({
        id: `DRONE-${(i + 1).toString().padStart(3, '0')}`,
        position: {
            x: (Math.random() - 0.5) * MAP_BOUNDS,
            y: Math.random() * 10 + 5, // Altitude
            z: (Math.random() - 0.5) * MAP_BOUNDS,
        },
        velocity: {
            x: (Math.random() - 0.5) * 0.5,
            y: 0,
            z: (Math.random() - 0.5) * 0.5,
        },
        battery: 100,
        status: 'FLYING',
        logs: [],
    }));
}

// Physics & Logic Loop
function updateSimulation() {
    drones = drones.map((drone) => {
        // 1. Update Position
        let { x, y, z } = drone.position;
        x += drone.velocity.x;
        z += drone.velocity.z;

        // Boundary Check (Bounce)
        let vx = drone.velocity.x;
        let vz = drone.velocity.z;

        if (Math.abs(x) > MAP_BOUNDS / 2) vx *= -1;
        if (Math.abs(z) > MAP_BOUNDS / 2) vz *= -1;

        // 2. Drain Battery
        // Flying drains battery. Errors drain faster.
        const drainRate = drone.status === 'ERROR' ? 0.2 : 0.05;
        let battery = Math.max(0, drone.battery - drainRate);

        // 3. Random Events (Chaos Engine - Basic)
        let status = drone.status;
        if (Math.random() < 0.005) {
            // 0.5% chance per tick to change state
            if (status === 'FLYING' && Math.random() < 0.2) {
                status = 'ERROR';
            } else if (status === 'ERROR' && Math.random() < 0.1) {
                status = 'FLYING'; // Auto-recovery
            }
        }

        // Low Battery Return
        if (battery < 20 && status !== 'ERROR') {
            status = 'RETURNING';
        }

        return {
            ...drone,
            position: { x, y, z },
            velocity: { x: vx, y: 0, z: vz },
            battery,
            status,
        };
    });

    // Send update to main thread
    self.postMessage({ type: 'UPDATE', payload: drones });
}

// Start
initSimulation();
setInterval(updateSimulation, UPDATE_RATE_MS);

// Listen for commands
self.onmessage = (e) => {
    if (e.data.type === 'RESET') {
        initSimulation();
    }
};
