import { io, Socket } from 'socket.io-client';
import type { ServerToClientEvents, ClientToServerEvents } from '../../server/src/types';

/**
 * HiveClient: Socket.io client for connecting to the distributed backend
 */
class HiveClient {
    private socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;
    private connected = false;

    /**
     * Connect to the Hive server
     */
    connect(serverUrl: string = 'http://localhost:3001'): Socket<ServerToClientEvents, ClientToServerEvents> {
        if (this.socket) {
            console.warn('[HiveClient] Already connected');
            return this.socket;
        }

        this.socket = io(serverUrl, {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
        });

        this.socket.on('connect', () => {
            console.log('[HiveClient] Connected to Hive:', this.socket?.id);
            this.connected = true;
        });

        this.socket.on('disconnect', (reason) => {
            console.log('[HiveClient] Disconnected:', reason);
            this.connected = false;
        });

        this.socket.on('connect_error', (error) => {
            console.error('[HiveClient] Connection error:', error.message);
        });

        return this.socket;
    }

    /**
     * Disconnect from Hive
     */
    disconnect(): void {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            this.connected = false;
            console.log('[HiveClient] Disconnected from Hive');
        }
    }

    /**
     * Get current socket instance
     */
    getSocket(): Socket<ServerToClientEvents, ClientToServerEvents> | null {
        return this.socket;
    }

    /**
     * Check if connected
     */
    isConnected(): boolean {
        return this.connected && this.socket?.connected === true;
    }
}

export const hiveClient = new HiveClient();
