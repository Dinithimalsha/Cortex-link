import { useFleetStore } from '../../store/useFleetStore';
import { useUIStore } from '../../store/useUIStore';
import { UIMode } from '../../services/AdaptiveLogic';
import { motion, AnimatePresence } from 'framer-motion';

export function TelemetryGrid() {
    const drones = useFleetStore((state) => state.drones);
    const mode = useUIStore((state) => state.mode);

    // Filter drones based on UI mode
    const filteredDrones = mode === UIMode.CRITICAL
        ? drones.filter(d => d.status === 'ERROR')
        : mode === UIMode.FOCUSED
            ? drones.filter(d => d.status === 'ERROR' || d.status === 'RETURNING')
            : drones;

    // Determine which columns to show
    const showAltitude = mode === UIMode.NORMAL;
    const showVelocity = mode === UIMode.NORMAL;
    const showBattery = mode !== UIMode.CRITICAL;

    return (
        <div className="telemetry-grid-container">
            <div className="telemetry-header">
                <h3>FLEET TELEMETRY</h3>
                <div className="status-summary">
                    <span>ACTIVE: {drones.filter(d => d.status === 'FLYING').length}</span>
                    <span className="text-warning">RETURNING: {drones.filter(d => d.status === 'RETURNING').length}</span>
                    <span className="text-error">ERROR: {drones.filter(d => d.status === 'ERROR').length}</span>
                </div>
            </div>

            {/* Mode Indicator */}
            <motion.div
                className="mode-indicator"
                initial={false}
                animate={{
                    backgroundColor: mode === UIMode.CRITICAL ? '#ef4444' : mode === UIMode.FOCUSED ? '#eab308' : '#3b82f6'
                }}
                style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    marginBottom: '8px',
                    textAlign: 'center'
                }}
            >
                UI MODE: {mode}
            </motion.div>

            <div className="telemetry-table-wrapper">
                <table className="telemetry-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>STATUS</th>
                            <AnimatePresence>
                                {showBattery && (
                                    <motion.th
                                        key="battery"
                                        initial={{ opacity: 0, width: 0 }}
                                        animate={{ opacity: 1, width: 'auto' }}
                                        exit={{ opacity: 0, width: 0 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        BATTERY
                                    </motion.th>
                                )}
                                {showAltitude && (
                                    <motion.th
                                        key="altitude"
                                        initial={{ opacity: 0, width: 0 }}
                                        animate={{ opacity: 1, width: 'auto' }}
                                        exit={{ opacity: 0, width: 0 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        ALTITUDE
                                    </motion.th>
                                )}
                                {showVelocity && (
                                    <motion.th
                                        key="velocity"
                                        initial={{ opacity: 0, width: 0 }}
                                        animate={{ opacity: 1, width: 'auto' }}
                                        exit={{ opacity: 0, width: 0 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        VELOCITY
                                    </motion.th>
                                )}
                            </AnimatePresence>
                        </tr>
                    </thead>
                    <tbody>
                        <AnimatePresence>
                            {filteredDrones.map((drone) => (
                                <motion.tr
                                    key={drone.id}
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.3 }}
                                    style={{
                                        backgroundColor: drone.status === 'ERROR' ? 'rgba(239, 68, 68, 0.2)' : 'transparent'
                                    }}
                                >
                                    <td className="font-mono">{drone.id}</td>
                                    <td>
                                        <span className={`status-badge ${drone.status.toLowerCase()}`}>
                                            {drone.status}
                                        </span>
                                    </td>
                                    <AnimatePresence>
                                        {showBattery && (
                                            <motion.td
                                                key="battery"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                transition={{ duration: 0.3 }}
                                            >
                                                <div className="battery-bar">
                                                    <div
                                                        className="battery-fill"
                                                        style={{
                                                            width: `${drone.battery}%`,
                                                            backgroundColor: drone.battery < 20 ? '#ef4444' : '#3b82f6'
                                                        }}
                                                    />
                                                </div>
                                            </motion.td>
                                        )}
                                        {showAltitude && (
                                            <motion.td
                                                key="altitude"
                                                className="font-mono"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                transition={{ duration: 0.3 }}
                                            >
                                                {drone.position.y.toFixed(1)}m
                                            </motion.td>
                                        )}
                                        {showVelocity && (
                                            <motion.td
                                                key="velocity"
                                                className="font-mono"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                transition={{ duration: 0.3 }}
                                            >
                                                {Math.sqrt(drone.velocity.x ** 2 + drone.velocity.z ** 2).toFixed(2)}m/s
                                            </motion.td>
                                        )}
                                    </AnimatePresence>
                                </motion.tr>
                            ))}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>
        </div>
    );
}
