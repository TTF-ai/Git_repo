import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from ml_model import predict_zone
import random   # ✅ ADD THIS
import requests
from auth import hash_password, verify_password, create_token
from database import SessionLocal, engine
from models import User, Base
from sms_service import send_sms
# import requests

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI()

# ✅ CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ ADD THIS FUNCTION HERE
# def get_environment_data(lat, lng):
#     return {
#         "sst": random.uniform(26, 32),
#         "chlorophyll": random.uniform(0.1, 2.0),
#         "ph": random.uniform(6.5, 8.2),
#         "do": random.uniform(2.0, 7.0),
#         "bod": random.uniform(1.0, 6.5),
#         "nitrate": random.uniform(0.1, 2.0)
#     }

def get_environment_data(lat, lng):
    try:
        # 🌡️ Fetch temperature (NASA API)
        url = f"https://power.larc.nasa.gov/api/temporal/point?parameters=T2M&community=RE&longitude={lng}&latitude={lat}&format=JSON"
        res = requests.get(url).json()

        temp_data = res["properties"]["parameter"]["T2M"]
        sst = list(temp_data.values())[0]  # take latest value

    except:
        sst = random.uniform(26, 32)

    # 🔁 Simulate rest (for now)
    return {
        "sst": sst,
        "chlorophyll": random.uniform(0.1, 2.0),
        "ph": random.uniform(6.5, 8.2),
        "do": random.uniform(2.0, 7.0),
        "bod": random.uniform(1.0, 6.5),
        "nitrate": random.uniform(0.1, 2.0)
    }


@app.get("/")
def root():
    return {"message": "Marine AI Backend Running"}

@app.post("/arjun/predict")
def arjun_predict(data: dict):
    # Mock data for Vessel Anomaly Detection
    score = random.uniform(0.1, 0.95)
    prediction = "🚨 ANOMALY DETECTED" if score > 0.75 else "✅ NORMAL BEHAVIOR"
    return {
        "prediction": prediction,
        "score": score,
        "explanation": "High loiter time + AIS gaps detected" if score > 0.75 else "Vessel is continuing on expected course."
    }

@app.post("/rajan/predict")
def rajan_predict(data: dict):
    # Mock data for Fish Stock Prediction
    stock_health = random.uniform(50.0, 95.0)
    trend = "Declining" if stock_health < 65 else "Stable" if stock_health < 80 else "Improving"
    return {
        "stock_health": stock_health,
        "trend": trend,
        "recommendation": "Reduce fishing pressure 25%" if stock_health < 65 else "Maintain sustainable practices."
    }

@app.post("/kavitha/predict")
def kavitha_predict(data: dict):
    # Mock data for Coral Bleaching Alert
    sst_anomaly = data.get("sst_anomaly", 0)
    dhw = data.get("dhw", 0)
    if sst_anomaly > 1.5 or dhw > 8:
        risk = "HIGH BLEACHING ALERT"
    elif sst_anomaly > 0.5 or dhw > 4:
        risk = "MODERATE RISK"
    else:
        risk = "LOW RISK"
    return {
        "risk": risk
    }

@app.get("/selvi/detect")
def selvi_detect():
    # Mock data for Mangrove Change Detection
    return {
        "area_cleared": random.uniform(5.0, 20.0),
        "area_total": 245.3,
        "change_percentage": random.uniform(2.0, 8.0),
        "critical_zones": ["Zone A: 4.2ha", "Zone B: 3.8ha", "Zone C: 1.5ha"]
    }

# ✅ MODIFY THIS API
@app.post("/predict")
def predict(data: dict):
    env = get_environment_data(data["lat"], data["lng"])   # 👈 HERE

    full_input = {**data, **env}

    result = predict_zone(full_input)

    return {
        "status": result,
        "env": env
    }

@app.post("/signup")
def signup(data: dict):
    db = SessionLocal()
    
    # Check if user already exists to prevent IntegrityError crash
    existing_user = db.query(User).filter(User.username == data["username"]).first()
    if existing_user:
        return {"error": "Username already exists"}
        
    role = data.get("role", "coast_guard")
    phone = data.get("phone", None)
    user = User(
        username=data["username"],
        password=hash_password(data["password"]),
        role=role,
        phone=phone
    )
    db.add(user)
    db.commit()
    return {"message": "User created", "role": role}

@app.post("/login")
def login(data: dict):
    db = SessionLocal()

    user = db.query(User).filter(User.username == data["username"]).first()

    if not user or not verify_password(data["password"], user.password):
        return {"error": "Invalid credentials"}

    token = create_token({"sub": user.username, "role": user.role})

    return {"access_token": token, "role": user.role}

@app.post("/change-password")
def change_password(data: dict):
    db = SessionLocal()
    user = db.query(User).filter(User.username == data["username"]).first()
    if not user or not verify_password(data["current_password"], user.password):
        return {"error": "Current password is incorrect"}
    user.password = hash_password(data["new_password"])
    db.commit()
    return {"message": "Password updated successfully"}


GROQ_API_KEY = os.getenv("GROQ_API_KEY", "your_groq_api_key_here")

@app.post("/ai")
def ai_assistant(data: dict):
    prompt = data["message"]

    payload = {
        "model": "llama-3.1-8b-instant",
        "messages": [
            {
                "role": "system",
                "content": "You are a marine safety assistant for fishermen. Always reply in Kannada. Help them identify safe and dangerous ocean zones."
            },
            {
                "role": "user",
                "content": prompt
            }
        ]
    }

    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }

    res = requests.post(
        "https://api.groq.com/openai/v1/chat/completions",
        json=payload,
        headers=headers
    )

    return res.json()

@app.post("/alert")
def send_alert(data: dict):
    msg = f"⚠️ {data['status'].upper()} ZONE at your location. Avoid immediately!"
    send_sms(data["phone"], msg)
    return {"message": "SMS sent"}


# ─── Coast Guard → Fishermen Alert System ────────────────────────────────────
# In-memory alert store (replace with DB table for production)
from datetime import datetime
import uuid

alerts_store = [
    {
        "id": 1,
        "title": "⚠️ High Wave Alert – Karavali Coast",
        "message": "Wave height exceeding 3.5m near Udupi coast. All vessels advised to return to port.",
        "severity": "danger",
        "zone": "Zone B-7, Udupi",
        "sent_by": "Coast Guard Station – Mangaluru",
        "timestamp": datetime.utcnow().isoformat(),
        "read": False
    },
    {
        "id": 2,
        "title": "🔶 Restricted Fishing Zone Active",
        "message": "Zone A-3 near Karwar restricted for 48 hours due to naval exercise.",
        "severity": "warning",
        "zone": "Zone A-3, Karwar",
        "sent_by": "Fisheries Department Karnataka",
        "timestamp": datetime.utcnow().isoformat(),
        "read": False
    }
]
alert_id_counter = 3

@app.get("/alerts")
def get_alerts():
    """Fishermen fetch all active alerts from coast guard."""
    return sorted(alerts_store, key=lambda a: a["timestamp"], reverse=True)

@app.post("/alerts")
def create_alert(data: dict):
    """Coast guard creates a new alert broadcast to all fishermen."""
    global alert_id_counter
    alert = {
        "id": alert_id_counter,
        "title": data.get("title", "Alert"),
        "message": data.get("message", ""),
        "severity": data.get("severity", "info"),   # danger | warning | info
        "zone": data.get("zone", "All Zones"),
        "sent_by": data.get("sent_by", "Coast Guard"),
        "timestamp": datetime.utcnow().isoformat(),
        "read": False
    }
    alerts_store.append(alert)
    alert_id_counter += 1
    return {"message": "Alert broadcast successfully", "alert_id": alert["id"]}

@app.delete("/alerts/{alert_id}")
def delete_alert(alert_id: int):
    """Coast guard removes an expired alert."""
    global alerts_store
    alerts_store = [a for a in alerts_store if a["id"] != alert_id]
    return {"message": f"Alert {alert_id} removed"}


# ─── Coast Guard SMS Broadcast to Fishermen ──────────────────────────────────
@app.post("/alerts/sms-broadcast")
def sms_broadcast(data: dict):
    """Coast guard sends emergency SMS to all registered fishermen with phone numbers."""
    message = data.get("message", "Emergency alert from Coast Guard")
    severity = data.get("severity", "DANGER").upper()
    zone = data.get("zone", "All Zones")

    sms_body = f"⚠️ KARAVALI COAST GUARD ALERT [{severity}]\n\n{message}\n\nZone: {zone}\n\nStay safe. - Coast Guard"

    db = SessionLocal()
    fishermen = db.query(User).filter(
        User.role == "fisherman",
        User.phone != None,
        User.phone != ""
    ).all()

    sent_count = 0
    errors = []
    for f in fishermen:
        try:
            send_sms(f.phone, sms_body)
            sent_count += 1
        except Exception as e:
            errors.append({"phone": f.phone, "error": str(e)})

    return {
        "message": f"SMS broadcast sent to {sent_count} fishermen",
        "total_fishermen": len(fishermen),
        "sent": sent_count,
        "failed": len(errors),
        "errors": errors[:5]  # limit error details
    }
