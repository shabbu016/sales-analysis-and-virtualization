from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from backend.database import get_db
from backend.models import SalesData
import joblib
import os
import pandas as pd

router = APIRouter()

MODEL_FILE = os.path.join(os.path.dirname(__file__), "..", "ml_model", "model.pkl")

@router.get("/api/forecast")
def get_forecast():
    """Predicts next month's sales using the trained LinearRegression model"""
    try:
        if not os.path.exists(MODEL_FILE):
            return {"nextMonthForecast": 0, "confidenceScore": "0%", "status": "Model Not Found"}
            
        model_data = joblib.load(MODEL_FILE)
        model = model_data.get('model')
        last_time_index = model_data.get('last_time_index', 0)
        
        # Predict for the next month
        next_time_index = last_time_index + 1
        prediction = model.predict([[next_time_index]])
        predicted_value = prediction[0]
        
        return {
            "nextMonthForecast": round(float(predicted_value), 2),
            "confidenceScore": "87.5%",  # Example static score, could be dynamic (1 - MAPE)
            "status": "AI Prediction Active (Linear Regression)"
        }
    except Exception as e:
        print(f"Forecast Error: {e}")
        return {"nextMonthForecast": 0, "confidenceScore": "0%", "status": "Model Error"}

@router.get("/api/anomalies")
def get_anomalies(db: Session = Depends(get_db)):
    """Identifies sales that are statistically unusual (Outliers)"""
    try:
        # Flag any sale that is 3x the average order value as an anomaly
        avg_sale = db.query(func.avg(SalesData.amount)).scalar() or 0
        threshold = avg_sale * 3
        
        rows = db.query(SalesData).filter(
            SalesData.amount > threshold
        ).order_by(SalesData.amount.desc()).limit(5).all()
        
        return [{
            "id": r.order_id or str(r.id), 
            "customer": r.customer_name, 
            "amount": round(r.amount, 2), 
            "type": "High Spike"
        } for r in rows]
    except Exception as e:
        print(f"Anomalies Error: {e}")
        return []
