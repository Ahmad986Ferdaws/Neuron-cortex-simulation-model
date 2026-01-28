

export interface PredictionResponse {
    label: string;
    confidence: number;
    proba: { [key: string]: number };
    spike_score: number;
    gate: "ALLOW" | "ABSTAIN";
    isMock?: boolean;
}
