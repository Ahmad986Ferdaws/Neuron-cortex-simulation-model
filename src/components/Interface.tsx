import type { MovementState } from '../logic/types';

interface Props {
    currentState: MovementState;
    onStateChange: (s: MovementState) => void;
}

export function Interface({ currentState, onStateChange }: Props) {
    const buttons: { label: string; value: MovementState; color: string }[] = [
        { label: 'Rest', value: 'REST', color: 'bg-gray-600' },
        { label: 'Real Left Hand', value: 'REAL_LEFT', color: 'bg-blue-600' },
        { label: 'Real Right Hand', value: 'REAL_RIGHT', color: 'bg-blue-600' },
        { label: 'Imagine Left', value: 'IMAGINE_LEFT', color: 'bg-purple-600' },
        { label: 'Imagine Right', value: 'IMAGINE_RIGHT', color: 'bg-purple-600' },
    ];

    return (
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 bg-black/80 p-6 rounded-2xl flex gap-4 backdrop-blur-md border border-white/10 z-10 w-max shadow-2xl">
            {buttons.map((btn) => (
                <button
                    key={btn.value}
                    onClick={() => onStateChange(btn.value)}
                    className={`px-4 py-3 rounded-lg font-bold transition-all transform hover:scale-105 ${currentState === btn.value
                        ? 'ring-2 ring-white scale-110 shadow-lg'
                        : 'opacity-70 hover:opacity-100'
                        } ${btn.color}`}
                >
                    {btn.label}
                </button>
            ))}
        </div>
    );
}

export function InfoOverlay() {
    return (
        <div className="absolute top-10 left-10 p-4 bg-black/50 text-white rounded-xl backdrop-blur-md max-w-sm pointer-events-none select-none">
            <h1 className="text-2xl font-bold mb-2">Motor Cortex Simulation</h1>
            <div className="space-y-2 text-sm text-gray-200">
                <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-cyan-400 box-shadow shadow-[0_0_10px_cyan]"></span>
                    <span>Real Move: Beta Rebound (C Electrodes)</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-magenta-500 bg-fuchsia-500 shadow-[0_0_10px_magenta]"></span>
                    <span>Imagine Move: Alpha Drop (FC Electrodes)</span>
                </div>
            </div>
        </div>
    )
}
