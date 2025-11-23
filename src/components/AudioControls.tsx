import { useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { audioEngine } from '../services/AudioEngine';

export function AudioControls() {
    const [isMuted, setIsMuted] = useState(false);

    const handleToggleMute = () => {
        const newMuted = audioEngine.toggleMute();
        setIsMuted(newMuted);
    };

    return (
        <motion.div
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 12px',
                background: 'rgba(0, 0, 0, 0.3)',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
            whileHover={{ scale: 1.05 }}
        >
            <motion.button
                onClick={handleToggleMute}
                style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    color: isMuted ? '#ef4444' : '#10b981',
                    fontSize: '12px',
                    fontWeight: 'bold',
                }}
                whileTap={{ scale: 0.95 }}
            >
                {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                <span>{isMuted ? 'MUTED' : 'AUDIO'}</span>
            </motion.button>

            {/* Audio Visualizer (Simple Pulse) */}
            {!isMuted && (
                <motion.div
                    style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: 'radial-gradient(circle, #10b981, transparent)',
                    }}
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.5, 1, 0.5],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                />
            )}
        </motion.div>
    );
}
