# Cortex-Link v2: Distributed Architecture

## System Overview

Cortex-Link v2 transforms the single-operator adaptive UI (v1) into a **distributed cognitive operating system** where multiple operators function as a mesh network. Tasks are dynamically routed based on real-time biometric capacity, creating a "human load balancer."

---

## Architecture Layers

### Layer 1: Bio-Node (The Client)
**Status**: ✅ 80% Complete (Phase 1-5)

**Technology Stack**:
- React 18 + TypeScript + Vite
- Three.js (React Three Fiber) - 3D Drone Map
- WebGazer.js - Eye Tracking
- Web Bluetooth API - Heart Rate Monitor
- Tone.js - Audio Sonification
- Socket.io-client - Real-time server communication

**New Components**:
- `OperatorProfile`: Stores operator ID, role, capacity limits
- `TaskQueue`: Local task list with priority levels
- `NetworkSync`: Handles WebSocket state synchronization

**Responsibilities**:
- Capture biometric data (HR, Gaze, Stress Index)
- Render local UI with adaptive modes
- Accept/reject tasks from the Hive
- Transmit state to server @ 5Hz

---

### Layer 2: The Hive (Real-Time Server)
**Status**: ❌ Not Started

**Technology Stack**:
- Node.js + Express
- Socket.io - WebSocket server
- Redis - Task queue + pub/sub
- Bull - Job scheduling

**Core Services**:

#### A. State Aggregator
Receives biometric state from all connected clients:
```typescript
interface OperatorState {
  operatorId: string;
  timestamp: number;
  heartRate: number;
  stressIndex: number;
  gazeRegion: string;
  isFixated: boolean;
  currentTasks: string[];
  capacity: number; // 0-100 (inverse of stress)
}
```

#### B. Load Balancer
**Algorithm**: Minimum Stress Routing
```
ON task_created(task):
  available_operators = operators WHERE capacity > task.minCapacity
  target_operator = MIN(available_operators, key=stressIndex)
  EMIT task_assigned(target_operator, task)
```

#### C. Handoff Manager
Triggers task migration when:
- Operator stress exceeds 80% for >5 seconds
- Operator gaze is off-screen for >10 seconds
- Operator explicitly requests help

**Handoff Protocol**:
1. Identify distressed operator (Op A)
2. Find available operator (Op B) with capacity >50%
3. Transfer highest-priority task from A → B
4. Log handoff event to forensic DB

---

### Layer 3: Forensic Black Box
**Status**: ❌ Not Started

**Technology Stack**:
- TimeScaleDB (PostgreSQL + TimeSeries extension)
- Grafana - Visualization/Replay UI

**Database Schema**:

#### Table: `biometric_log`
```sql
CREATE TABLE biometric_log (
  time TIMESTAMPTZ NOT NULL,
  operator_id TEXT NOT NULL,
  heart_rate INTEGER,
  stress_index FLOAT,
  gaze_x FLOAT,
  gaze_y FLOAT,
  is_fixated BOOLEAN,
  active_tasks TEXT[]
);

SELECT create_hypertable('biometric_log', 'time');
CREATE INDEX idx_operator_time ON biometric_log (operator_id, time DESC);
```

#### Table: `event_log`
```sql
CREATE TABLE event_log (
  time TIMESTAMPTZ NOT NULL,
  event_type TEXT NOT NULL, -- 'task_created', 'task_assigned', 'handoff', 'drone_error'
  operator_id TEXT,
  task_id TEXT,
  metadata JSONB
);

SELECT create_hypertable('event_log', 'time');
```

**Replay Tool Features**:
- Scrub through timeline
- Overlay biometric data on video recording
- Correlate system events with operator state
- Export forensic reports (PDF/JSON)

---

### Layer 4: Physical Feedback (Haptics)
**Status**: ❌ Not Started

**Technology Stack**:
- WebHID API - Game controller rumble
- Philips Hue Bridge API - Smart lighting
- Web APIs - Device vibration

**Feedback Triggers**:

| Condition | Haptic Response |
|-----------|----------------|
| Gaze off-screen >5s | Controller rumble (50% intensity) |
| Stress >80% | Red ambient lighting |
| Task handoff received | 3 short pulses |
| Critical drone error | Continuous rumble + Red flash |

---

## System Diagrams

### Architecture Overview

```mermaid
graph TB
    subgraph "Bio-Node A (Client)"
        A1[React UI]
        A2[WebGazer Eye Tracker]
        A3[BLE Heart Rate]
        A4[Socket.io Client]
    end
    
    subgraph "Bio-Node B (Client)"
        B1[React UI]
        B2[WebGazer Eye Tracker]
        B3[BLE Heart Rate]
        B4[Socket.io Client]
    end
    
    subgraph "The Hive (Server)"
        C1[Socket.io Server]
        C2[State Aggregator]
        C3[Load Balancer]
        C4[Handoff Manager]
        C5[Redis Queue]
    end
    
    subgraph "Forensic Layer"
        D1[TimeScaleDB]
        D2[Grafana Replay UI]
    end
    
    subgraph "Drone Fleet"
        E1[Simulation Worker]
    end
    
    A2 --> A1
    A3 --> A1
    A1 --> A4
    
    B2 --> B1
    B3 --> B1
    B1 --> B4
    
    A4 <--> C1
    B4 <--> C1
    
    C1 --> C2
    C2 --> C3
    C3 --> C4
    C4 --> C5
    
    C2 --> D1
    C4 --> D1
    D1 --> D2
    
    E1 --> C1
    C5 --> A4
    C5 --> B4
    
    style C3 fill:#10b981
    style D1 fill:#ef4444
    style A1 fill:#3b82f6
    style B1 fill:#3b82f6
```

### Data Flow: Task Handoff Sequence

```mermaid
sequenceDiagram
    participant OpA as Operator A
    participant Hive as Hive Server
    participant OpB as Operator B
    participant DB as TimeScaleDB
    
    OpA->>Hive: State Update (Stress: 85%)
    Hive->>Hive: Detect overload
    Hive->>OpB: Request capacity
    OpB->>Hive: Available (Stress: 40%)
    Hive->>OpA: Remove Task_123
    Hive->>OpB: Assign Task_123
    Hive->>DB: Log handoff event
    OpA->>OpA: UI simplifies (CRITICAL mode)
    OpB->>OpB: Task appears in queue
    Note over OpA,OpB: Task migrated in <200ms
```

### Network Topology

```mermaid
graph LR
    subgraph "Control Room"
        OP1[Operator 1<br/>Primary]
        OP2[Operator 2<br/>Backup]
        OP3[Operator 3<br/>Supervisor]
    end
    
    subgraph "Hive Cluster"
        SERVER[Node.js Server]
        REDIS[Redis Cluster]
    end
    
    subgraph "Data Layer"
        TSDB[(TimeScaleDB)]
    end
    
    OP1 -->|WebSocket| SERVER
    OP2 -->|WebSocket| SERVER
    OP3 -->|WebSocket| SERVER
    
    SERVER --> REDIS
    SERVER --> TSDB
    
    style SERVER fill:#10b981
    style TSDB fill:#ef4444
    style OP3 fill:#f59e0b
```

---

## Implementation Phases

### Phase 6: Local Multi-User Simulation (2 weeks)
**Goal**: Simulate 2 operators on one machine

**Tasks**:
- [ ] Create `MultiUserSimulator` component (split-screen)
- [ ] Implement local task queue with drag-and-drop
- [ ] Add "Simulate Operator B" toggle
- [ ] Test task handoff logic locally (no server)

**Deliverable**: Video demo of split-screen handoff

---

### Phase 7: The Hive Network (3 weeks)
**Goal**: Build distributed network infrastructure

**Tasks**:
- [ ] Set up Node.js + Socket.io server
- [ ] Implement State Aggregator service
- [ ] Build Load Balancer with Min-Stress algorithm
- [ ] Create Handoff Manager
- [ ] Add Redis for task queue
- [ ] Test on 2 separate machines (LAN)

**Deliverable**: 2 laptops running live handoffs

---

### Phase 8: Forensic Black Box (2 weeks)
**Goal**: Time-series logging and replay

**Tasks**:
- [ ] Install TimeScaleDB
- [ ] Create database schema
- [ ] Implement event correlation engine
- [ ] Build Grafana dashboard
- [ ] Create "Replay Mode" UI

**Deliverable**: Post-incident analysis report

---

### Phase 9: Haptics + Production (1 week)
**Goal**: Physical feedback and polish

**Tasks**:
- [ ] Integrate WebHID for game controllers
- [ ] Add Philips Hue bridge support
- [ ] Stress test with 5+ operators
- [ ] Final documentation

**Deliverable**: Production-ready system

---

## Key Technical Challenges

### 1. Latency Budget
**Requirement**: Sub-200ms handoff time

**Solution**:
- Use WebSockets (not HTTP polling)
- Run load balancer in-memory (Redis)
- Pre-compute operator capacity scores

### 2. Network Partitions
**Problem**: What if Client A loses connection?

**Solution**:
- Implement heartbeat protocol (ping every 1s)
- Auto-reassign orphaned tasks after 3s timeout
- Client-side task buffering

### 3. Privacy & Consent
**Problem**: Storing biometric data

**Solution**:
- Implement operator consent UI
- Data anonymization (hash operator IDs)
- Auto-delete logs after 90 days (GDPR compliant)

---

## Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Handoff Latency | <200ms | Server logs |
| Task Completion Rate | >95% | Event correlation |
| False Handoffs | <5% | Operator feedback |
| System Uptime | >99.9% | Network monitoring |
| Privacy Compliance | 100% | Audit logs |

---

## Future Enhancements

- **AI Stress Prediction**: LSTM model to predict stress spikes 30s in advance
- **Voice Commands**: Operator can request handoff via speech ("I need help")
- **Mobile Ops**: iOS/Android app for remote supervisors
- **Blockchain Audit Trail**: Immutable forensic logs for legal compliance
