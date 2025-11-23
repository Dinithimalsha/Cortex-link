import { useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { motion } from 'framer-motion';
import { Activity, Heart, Zap, Brain, AlertTriangle, Users } from 'lucide-react';
import { useHeartRateStore } from './store/useHeartRateStore';
import { useFleetStore } from './store/useFleetStore';
import { useHumanStore } from './store/useHumanStore';
import { useUIStore } from './store/useUIStore';
import { useMultiUserStore } from './store/useMultiUserStore';
import { bluetoothManager } from './services/BluetoothManager';
import { eyeTrackerManager } from './services/EyeTrackerManager';
import { audioEngine } from './services/AudioEngine';
import { AdaptiveLogic } from './services/AdaptiveLogic';
import { DroneMap } from './components/MissionControl/DroneMap';
import { TelemetryGrid } from './components/MissionControl/TelemetryGrid';
import { CalibrationOverlay } from './components/CalibrationOverlay';
import { HumanStateDebug } from './components/Debug/HumanStateDebug';
import { AudioControls } from './components/AudioControls';
import { SplitScreen } from './components/MultiUser/SplitScreen';
import './App.css';

function App() {
  const { isConnected, isConnecting, heartRate, stressIndex, deviceId, error } = useHeartRateStore();
  const { initWorker, terminateWorker, drones } = useFleetStore();
  const gaze = useHumanStore((state) => state.gaze);
  const mode = useUIStore((state) => state.mode);
  const setUIMode = useUIStore((state) => state.setMode);
  const { simulationMode, setSimulationMode } = useMultiUserStore();

  useEffect(() => {
    initWorker();
    eyeTrackerManager.init(); // Initialize Eye Tracker
    audioEngine.init(); // Initialize Audio Engine
    return () => {
      terminateWorker();
      eyeTrackerManager.stop();
      audioEngine.dispose();
    };
  }, [initWorker, terminateWorker]);

  // Adaptive Logic: Update UI mode based on operator state and fleet complexity
  useEffect(() => {
    const droneErrorCount = drones.filter(d => d.status === 'ERROR').length;
    const mode = AdaptiveLogic.determineUIMode({
      stressIndex,
      isFixated: gaze.isFixated,
      droneErrorCount,
    });
    setUIMode(mode);
  }, [stressIndex, gaze.isFixated, drones, setUIMode]);

  // Audio Sonification: Update based on fleet health and UI mode
  useEffect(() => {
    const activeDrones = drones.filter(d => d.status === 'FLYING' || d.status === 'RETURNING').length;
    const fleetHealth = (activeDrones / Math.max(drones.length, 1)) * 100;
    audioEngine.updateSonification(fleetHealth, mode);
  }, [drones, mode]);

  const handleConnect = async () => {
    await bluetoothManager.connect();
  };

  const handleDisconnect = () => {
    bluetoothManager.disconnect();
  };

  const handleSimulate = () => {
    bluetoothManager.startSimulation();
  };

  // If multi-user mode, show split screen
  if (simulationMode === 'multi') {
    return <SplitScreen />;
  }

  return (
    <>
      <CalibrationOverlay />
      <HumanStateDebug />

      {/* 3D Background / Map View */}
      <div className="scene-container">
        <Canvas camera={{ position: [0, 20, 20], fov: 60 }}>
          <color attach="background" args={['#0f172a']} />
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} />
          <DroneMap />
          <OrbitControls enableZoom={true} maxPolarAngle={Math.PI / 2} />
        </Canvas>
      </div>

      {/* Main UI Overlay */}
      <motion.div className="ui-layer">
        <header className="app-header">
          <div className="logo">
            <Brain className="icon-brain" />
            <span>CORTEX-LINK</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Multi-User Toggle */}
            <button
              onClick={() => setSimulationMode(simulationMode === 'single' ? 'multi' : 'single')}
              style={{
                padding: '6px 12px',
                background: 'rgba(59, 130, 246, 0.2)',
                border: '1px solid #3b82f6',
                borderRadius: '6px',
                color: '#3b82f6',
                fontSize: '11px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Users size={14} />
              MULTI-USER MODE
            </button>

            <AudioControls />
            <div className="connection-status">
              {isConnected ? (
                <span className="status-connected">
                  <div className="status-dot"></div>
                  LINKED: {deviceId}
                </span>
              ) : (
                <span className="status-disconnected">OFFLINE</span>
              )}
            </div>
          </div>
        </header>

        <main className="dashboard-grid" style={{ gridTemplateColumns: '300px 1fr' }}>
          {/* Left Panel: Bio-Link (Operator Status) */}
          <div className="metric-card" style={{ height: 'fit-content' }}>
            <div className="metric-header">
              <Activity size={20} />
              <h3>OPERATOR STATUS</h3>
            </div>

            {!isConnected ? (
              <div className="connect-container">
                <p>Connect Bio-Link to enable adaptive interface.</p>
                <div className="button-group">
                  <button
                    className="btn-primary"
                    onClick={handleConnect}
                    disabled={isConnecting}
                  >
                    {isConnecting ? 'SEARCHING...' : 'CONNECT SENSOR'}
                  </button>
                  <button
                    className="btn-secondary"
                    onClick={handleSimulate}
                    disabled={isConnecting}
                  >
                    SIMULATE
                  </button>
                </div>
                {error && <div className="error-message"><AlertTriangle size={16} /> {error}</div>}
              </div>
            ) : (
              <div className="metrics-container">
                <div className="metric-row">
                  <span className="label">HEART RATE</span>
                  <div className="value-group">
                    <Heart className="icon-pulse" color="#f43f5e" />
                    <span className="value">{heartRate} <small>BPM</small></span>
                  </div>
                </div>

                <div className="metric-row">
                  <span className="label">STRESS INDEX</span>
                  <div className="value-group">
                    <Zap className="icon-stress" color={stressIndex > 50 ? "#ef4444" : "#3b82f6"} />
                    <span className="value">{Math.round(stressIndex)} <small>%</small></span>
                  </div>
                </div>

                <button className="btn-secondary" onClick={handleDisconnect} style={{ marginTop: '1rem', width: '100%' }}>
                  DISCONNECT
                </button>
              </div>
            )}
          </div>

          {/* Right Panel: Mission Control (The Flood) */}
          <div style={{ height: '80vh' }}>
            <TelemetryGrid />
          </div>
        </main>
      </motion.div>
    </>
  );
}

export default App;
