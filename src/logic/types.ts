export type BrainRegion = 'C' | 'FC' | 'Other';
export type Hemisphere = 'Left' | 'Right' | 'Center';

export interface ElectrodeDef {
    id: string;
    region: BrainRegion;
    hemisphere: Hemisphere;
    position: [number, number, number]; // 3D coordinates approximation
}

export type MovementState =
    | 'REST'
    | 'REAL_RIGHT'
    | 'REAL_LEFT'
    | 'IMAGINE_RIGHT'
    | 'IMAGINE_LEFT';

export interface SignalData {
    beta: number; // 13-30Hz power/amplitude
    alpha: number; // 8-12Hz power/amplitude
    totalPower: number; // Visual intensity proxy
}
