import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, CatmullRomCurve3, Vector3 } from 'three';
import { useHeartRateStore } from '../store/useHeartRateStore';
import { GenerativeLogic } from '../services/GenerativeLogic';

// Create a path for the tunnel
const points = [];
for (let i = 0; i < 50; i++) {
    const t = i / 5;
    points.push(new Vector3(Math.sin(t) * 5, Math.cos(t * 2) * 5, i * -5));
}
const path = new CatmullRomCurve3(points);

export function Tunnel() {
    const meshRef = useRef<Mesh>(null);
    const materialRef = useRef<any>(null);
    const { stressIndex } = useHeartRateStore();

    useFrame((state, delta) => {
        if (!meshRef.current || !materialRef.current) return;

        // Get dynamic parameters based on stress
        const speed = GenerativeLogic.getTunnelSpeed(stressIndex);
        const hue = GenerativeLogic.getTunnelHue(stressIndex);
        const distortion = GenerativeLogic.getDistortion(stressIndex);

        // Move texture to simulate speed
        materialRef.current.map.offset.x -= speed * delta;

        // Update color
        materialRef.current.color.setHSL(hue / 360, 0.8, 0.5);

        // Add distortion (wobble)
        meshRef.current.rotation.z += distortion * delta;
        meshRef.current.position.x = Math.sin(state.clock.elapsedTime * 5) * distortion;
    });

    return (
        <mesh ref={meshRef} position={[0, 0, 0]}>
            <tubeGeometry args={[path, 100, 2, 8, false]} />
            <meshStandardMaterial
                ref={materialRef}
                side={2} // DoubleSide
                wireframe={true}
            />
        </mesh>
    );
}
