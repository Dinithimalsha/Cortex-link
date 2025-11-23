import { Router } from 'express';
import { forensicLogger } from '../services/ForensicLogger';
import { EventCorrelator } from '../services/EventCorrelator';

const router = Router();

/**
 * GET /api/forensics/logs
 * Retrieve all logs or logs within a time range
 */
router.get('/logs', (req, res) => {
    const { start, end } = req.query;

    if (start && end) {
        const startTime = parseInt(start as string);
        const endTime = parseInt(end as string);
        const logs = forensicLogger.getTimeRange(startTime, endTime);
        res.json(logs);
    } else {
        const logs = forensicLogger.getAllLogs();
        res.json(logs);
    }
});

/**
 * GET /api/forensics/export
 * Export full forensic report as JSON
 */
router.get('/export', (req, res) => {
    const report = forensicLogger.exportToJSON();
    res.json(report);
});

/**
 * GET /api/forensics/stats
 * Get session statistics
 */
router.get('/stats', (req, res) => {
    const stats = forensicLogger.getStats();
    res.json(stats);
});

/**
 * GET /api/forensics/timeline
 * Get correlated timeline of events and biometrics
 */
router.get('/timeline', (req, res) => {
    const logs = forensicLogger.getAllLogs();
    const timeline = EventCorrelator.generateTimeline(logs.events, logs.biometrics);
    res.json(timeline);
});

/**
 * GET /api/forensics/report
 * Get human-readable incident report
 */
router.get('/report', (req, res) => {
    const logs = forensicLogger.getAllLogs();
    const timeline = EventCorrelator.generateTimeline(logs.events, logs.biometrics);
    const report = EventCorrelator.generateReport(timeline);
    res.type('text/plain').send(report);
});

export default router;
