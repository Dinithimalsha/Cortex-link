import { motion } from 'framer-motion';

interface LoadingSkeletonProps {
    width?: string;
    height?: string;
    borderRadius?: string;
    count?: number;
}

export function LoadingSkeleton({
    width = '100%',
    height = '20px',
    borderRadius = '4px',
    count = 1,
}: LoadingSkeletonProps) {
    return (
        <>
            {Array.from({ length: count }).map((_, index) => (
                <div
                    key={index}
                    style={{
                        width,
                        height,
                        borderRadius,
                        background: 'linear-gradient(90deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.05) 100%)',
                        backgroundSize: '200% 100%',
                        animation: 'shimmer 1.5s infinite',
                        marginBottom: count > 1 && index < count - 1 ? '8px' : '0',
                    }}
                />
            ))}
            <style>{`
        @keyframes shimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }
      `}</style>
        </>
    );
}

export function SkeletonCard() {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
                padding: '16px',
                background: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
        >
            <LoadingSkeleton width="60%" height="24px" borderRadius="6px" />
            <div style={{ marginTop: '12px' }}>
                <LoadingSkeleton width="100%" height="16px" count={3} />
            </div>
        </motion.div>
    );
}
