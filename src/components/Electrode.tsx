import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, MeshStandardMaterial, Color } from 'three';
import type { ElectrodeDef, MovementState, SignalData } from '../logic/types';
import { calculateSignal } from '../logic/SignalGenerator';

interface Props {
    data: ElectrodeDef;
    machineState: {
        current: MovementState;
        startTime: number;
    };
    override?: {
        intensity: number;
        color?: string;
    };
}

export function Electrode({ data, machineState, override }: Props) {
    const meshRef = useRef<Mesh>(null);
    const matRef = useRef<MeshStandardMaterial>(null);

    useFrame(({ clock }) => {
        if (!meshRef.current || !matRef.current) return;

        let intensity = 0;
        let targetColor = { r: 0.1, g: 0.1, b: 0.1 }; // Base #333

        if (override) {
            // --- DATA DRIVEN MODE ---
            intensity = override.intensity;

            if (override.color) {
                // Parse hex string (simple standard format assumption: #RRGGBB)
                const c = new Color(override.color);
                targetColor = { r: c.r, g: c.g, b: c.b };
            } else if (intensity > 0.2) {
                // Default if no color specified but active
                targetColor = { r: 0, g: intensity, b: intensity };
            }
        } else {
            // --- SIMULATION MODE ---
            const time = clock.getElapsedTime();
            const stateTime = time - machineState.startTime;

            const signal: SignalData = calculateSignal(data, machineState.current, stateTime);

            if (data.region === 'C') {
                const deviation = signal.beta - 15;
                intensity = Math.max(0, deviation / 20);
                if (intensity > 0.2) targetColor = { r: 0, g: intensity, b: intensity };
            } else if (data.region === 'FC') {
                const activation = 20 - signal.alpha;
                intensity = Math.max(0, activation / 15);
                if (intensity > 0.2) targetColor = { r: intensity, g: 0, b: intensity };
            }
        }

        // Smooth lerp for color or scale
        const targetScale = 0.1 + (intensity * 0.1);
        meshRef.current.scale.lerp({ x: targetScale, y: targetScale, z: targetScale } as any, 0.1);

        matRef.current.color.lerp(targetColor as any, 0.1);
        matRef.current.emissive.lerp(targetColor as any, 0.1);
        matRef.current.emissiveIntensity = intensity * 2;
    });

    return (
        <mesh ref={meshRef} position={data.position}>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial ref={matRef} color="#333" toneMapped={false} />
        </mesh>
    );
}
