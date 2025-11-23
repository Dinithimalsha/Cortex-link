import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import { useState, useEffect } from 'react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
    id: string;
    type: ToastType;
    message: string;
    duration?: number;
}

interface ToastProps {
    toast: Toast;
    onDismiss: (id: string) => void;
}

function ToastItem({ toast, onDismiss }: ToastProps) {
    const [progress, setProgress] = useState(100);
    const duration = toast.duration || 4000;

    useEffect(() => {
        const interval = setInterval(() => {
            setProgress((prev) => Math.max(0, prev - 100 / (duration / 50)));
        }, 50);

        const timeout = setTimeout(() => {
            onDismiss(toast.id);
        }, duration);

        return () => {
            clearInterval(interval);
            clearTimeout(timeout);
        };
    }, [toast.id, duration, onDismiss]);

    const getIcon = () => {
        switch (toast.type) {
            case 'success':
                return <CheckCircle size={20} color="#10b981" />;
            case 'error':
                return <AlertCircle size={20} color="#ef4444" />;
            case 'warning':
                return <AlertCircle size={20} color="#f59e0b" />;
            case 'info':
                return <Info size={20} color="#3b82f6" />;
        }
    };

    const getColors = () => {
        switch (toast.type) {
            case 'success':
                return { bg: 'rgba(16, 185, 129, 0.1)', border: '#10b981', progress: '#10b981' };
            case 'error':
                return { bg: 'rgba(239, 68, 68, 0.1)', border: '#ef4444', progress: '#ef4444' };
            case 'warning':
                return { bg: 'rgba(245, 158, 11, 0.1)', border: '#f59e0b', progress: '#f59e0b' };
            case 'info':
                return { bg: 'rgba(59, 130, 246, 0.1)', border: '#3b82f6', progress: '#3b82f6' };
        }
    };

    const colors = getColors();

    return (
        <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.3 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 300, scale: 0.5 }}
            transition={{ type: 'spring', stiffness: 500, damping: 40 }}
            style={{
                background: colors.bg,
                border: `1px solid ${colors.border}`,
                borderRadius: '8px',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                minWidth: '300px',
                maxWidth: '400px',
                position: 'relative',
                overflow: 'hidden',
                backdropFilter: 'blur(10px)',
            }}
        >
            {getIcon()}
            <div style={{ flex: 1, fontSize: '14px', color: '#fff' }}>{toast.message}</div>
            <button
                onClick={() => onDismiss(toast.id)}
                style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                }}
            >
                <X size={16} color="#9ca3af" />
            </button>

            {/* Progress bar */}
            <div
                style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    height: '3px',
                    width: `${progress}%`,
                    background: colors.progress,
                    transition: 'width 50ms linear',
                }}
            />
        </motion.div>
    );
}

interface ToastContainerProps {
    toasts: Toast[];
    onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
    return (
        <div
            style={{
                position: 'fixed',
                top: '20px',
                right: '20px',
                zIndex: 10000,
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
            }}
        >
            <AnimatePresence>
                {toasts.map((toast) => (
                    <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
                ))}
            </AnimatePresence>
        </div>
    );
}

// Hook for managing toasts
export function useToast() {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const showToast = (type: ToastType, message: string, duration?: number) => {
        const id = `toast-${Date.now()}-${Math.random()}`;
        setToasts((prev) => [...prev, { id, type, message, duration }]);
    };

    const dismissToast = (id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    return {
        toasts,
        showToast,
        dismissToast,
        success: (msg: string) => showToast('success', msg),
        error: (msg: string) => showToast('error', msg),
        warning: (msg: string) => showToast('warning', msg),
        info: (msg: string) => showToast('info', msg),
    };
}
