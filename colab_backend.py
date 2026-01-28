# Install necessary packages
# !pip install fastapi uvicorn pyngrok nest-asyncio

import numpy as np
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict
import uvicorn
import nest_asyncio
from pyngrok import ngrok
import threading

# --- 1. Model Loading (Mocked for Template) ---
class MockModel:
    def predict(self, trial_data):
        # trial_data shape: (64, 656)
        # Mock logic: return random class with high confidence
        classes = ["both_feet", "both_hands", "left_hand", "right_hand"]
        label = np.random.choice(classes)
        confidence = float(np.random.uniform(0.6, 0.99))
        
        # Mock probabilities
        base_prob = (1.0 - confidence) / 3.0
        proba = {c: base_prob for c in classes}
        proba[label] = confidence
        
        return {
            "label": label,
            "confidence": confidence,
            "proba": proba,
            "spike_score": float(np.random.uniform(0, 0.02)),
            "gate": "ALLOW"
        }

model = MockModel()  # Replace this with your actual model loading logic

# --- 2. FastAPI Setup ---
app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for Colab/Localhost communication
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TrialInput(BaseModel):
    trial: List[List[float]] 

@app.post("/predict")
async def predict_endpoint(input_data: TrialInput):
    try:
        # Convert list to numpy array
        data = np.array(input_data.trial)
        
        # Verify shape (optional, depending on model needs)
        if data.shape != (64, 656):
            # Just a warning or resize logic if needed; strictly enforcing for now:
            pass 
            
        result = model.predict(data)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
def health_check():
    return {"status": "backend_online"}

# --- 3. Run with ngrok ---
# Add your ngrok token here if you want persistent sessions
# ngrok.set_auth_token("YOUR_AUTH_TOKEN")

# Open a HTTP tunnel on the default port 8000
public_url = ngrok.connect(8000).public_url
print(f"🚀 Public URL: {public_url}")
print(f"👉 Update src/api/predictClient.ts with: {public_url}/predict")

# Apply nest_asyncio to run uvicorn in Colab
nest_asyncio.apply()

# Run the server
uvicorn.run(app, port=8000)
