
# Backend Integration Guide

This guide describes the state of the "Antigravity" BCI Visualization project and provides a prompt you can give to ChatGPT to generate the necessary backend code for Google Colab.

## Project Context
- **Frontend**: React (Vite) + Three.js (`@react-three/fiber`)
- **Visuals**: 3D Head Model + Electrodes (C3, C4, Cz, FC3, FC4, etc.)
- **BCI Logic**:
  - **Manual Mode**: User triggers inference on demand.
  - **Live Mode**: Frontend polls `POST /predict` every 250ms.
  - **Fallback**: If the backend is offline/unreachable, the frontend uses a random mock generator.

## API Contract (What the Frontend Expects)
The frontend sends an HTTP `POST` request to `http://localhost:8000/predict` (you will need to tunnel this from Colab).

### Request Format
```json
{
  "trial": [ [0.12, 0.45, ...], ... ] 
}
```
- A 2D array of floats.
- Shape: `64` channels rows x `656` timepoints columns.
- Standard EEG trial format.

### Response Format
The backend **MUST** return JSON matching this interface:

```json
{
  "label": "both_hands",         // Class: "both_feet", "both_hands", "left_hand", "right_hand"
  "confidence": 0.95,            // Float 0.0 - 1.0
  "proba": {                     // Probability distribution
    "both_feet": 0.02,
    "both_hands": 0.95,
    "left_hand": 0.02,
    "right_hand": 0.01
  },
  "spike_score": 0.005,          // Artifact score (low is good)
  "gate": "ALLOW"                // Logic: "ALLOW" or "ABSTAIN"
}
```

## Prompt for ChatGPT
Copy and paste the block below into ChatGPT to get help writing your Colab tunneling code:

---

> I have a React frontend that visualizes EEG motor imagery. It expects a backend API running at `POST /predict`.
> 
> **My Requirement**:
> I need a Python script for Google Colab that:
> 1. Loads my trained PyTorch/TensorFlow model (assume I have a `model` object and a `predict_trial(data)` function already).
> 2. Exposes a FastAPI endpoint at `/predict`.
> 3. Uses `ngrok` (or `pyngrok`) to tunnel the local Colab port (8000) to a public URL.
> 4. Prints the public URL so I can copy it.
> 
> **API Spec**:
> - **Input**: JSON `{ "trial": [[float...], ...] }` (64x656 array).
> - **Output**: 
> ```json
> {
>   "label": "left_hand", 
>   "confidence": 0.85, 
>   "proba": {"left_hand": 0.85, ...}, 
>   "spike_score": 0.01, 
>   "gate": "ALLOW"
> }
> ```
> 
> Please write the complete Colab cell code to set up FastAPI, CORS (allow all origins or `*`), and the ngrok tunnel.

---

## Connecting Colab to Localhost
Since your frontend runs on `localhost` and Colab runs in the cloud:
1.  **Frontend Config**: Go to `src/api/predictClient.ts`.
2.  **Update URL**: Change `const API_URL = 'http://localhost:8000/predict';` to the **public ngrok URL** provided by your Colab script (e.g., `https://1234-56-78.ngrok-free.app/predict`).
3.  **Save**: The frontend will immediately start sending requests to your Colab model.
