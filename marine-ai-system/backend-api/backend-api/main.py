from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from ml_model import predict_zone

app = FastAPI()

# ✅ ADD CORS HERE
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "Marine AI Backend Running"}

@app.post("/predict")
def predict(data: dict):
    result = predict_zone(data)
    return {"status": result}