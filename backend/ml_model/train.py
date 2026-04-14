import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, root_mean_squared_error
import joblib
import os
from sqlalchemy import create_engine

# Database connection
SQLALCHEMY_DATABASE_URL = "sqlite:///./sales.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL)

MODEL_DIR = os.path.dirname(__file__)
MODEL_FILE = os.path.join(MODEL_DIR, "model.pkl")

def train_model():
    print("Fetching data from SQLite...")
    query = "SELECT date, amount FROM sales_data"
    
    try:
        df = pd.read_sql(query, engine)
    except Exception as e:
        print(f"Error reading from DB: {e}")
        return

    if df.empty:
        print("No data available for training.")
        return

    # Convert date to datetime
    df['date'] = pd.to_datetime(df['date'])
    
    # Extract year and month, create a 'month_index' for linear regression
    # e.g., continuous months from the min date
    df['year_month'] = df['date'].dt.to_period('M')
    
    # Group by month and sum sales
    monthly_sales = df.groupby('year_month')['amount'].sum().reset_index()
    
    if len(monthly_sales) < 2:
        print("Not enough data to train. Need at least 2 months.")
        return
        
    # Sort by time
    monthly_sales = monthly_sales.sort_values('year_month')
    
    # Create Time Index (0, 1, 2, 3...)
    monthly_sales['time_index'] = np.arange(len(monthly_sales))
    
    X = monthly_sales[['time_index']]
    y = monthly_sales['amount']
    
    # Train test split (80-20 or simple evaluation on all data as it's a small dataset)
    model = LinearRegression()
    model.fit(X, y)
    
    # Evaluate
    predictions = model.predict(X)
    mae = mean_absolute_error(y, predictions)
    try:
        rmse = root_mean_squared_error(y, predictions) # sklearn >= 1.4
    except AttributeError:
        from sklearn.metrics import mean_squared_error
        rmse = np.sqrt(mean_squared_error(y, predictions))
        
    print(f"Model Trained! MAE: {mae:.2f}, RMSE: {rmse:.2f}")
    
    # Save the time_index info so we know how to offset future predictions
    # We will save a dictionary with the model and the max time_index + max period
    model_data = {
        'model': model,
        'last_time_index': monthly_sales['time_index'].max(),
        'last_period_str': str(monthly_sales['year_month'].max())
    }
    
    os.makedirs(MODEL_DIR, exist_ok=True)
    joblib.dump(model_data, MODEL_FILE)
    print(f"Model saved to {MODEL_FILE}")

if __name__ == "__main__":
    train_model()
