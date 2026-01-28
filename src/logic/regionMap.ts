import type { PredictionResponse } from './predictionTypes';
import type { ElectrodeDef } from './types';

export interface VisualOverride {
    intensity: number;
    color?: string;
}

export function getElectrodeOverrides(
    prediction: PredictionResponse | null,
    electrodes: ElectrodeDef[]
): Map<string, VisualOverride> {
    const overrides = new Map<string, VisualOverride>();

    if (!prediction) return overrides;

    const { label, confidence, gate } = prediction;

    // Dim everything if ABSTAIN
    const multiplier = gate === 'ABSTAIN' ? 0.3 : 1.0;
    const effectiveConfidence = confidence * multiplier;

    // Define active target criteria
    let targetHemi: ('Left' | 'Right' | 'Center')[] = [];

    if (label === 'left_hand') targetHemi = ['Right']; // Contralateral
    else if (label === 'right_hand') targetHemi = ['Left']; // Contralateral
    else if (label === 'both_hands') targetHemi = ['Left', 'Right'];
    else if (label === 'both_feet') targetHemi = ['Center'];

    electrodes.forEach(acc => {
        // We only light up motor/premotor areas (C, FC)
        if (acc.region !== 'C' && acc.region !== 'FC') return;

        if (targetHemi.includes(acc.hemisphere)) {
            let intensity = effectiveConfidence;
            let color: string | undefined = undefined;

            // Custom coloring rule from user specs
            if (label === 'both_feet') {
                // Midline/leg-related -> maybe Yellow or Green distinct from Hands?
                // User said "highlight midline... with intensity proportional". 
                // Let's use a distinct color like Orange or Green to differentiate from Cyan/Magenta
                color = '#ffa500'; // Orange for feet
            } else {
                // Hands: use existing logic roughly (Cyan/Magenta handled by Electrode if we don't override,
                // but we ARE overriding).
                // Let's stick to the convention in Interface.tsx info:
                // Real Move (Beta) -> Cyan. Since these are classifier outputs, assume Real intent.
                color = '#00ffff'; // Cyan
            }

            overrides.set(acc.id, {
                intensity: intensity * 2, // Boost for visibility
                color
            });
        }
    });

    return overrides;
}
