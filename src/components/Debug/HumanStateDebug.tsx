import { useHumanStore } from '../../store/useHumanStore';
import { useHeartRateStore } from '../../store/useHeartRateStore';
import { Eye, Activity } from 'lucide-react';

export function HumanStateDebug() {
    const gaze = useHumanStore((state) => state.gaze);
    const { heartRate } = useHeartRateStore();

    return (
        <div style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            background: 'rgba(0, 0, 0, 0.8)',
            padding: '10px',
            borderRadius: '8px',
            border: '1px solid #333',
            color: '#fff',
            fontFamily: 'monospace',
            fontSize: '12px',
            zIndex: 9000,
            pointerEvents: 'none'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <Eye size={14} color="#10b981" />
                <span>GAZE: {Math.round(gaze.x)}, {Math.round(gaze.y)}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <Activity size={14} color="#f43f5e" />
                <span>HR: {heartRate} BPM</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>VEL: {gaze.velocity.toFixed(2)} px/ms</span>
            </div>
            {gaze.isFixated && (
                <div style={{ color: '#eab308', marginTop: '4px', fontWeight: 'bold' }}>
                    ⚠️ FIXATION DETECTED
                </div>
            )}

            {/* Gaze Dot Visualizer */}
            <div style={{
                position: 'fixed',
                left: gaze.x,
                top: gaze.y,
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: 'rgba(239, 68, 68, 0.5)',
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
                zIndex: 9999
            }} />
        </div>
    );
}
