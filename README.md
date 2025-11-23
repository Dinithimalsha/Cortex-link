# 🧠 Cortex-Link: Bio-Adaptive Command Interface

> A next-generation Human-in-the-Loop telemetry system that dynamically adapts its UI based on real-time operator cognitive load.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Tests](https://img.shields.io/badge/tests-37%20passing-brightgreen.svg)
![Build](https://img.shields.io/badge/build-passing-brightgreen.svg)

---

## 🎯 The Problem

In high-stakes environments (drone operations, industrial control, emergency response), operators face **The Alarm Flood**: hundreds of simultaneous alerts leading to **Analysis Paralysis**. Traditional UIs overwhelm the human operator at their most critical moment of need.

## 💡 The Solution

Cortex-Link creates an **Elastic Interface** that adapts to the operator's cognitive state in real-time:
- **Sensors**: Eye tracking (fixation detection) + Heart Rate Variability (stress index)
- **Intelligence**: Heuristic rules detect cognitive overload
- **Adaptation**: UI simplifies automatically (fewer columns, filtered data, voice synthesis)
- **Sonification**: Musical harmony/dissonance replaces harsh beeps

---

## 🏗️ Architecture

```mermaid
graph TB
    subgraph "Sensors (The Human)"
        A[Webcam Eye Tracker]
        B[BLE Heart Rate Monitor]
    end
    
    subgraph "Data Layer"
        C[useHumanStore<br/>Gaze + HRV]
        D[useFleetStore<br/>Drone State]
        E[useUIStore<br/>UI Mode]
    end
    
    subgraph "Intelligence Layer"
        F[AdaptiveLogic<br/>NORMAL/FOCUSED/CRITICAL]
        G[AudioEngine<br/>Tone.js Sonification]
    end
    
    subgraph "Presentation"
        H[TelemetryGrid<br/>Adaptive Columns/Rows]
        I[DroneMap<br/>3D Visualization]
        J[Audio Feedback<br/>Chords + Voice]
    end
    
    A --> C
    B --> C
    D --> F
    C --> F
    F --> E
    E --> H
    D --> H
    D --> I
    F --> G
    D --> G
    G --> J
    
    style F fill:#10b981
    style E fill:#3b82f6
    style C fill:#f59e0b
```

---

## ✨ Features

### 🤖 Phase 1: The Simulation
- **20-Drone Fleet Simulator** running in a Web Worker
- **3D Map View** (Three.js) with real-time position tracking
- **Dense Telemetry Grid** creating intentional information overload
- **Chaos Events**: Random battery failures, errors, wind gusts

### 👁️ Phase 2: Multi-Sensor Integration
- **Eye Tracking** via WebGazer.js (9-point calibration)
- **Gaze Velocity** calculation for Tunnel Vision detection
- **BLE Heart Rate Monitor** integration
- **HRV/Stress Index** calculation from RR intervals

### 🧠 Phase 3: Adaptive Logic
- **Heuristic State Machine**: NORMAL → FOCUSED → CRITICAL
- **Dynamic Telemetry Grid**: Columns/rows fade based on stress
- **Framer Motion** transitions for smooth UI elasticity

### 🎵 Phase 4: Data Sonification
- **Musical Chords** mapped to fleet health (Major/Minor/Diminished)
- **Voice Synthesis** in CRITICAL mode ("3 drones offline")
- **Mute Toggle** with animated pulse visualizer

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Modern browser (Chrome/Edge for WebGazer and Web Bluetooth)
- Optional: BLE Heart Rate Monitor (or use Simulator mode)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/cortex-link.git
cd cortex-link

# Install dependencies
npm install

# Start development server
npm run dev
```

### First Run

1. **Grant Permissions**: Allow webcam and microphone access
2. **Calibrate**: Click each of the 9 red dots 3 times while looking at them
3. **Bio-Link** (Optional): Click "CONNECT SENSOR" to pair a BLE heart rate monitor, or "SIMULATE" for demo data
4. **Observe**: Watch the UI adapt as drones enter error states

---

## 🧪 Testing

```bash
# Run all tests (37 tests)
npm test

# Run tests in watch mode
npm run test:ui

# Build for production
npm run build
```

### Test Coverage
- **Unit Tests**: AdaptiveLogic, AudioEngine, StressAnalyzer, BluetoothManager
- **Component Tests**: App, TelemetryGrid, CalibrationOverlay
- **Integration Tests**: Simulation worker logic

---

## 📦 Deployment

```bash
# Build production bundle
npm run build

# Preview production build locally
npm run preview

# Deploy to Vercel/Netlify/GitHub Pages
# (Follow platform-specific instructions)
```

### Browser Compatibility
- ✅ Chrome 90+
- ✅ Edge 90+
- ⚠️ Firefox (WebGazer limited support)
- ❌ Safari (no Web Bluetooth)

---

## 🎓 Learn More

### Key Technologies
- **React 18** + TypeScript
- **Zustand** (State Management)
- **Framer Motion** (Animations)
- **Three.js** / React Three Fiber (3D Graphics)
- **Tone.js** (Audio Synthesis)
- **WebGazer.js** (Eye Tracking)
- **Web Bluetooth API** (Biometric Sensors)

### Research Background
Cortex-Link is inspired by research in Human-Computer Interaction, Cognitive Load Theory, and Adaptive Interfaces. It demonstrates how physiological signals can create more humane technology.

---

## 📄 License

MIT © 2025

---

## 🙏 Acknowledgments

- WebGazer.js team for eye tracking
- Tone.js for audio synthesis
- React Three Fiber community
