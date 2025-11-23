import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';
import { useHeartRateStore } from './store/useHeartRateStore';
import { bluetoothManager } from './services/BluetoothManager';

// Mock child components that use WebGL or ResizeObserver
vi.mock('./components/MissionControl/DroneMap', () => ({
    DroneMap: () => <div data-testid="drone-map-mock">DroneMap</div>
}));

vi.mock('./components/MissionControl/TelemetryGrid', () => ({
    TelemetryGrid: () => <div data-testid="telemetry-grid-mock">TelemetryGrid</div>
}));

// Mock Calibration and Debug views
vi.mock('./components/CalibrationOverlay', () => ({
    CalibrationOverlay: () => <div data-testid="calibration-mock">Calibration</div>
}));

vi.mock('./components/Debug/HumanStateDebug', () => ({
    HumanStateDebug: () => <div data-testid="debug-mock">Debug</div>
}));

vi.mock('./components/AudioControls', () => ({
    AudioControls: () => <div data-testid="audio-controls-mock">AudioControls</div>
}));

// Mock Three.js
vi.mock('@react-three/fiber', () => ({
    Canvas: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    useFrame: vi.fn(),
}));

vi.mock('@react-three/drei', () => ({
    OrbitControls: () => null,
    Stars: () => null,
    Html: ({ children }: { children: React.ReactNode }) => <div>{children}</div>
}));

// Mock useFleetStore
const { mockInitWorker, mockTerminateWorker } = vi.hoisted(() => ({
    mockInitWorker: vi.fn(),
    mockTerminateWorker: vi.fn(),
}));

vi.mock('./store/useFleetStore', () => ({
    useFleetStore: () => ({
        initWorker: mockInitWorker,
        terminateWorker: mockTerminateWorker,
        drones: [],
        worker: null
    })
}));

// Mock EyeTrackerManager
const { mockEyeInit, mockEyeStop } = vi.hoisted(() => ({
    mockEyeInit: vi.fn(),
    mockEyeStop: vi.fn(),
}));

vi.mock('./services/EyeTrackerManager', () => ({
    eyeTrackerManager: {
        init: mockEyeInit,
        stop: mockEyeStop,
        pause: vi.fn(),
        resume: vi.fn(),
    }
}));

// Mock AudioEngine
const { mockAudioInit, mockAudioDispose } = vi.hoisted(() => ({
    mockAudioInit: vi.fn(),
    mockAudioDispose: vi.fn(),
}));

vi.mock('./services/AudioEngine', () => ({
    audioEngine: {
        init: mockAudioInit,
        dispose: mockAudioDispose,
        updateSonification: vi.fn(),
        toggleMute: vi.fn(),
        getMuted: vi.fn().mockReturnValue(false),
    }
}));

// Mock BluetoothManager
vi.mock('./services/BluetoothManager', () => ({
    bluetoothManager: {
        connect: vi.fn(),
        disconnect: vi.fn(),
        startSimulation: vi.fn(),
    }
}));

describe('App Component', () => {
    beforeEach(() => {
        useHeartRateStore.setState({
            isConnected: false,
            isConnecting: false,
            heartRate: 0,
            deviceId: null,
            error: null
        });
        vi.clearAllMocks();
    });

    it('renders the connect button when disconnected', () => {
        render(<App />);
        expect(screen.getByText('CONNECT SENSOR')).toBeInTheDocument();
    });

    it('renders the simulator button', () => {
        render(<App />);
        expect(screen.getByText('SIMULATE')).toBeInTheDocument();
    });

    it('shows connecting state', () => {
        useHeartRateStore.setState({ isConnecting: true });
        render(<App />);
        expect(screen.getByText('SEARCHING...')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /SEARCHING.../i })).toBeDisabled();
    });

    it('shows dashboard when connected', () => {
        useHeartRateStore.setState({ isConnected: true, heartRate: 75, deviceId: 'Test Device' });
        render(<App />);
        expect(screen.getByText('LINKED: Test Device')).toBeInTheDocument();
        expect(screen.getByText('75')).toBeInTheDocument();
        expect(screen.getByText('DISCONNECT')).toBeInTheDocument();
        expect(screen.getByTestId('telemetry-grid-mock')).toBeInTheDocument();
    });

    it('starts simulation when simulator button is clicked', async () => {
        render(<App />);
        const simButton = screen.getByText('SIMULATE');
        fireEvent.click(simButton);
        // Wait for async handlers
        await new Promise(resolve => setTimeout(resolve, 0));
        expect(bluetoothManager.startSimulation).toHaveBeenCalled();
    });

    it('initializes eye tracker and audio on mount', () => {
        render(<App />);
        expect(mockEyeInit).toHaveBeenCalled();
        expect(mockAudioInit).toHaveBeenCalled();
    });
});
