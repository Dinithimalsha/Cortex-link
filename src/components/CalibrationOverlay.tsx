import { useState } from 'react';
import { motion } from 'framer-motion';
import { useHumanStore } from '../store/useHumanStore';
import './CalibrationOverlay.css';

const CALIBRATION_POINTS = [
    { x: '10%', y: '10%' }, { x: '50%', y: '10%' }, { x: '90%', y: '10%' },
    { x: '10%', y: '50%' }, { x: '50%', y: '50%' }, { x: '90%', y: '50%' },
    { x: '10%', y: '90%' }, { x: '50%', y: '90%' }, { x: '90%', y: '90%' },
];

export function CalibrationOverlay() {
    const [clicks, setClicks] = useState<number[]>(new Array(9).fill(0));
    const setCalibrated = useHumanStore((state) => state.setCalibrated);
    const isCalibrated = useHumanStore((state) => state.isCalibrated);

    const handlePointClick = (index: number) => {
        const newClicks = [...clicks];
        newClicks[index] += 1;
        setClicks(newClicks);

        // Check if all points clicked at least 5 times (standard calibration)
        // For this demo, let's say 3 clicks per point is enough
        if (newClicks.every(c => c >= 3)) {
            setCalibrated(true);
        }
    };

    if (isCalibrated) return null;

    return (
        <div className="calibration-overlay">
            <div className="calibration-instruction">
                <h2>EYE TRACKING CALIBRATION</h2>
                <p>Click each red dot 3 times while looking at it.</p>
            </div>
            {CALIBRATION_POINTS.map((pos, i) => (
                <motion.div
                    key={i}
                    className="calibration-point"
                    style={{ left: pos.x, top: pos.y }}
                    onClick={() => handlePointClick(i)}
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                    animate={{
                        backgroundColor: clicks[i] >= 3 ? '#10b981' : '#ef4444',
                        opacity: clicks[i] >= 3 ? 0.5 : 1
                    }}
                />
            ))}
        </div>
    );
}
