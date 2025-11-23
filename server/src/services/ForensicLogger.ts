/**
 * ForensicLogger: Immutable time-series logging for post-incident analysis
 * Captures every operator biometric state and system event for legal/insurance compliance
 */

export interface BiometricLog {
    timestamp: number;
    operatorId: string;
    heartRate: number;
    stressIndex: number;
    gazeX: number;
    gazeY: number;
    isFixated: boolean;
    activeTasks: string[];
}

export interface SystemEvent {
    timestamp: number;
    eventType: 'task_created' | 'task_assigned' | 'task_completed' | 'handoff' | 'drone_error' | 'operator_connect' | 'operator_disconnect';
    operatorId?: string;
    taskId?: string;
    metadata: Record<string, any>;
}

export interface ForensicReport {
    sessionId: string;
    startTime: number;
    endTime: number;
    biometricLogs: BiometricLog[];
    systemEvents: SystemEvent[];
    summary: {
        totalHandoffs: number;
        averageStress: number;
        peakStress: number;
        criticalEvents: number;
    };
}

export class ForensicLogger {
    private biometricLogs: BiometricLog[] = [];
    private systemEvents: SystemEvent[] = [];
    private sessionId: string;
    private sessionStart: number;

    constructor() {
        this.sessionId = `session-${Date.now()}`;
        this.sessionStart = Date.now();
        console.log(`[ForensicLogger] Session started: ${this.sessionId}`);
    }

    /**
     * Log operator biometric state
     */
    logBiometric(log: BiometricLog): void {
        this.biometricLogs.push({ ...log, timestamp: log.timestamp || Date.now() });
    }

    /**
     * Log system event
     */
    logEvent(event: SystemEvent): void {
        this.systemEvents.push({ ...event, timestamp: event.timestamp || Date.now() });
        console.log(`[ForensicLogger] Event: ${event.eventType}`, event);
    }

    /**
     * Query logs within time range
     */
    getTimeRange(startTime: number, endTime: number): {
        biometrics: BiometricLog[];
        events: SystemEvent[];
    } {
        return {
            biometrics: this.biometricLogs.filter(
                (log) => log.timestamp >= startTime && log.timestamp <= endTime
            ),
            events: this.systemEvents.filter(
                (event) => event.timestamp >= startTime && event.timestamp <= endTime
            ),
        };
    }

    /**
     * Get all logs for current session
     */
    getAllLogs(): { biometrics: BiometricLog[]; events: SystemEvent[] } {
        return {
            biometrics: [...this.biometricLogs],
            events: [...this.systemEvents],
        };
    }

    /**
     * Generate forensic report with summary statistics
     */
    exportToJSON(): ForensicReport {
        const handoffs = this.systemEvents.filter((e) => e.eventType === 'handoff');
        const stressValues = this.biometricLogs.map((log) => log.stressIndex);
        const criticalEvents = this.systemEvents.filter(
            (e) => e.eventType === 'drone_error' || e.eventType === 'handoff'
        );

        return {
            sessionId: this.sessionId,
            startTime: this.sessionStart,
            endTime: Date.now(),
            biometricLogs: this.biometricLogs,
            systemEvents: this.systemEvents,
            summary: {
                totalHandoffs: handoffs.length,
                averageStress:
                    stressValues.length > 0
                        ? stressValues.reduce((a, b) => a + b, 0) / stressValues.length
                        : 0,
                peakStress: stressValues.length > 0 ? Math.max(...stressValues) : 0,
                criticalEvents: criticalEvents.length,
            },
        };
    }

    /**
     * Clear all logs (for testing)
     */
    clear(): void {
        this.biometricLogs = [];
        this.systemEvents = [];
        this.sessionId = `session-${Date.now()}`;
        this.sessionStart = Date.now();
    }

    /**
     * Get log count
     */
    getStats(): { biometricCount: number; eventCount: number } {
        return {
            biometricCount: this.biometricLogs.length,
            eventCount: this.systemEvents.length,
        };
    }
}

export const forensicLogger = new ForensicLogger();
