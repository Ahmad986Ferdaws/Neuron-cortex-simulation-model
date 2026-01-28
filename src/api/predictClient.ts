import type { PredictionResponse } from '../logic/predictionTypes';

const API_URL = 'http://localhost:8000/predict';

// Mock response generation for fallback or testing
const generateMockResponse = (): PredictionResponse => {
    const classes = ["both_feet", "both_hands", "left_hand", "right_hand"];
    const label = classes[Math.floor(Math.random() * classes.length)];
    const confidence = 0.4 + Math.random() * 0.6; // Random confidence
    const spike_score = Math.random() * 0.05;

    // Generate probabilities (rough mock)
    const proba: Record<string, number> = {};
    let rem = 1.0;
    classes.forEach(c => {
        if (c === label) {
            proba[c] = confidence;
            rem -= confidence;
        } else {
            proba[c] = 0; // Filled below
        }
    });
    // Distribute remainder
    const others = classes.filter(c => c !== label);
    others.forEach((c, i) => {
        if (i === others.length - 1) proba[c] = rem;
        else {
            const val = Math.random() * rem;
            proba[c] = val;
            rem -= val;
        }
    });

    return {
        label,
        confidence,
        proba,
        spike_score,
        gate: (confidence < 0.55 || spike_score > 0.03) ? "ABSTAIN" : "ALLOW",
        isMock: true
    };
};

export async function predict(trialData?: number[][]): Promise<PredictionResponse> {
    // If no data provided, generate dummy data (64 channels x 656 timepoints)
    const dataToSend = trialData || Array(64).fill(0).map(() => Array(656).fill(0).map(() => Math.random()));

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ trial: dataToSend }),
        });

        if (!response.ok) {
            throw new Error(`Backend error: ${response.statusText}`);
        }

        const json = await response.json();
        return { ...json, isMock: false };
    } catch (error) {
        console.warn("Backend unavailable, using mock response", error);
        // Fallback to mock
        return new Promise((resolve) => {
            setTimeout(() => resolve(generateMockResponse()), 200); // Simulate network delay
        });
    }
}
