import { Canvas } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { Tunnel } from './Tunnel';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { useHeartRateStore } from '../store/useHeartRateStore';
import { GenerativeLogic } from '../services/GenerativeLogic';

export function Scene() {
    const { stressIndex } = useHeartRateStore();
    const fov = GenerativeLogic.getFOV(stressIndex);

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1 }}>
            <Canvas camera={{ position: [0, 0, 5], fov }}>
                <color attach="background" args={['#000']} />
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} />

                <Tunnel />
                <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

                <EffectComposer>
                    <Bloom luminanceThreshold={0} luminanceSmoothing={0.9} height={300} intensity={1.5} />
                </EffectComposer>

                {/* Optional: OrbitControls for debugging, disable in production if needed */}
                {/* <OrbitControls /> */}
            </Canvas>
        </div>
    );
}
