import joblib
import numpy as np

model = joblib.load("../ai-service/pollution_model.pkl")
le = joblib.load("../ai-service/label_encoder.pkl")

def predict_zone(data):
    features = [[
        data["lat"],
        data["lng"],
        data["sst"],
        data["chlorophyll"],
        data["ph"],
        data["do"],
        data["bod"],
        data["nitrate"]
    ]]

    pred = model.predict(features)
    return le.inverse_transform(pred)[0]

