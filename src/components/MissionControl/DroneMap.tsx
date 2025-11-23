import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useFleetStore } from '../../store/useFleetStore';
import { Sphere, Html } from '@react-three/drei';
import * as THREE from 'three';

function DroneInstance({ drone }: { drone: any }) {
    const meshRef = useRef<THREE.Mesh>(null);

    useFrame(() => {
        if (meshRef.current) {
            // Smooth interpolation could go here, but for now direct update
            meshRef.current.position.set(drone.position.x, drone.position.y, drone.position.z);
        }
    });

    const color = drone.status === 'ERROR' ? '#ef4444' : drone.status === 'RETURNING' ? '#eab308' : '#3b82f6';

    return (
        <group>
            <Sphere ref={meshRef} args={[0.5, 16, 16]} position={[drone.position.x, drone.position.y, drone.position.z]}>
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
            </Sphere>
            {/* Label - Only show if close or critical? For now show all for "Flood" effect */}
            <Html position={[drone.position.x, drone.position.y + 1, drone.position.z]} center>
                <div style={{
                    color: color,
                    fontSize: '10px',
                    fontFamily: 'monospace',
                    background: 'rgba(0,0,0,0.8)',
                    padding: '2px 4px',
                    whiteSpace: 'nowrap'
                }}>
                    {drone.id} [{Math.round(drone.battery)}%]
                </div>
            </Html>
        </group>
    );
}

export function DroneMap() {
    const drones = useFleetStore((state) => state.drones);

    return (
        <group>
            <gridHelper args={[100, 20, 0x334155, 0x1e293b]} />
            {drones.map((drone) => (
                <DroneInstance key={drone.id} drone={drone} />
            ))}
        </group>
    );
}
