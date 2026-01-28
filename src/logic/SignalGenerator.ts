import type { ElectrodeDef, MovementState, SignalData } from './types';

export const ELECTRODES: ElectrodeDef[] = [
    // Primary Motor Cortex (C) - Roughly central coronal plane
    { id: 'C3', region: 'C', hemisphere: 'Left', position: [-1.5, 2.5, 0] },
    { id: 'C4', region: 'C', hemisphere: 'Right', position: [1.5, 2.5, 0] },
    { id: 'Cz', region: 'C', hemisphere: 'Center', position: [0, 2.8, 0] },

    // Premotor Cortex (FC) - Anterior to C
    { id: 'FC3', region: 'FC', hemisphere: 'Left', position: [-1.4, 2.4, 1.2] },
    { id: 'FC4', region: 'FC', hemisphere: 'Right', position: [1.4, 2.4, 1.2] },
    { id: 'FCz', region: 'FC', hemisphere: 'Center', position: [0, 2.7, 1.2] },

    // Surrounding electrodes for context (simplified)
    { id: 'F3', region: 'Other', hemisphere: 'Left', position: [-1.5, 2.0, 2.5] },
    { id: 'F4', region: 'Other', hemisphere: 'Right', position: [1.5, 2.0, 2.5] },
    { id: 'P3', region: 'Other', hemisphere: 'Left', position: [-1.5, 2.0, -2.5] },
    { id: 'P4', region: 'Other', hemisphere: 'Right', position: [1.5, 2.0, -2.5] },
];

/**
 * Simulates EEG signal values based on state and time.
 * @param electrode The electrode definition
 * @param state Current movement state
 * @param timeSeconds Elapsed time in the current state
 * @returns SignalData with spectral power values
 */
export function calculateSignal(electrode: ElectrodeDef, state: MovementState, timeSeconds: number): SignalData {
    // Base noise level (random fluctuation)
    const baseNoise = Math.random() * 5 + 5; // 5-10 uV

    let beta = 15 + Math.random() * 5; // Resting beta ~15-20 uV
    let alpha = 20 + Math.random() * 5; // Resting alpha ~20-25 uV

    // Determine Contralateral vs Ipsilateral
    // Left Hand movement -> Right Hemi active
    // Right Hand movement -> Left Hemi active
    const isContralateral =
        (state.includes('RIGHT') && electrode.hemisphere === 'Left') ||
        (state.includes('LEFT') && electrode.hemisphere === 'Right');

    // --- Real Movement Logic (C electrodes) ---
    if (electrode.region === 'C' && (state === 'REAL_LEFT' || state === 'REAL_RIGHT')) {
        if (isContralateral) {
            // Beta ERD (Drop) then ERS (Increase)
            // Timeline: 0-1s (Drop), 1s-2s (Rebound/Increase)
            const t = timeSeconds % 3; // Loop every 3s for demo
            if (t < 1.0) {
                // Drop significantly
                beta = 5 + Math.random() * 3;
            } else if (t < 2.5) {
                // Increase significantly (Rebound)
                beta = 35 + Math.random() * 10;
            }
        }
    }

    // --- Imagined Movement Logic (FC electrodes) ---
    if (electrode.region === 'FC' && (state === 'IMAGINE_LEFT' || state === 'IMAGINE_RIGHT')) {
        if (isContralateral) {
            // Alpha/Mu Desynchronization (Drop)
            alpha = 5 + Math.random() * 5;

            // Constraint: C electrodes should NOT show the Beta drop-then-increase pattern here.
            // (Implicitly handled because we are inside region FC check, or C logic above won't trigger for IMAGINE state)
        }
    }

    // Calculate total visual power (intensity)
    // We want to highlight the "active" change.
    // For Real (Beta rebound) -> High intensity.
    // For Imagined (Alpha drop) -> Maybe different color or lower intensity?
    // Let's map directly to microvolts for now.

    return {
        beta,
        alpha,
        totalPower: beta + alpha + baseNoise
    };
}
