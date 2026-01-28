import type { PredictionResponse } from '../logic/predictionTypes';

interface Props {
    prediction: PredictionResponse | null;
    mode: 'Manual' | 'Live';
    isLoading?: boolean;
}

export function HUD({ prediction, mode, isLoading }: Props) {
    if (!prediction && !isLoading) return null;

    return (
        <div className="absolute top-4 right-4 w-72 bg-black/80 backdrop-blur-md rounded-xl p-4 border border-white/10 text-white shadow-2xl z-50 font-mono">
            <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-2">
                <h2 className="text-lg font-bold text-cyan-400">BCI Decoder</h2>
                <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${mode === 'Live' ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`} />
                    <span className="text-xs text-gray-400">{mode}</span>
                </div>
            </div>

            {isLoading && !prediction && (
                <div className="text-center py-4 text-gray-400 animate-pulse">Running Inference...</div>
            )}

            {prediction && (
                <div className="space-y-3">
                    {/* Main Result */}
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="text-xs text-gray-400">PREDICTED CLASS</div>
                            <div className="text-xl font-bold uppercase tracking-wide text-white">
                                {prediction.label.replace('_', ' ')}
                            </div>
                        </div>
                        <div className={`px-2 py-1 rounded text-xs font-bold ${prediction.gate === 'ALLOW' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                            }`}>
                            {prediction.gate}
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="bg-white/5 p-2 rounded">
                            <div className="text-xs text-gray-500">CONFIDENCE</div>
                            <div className="font-bold text-cyan-300">{(prediction.confidence * 100).toFixed(1)}%</div>
                        </div>
                        <div className="bg-white/5 p-2 rounded">
                            <div className="text-xs text-gray-500">SPIKE SCORE</div>
                            <div className={`font-bold ${prediction.spike_score > 0.03 ? 'text-red-400' : 'text-gray-300'}`}>
                                {prediction.spike_score.toFixed(3)}
                            </div>
                        </div>
                    </div>

                    {/* Probability Bars */}
                    <div className="pt-2 space-y-1">
                        <div className="text-xs text-gray-500 mb-1">PROBABILITIES</div>
                        {Object.entries(prediction.proba)
                            .sort(([, a], [, b]) => b - a)
                            .map(([key, val]) => (
                                <div key={key} className="flex items-center gap-2 text-xs">
                                    <div className="w-20 truncate text-gray-400">{key}</div>
                                    <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-cyan-500 transition-all duration-300"
                                            style={{ width: `${val * 100}%` }}
                                        />
                                    </div>
                                    <div className="w-8 text-right text-gray-500">{(val * 100).toFixed(0)}%</div>
                                </div>
                            ))
                        }
                    </div>

                    {/* Mock Indicator */}
                    {prediction.isMock && (
                        <div className="mt-2 text-center text-[10px] text-yellow-500/50 uppercase">
                            ⚠️ Using Mock Data (Backend Offline)
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
