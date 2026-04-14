import sqlite3
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
import joblib
import datetime

def train_oracle_brain():
    # 1. Load your existing data
    conn = sqlite3.connect('sales.db')
    df = pd.read_sql_query("SELECT * FROM sales", conn)
    conn.close()

    if df.empty:
        print("Error: No data found in sales.db to train on!")
        return

    # 2. Preprocessing: Convert 'Jan', 'Feb' names into numbers 1, 2...
    month_map = {'Jan':1, 'Feb':2, 'Mar':3, 'Apr':4, 'May':5, 'Jun':6, 
                 'Jul':7, 'Aug':8, 'Sep':9, 'Oct':10, 'Nov':11, 'Dec':12}
    df['month_num'] = df['month'].map(month_map)
    
    # Simple encoding for Regions (North=0, South=1, etc.)
    df['region_cat'] = df['region'].astype('category').cat.codes

    # 3. Features (X) and Target (y)
    X = df[['month_num', 'region_cat']]
    y = df['amount']

    # 4. Train the Model
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X, y)

    # 5. Save the "Brain"
    joblib.dump(model, 'sales_model.pkl')
    print("✅ Oracle AI Brain Trained and Saved as 'sales_model.pkl'")

if __name__ == "__main__":
    train_oracle_brain()