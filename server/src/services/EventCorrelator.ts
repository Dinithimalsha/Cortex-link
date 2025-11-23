import type { BiometricLog, SystemEvent } from './ForensicLogger';

/**
 * CorrelatedEvent: System event with associated operator biometric state
 */
export interface CorrelatedEvent {
    event: SystemEvent;
    operatorState: BiometricLog | null;
    timeDelta: number; // ms difference between event and nearest biometric log
}

/**
 * EventCorrelator: Links system events with operator biometric state
 * for forensic analysis and incident replay
 */
export class EventCorrelator {
    /**
     * Correlate events with biometric data within a time window
     * @param events System events to correlate
     * @param biometrics Biometric logs
     * @param windowMs Time window for correlation (default: ±500ms)
     */
    static correlate(
        events: SystemEvent[],
        biometrics: BiometricLog[],
        windowMs: number = 500
    ): CorrelatedEvent[] {
        return events.map((event) => {
            const operatorState = this.findNearestBiometric(event, biometrics, windowMs);
            const timeDelta = operatorState
                ? Math.abs(event.timestamp - operatorState.timestamp)
                : -1;

            return {
                event,
                operatorState,
                timeDelta,
            };
        });
    }

    /**
     * Find the nearest biometric log to an event within the time window
     */
    private static findNearestBiometric(
        event: SystemEvent,
        biometrics: BiometricLog[],
        windowMs: number
    ): BiometricLog | null {
        if (!event.operatorId) return null;

        // Filter logs for the same operator within time window
        const candidateLogs = biometrics.filter(
            (log) =>
                log.operatorId === event.operatorId &&
                Math.abs(log.timestamp - event.timestamp) <= windowMs
        );

        if (candidateLogs.length === 0) return null;

        // Return the closest one
        return candidateLogs.reduce((closest, current) => {
            const closestDelta = Math.abs(closest.timestamp - event.timestamp);
            const currentDelta = Math.abs(current.timestamp - event.timestamp);
            return currentDelta < closestDelta ? current : closest;
        });
    }

    /**
     * Generate a timeline of correlated events sorted by timestamp
     */
    static generateTimeline(
        events: SystemEvent[],
        biometrics: BiometricLog[],
        windowMs: number = 500
    ): CorrelatedEvent[] {
        const correlated = this.correlate(events, biometrics, windowMs);
        return correlated.sort((a, b) => a.event.timestamp - b.event.timestamp);
    }

    /**
     * Find critical moments (high-stress events)
     */
    static findCriticalMoments(
        correlatedEvents: CorrelatedEvent[],
        stressThreshold: number = 80
    ): CorrelatedEvent[] {
        return correlatedEvents.filter((ce) => {
            if (!ce.operatorState) return false;
            return ce.operatorState.stressIndex >= stressThreshold;
        });
    }

    /**
     * Generate human-readable incident report
     */
    static generateReport(correlatedEvents: CorrelatedEvent[]): string {
        const critical = this.findCriticalMoments(correlatedEvents);

        let report = '=== INCIDENT REPORT ===\n\n';
        report += `Total Events: ${correlatedEvents.length}\n`;
        report += `Critical Moments: ${critical.length}\n\n`;
        report += '=== TIMELINE ===\n\n';

        correlatedEvents.forEach((ce) => {
            const time = new Date(ce.event.timestamp).toLocaleTimeString();
            const operator = ce.event.operatorId || 'N/A';
            const event = ce.event.eventType;

            report += `[${time}] ${event.toUpperCase()} - Operator: ${operator}\n`;

            if (ce.operatorState) {
                report += `  └─ HR: ${ce.operatorState.heartRate} BPM, Stress: ${Math.round(ce.operatorState.stressIndex)}%, Fixated: ${ce.operatorState.isFixated}\n`;
            }

            report += '\n';
        });

        return report;
    }
}
