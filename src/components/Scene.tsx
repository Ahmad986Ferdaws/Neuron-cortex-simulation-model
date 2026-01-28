import { useState, useRef, useEffect } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Environment } from '@react-three/drei';
import { HeadModel } from './HeadModel';
import { Electrode } from './Electrode';
import { Interface, InfoOverlay } from './Interface';
import { HUD } from './HUD';
import { ELECTRODES } from '../logic/SignalGenerator';
import type { MovementState } from '../logic/types';
import { predict } from '../api/predictClient';
import { getElectrodeOverrides } from '../logic/regionMap';
import type { VisualOverride } from '../logic/regionMap';
import type { PredictionResponse } from '../logic/predictionTypes';

export function Scene() {
    const [desiredState, setDesiredState] = useState<MovementState>('REST');
    // BCI State
    const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
    const [mode, setMode] = useState<'Manual' | 'Live'>('Manual');
    const [isLoading, setIsLoading] = useState(false);

    // Polling for "Live" mode
    useEffect(() => {
        let interval: any;
        if (mode === 'Live') {
            const run = async () => {
                // In live mode, we don't show global loading spinner to avoid flashing
                const res = await predict();
                setPrediction(res);
            };
            run(); // Run immediately
            interval = setInterval(run, 250);
        }
        return () => clearInterval(interval);
    }, [mode]);

    const handlePredict = async () => {
        setIsLoading(true);
        const res = await predict();
        setPrediction(res);
        setIsLoading(false);
    };

    // Calculate overrides based on current prediction
    const overrides = getElectrodeOverrides(prediction, ELECTRODES);

    return (
        <div className="w-full h-full relative bg-gray-900">
            <Canvas camera={{ position: [0, 2, 6], fov: 45 }}>
                <color attach="background" args={['#050510']} />

                <OrbitControls minDistance={3} maxDistance={10} target={[0, 1, 0]} />
                <ambientLight intensity={0.5} />
                <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
                <pointLight position={[-10, -10, -10]} intensity={0.5} />

                <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                <Environment preset="city" />

                <group position={[0, -1, 0]}>
                    <HeadModel />
                    <ElectrodesGroup targetState={desiredState} overrides={overrides} />
                </group>
            </Canvas>

            <InfoOverlay />

            {/* BCI Controls */}
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 flex gap-4 z-20">
                <div className="bg-black/80 backdrop-blur-md p-2 rounded-lg flex gap-2 border border-white/10">
                    <button
                        onClick={() => setMode('Manual')}
                        className={`px-3 py-1 rounded text-sm font-bold transition-colors ${mode === 'Manual' ? 'bg-cyan-600' : 'bg-white/10 hover:bg-white/20'}`}
                    >
                        Manual
                    </button>
                    <button
                        onClick={() => setMode('Live')}
                        className={`px-3 py-1 rounded text-sm font-bold transition-colors ${mode === 'Live' ? 'bg-green-600 animate-pulse' : 'bg-white/10 hover:bg-white/20'}`}
                    >
                        Live
                    </button>
                </div>

                {mode === 'Manual' && (
                    <button
                        onClick={handlePredict}
                        disabled={isLoading}
                        className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold px-4 py-2 rounded-lg shadow-lg border border-cyan-400/50"
                    >
                        {isLoading ? 'Decoding...' : 'Run Inference'}
                    </button>
                )}
            </div>

            <HUD prediction={prediction} mode={mode} isLoading={isLoading} />

            <Interface
                currentState={desiredState}
                onStateChange={setDesiredState}
            />
        </div>
    );
}

function ElectrodesGroup({ targetState, overrides }: { targetState: MovementState, overrides: Map<string, VisualOverride> }) {
    const { clock } = useThree();

    // We track the effective "Start Time" of the current state
    const [machineState, setMachineState] = useState<{
        current: MovementState;
        startTime: number;
    }>({ current: 'REST', startTime: 0 });

    const lastStateRef = useRef<MovementState>('REST');

    useFrame(() => {
        if (targetState !== lastStateRef.current) {
            // State Change Detected
            lastStateRef.current = targetState;
            setMachineState({
                current: targetState,
                startTime: clock.getElapsedTime()
            });
        }
    });

    return (
        <group>
            {ELECTRODES.map((elec) => (
                <Electrode
                    key={elec.id}
                    data={elec}
                    machineState={machineState}
                    override={overrides.get(elec.id)}
                />
            ))}
        </group>
    )
}
