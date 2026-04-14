import pandas as pd
from sqlalchemy.orm import Session
from backend.database import SessionLocal, engine, Base
from backend.models import SalesData
import os
from datetime import datetime

# Recreate the database schema
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)

def load_data():
    db = SessionLocal()
    
    csv_path = os.path.join(os.path.dirname(__file__), "..", "database", "train.csv")
    if not os.path.exists(csv_path):
        print(f"File not found: {csv_path}")
        return

    print("Loading data from CSV...")
    # Load csv data
    try:
        df = pd.read_csv(csv_path)
    except Exception as e:
        print(f"Error reading CSV: {e}")
        return

    # Clean data (handle trailing spaces in columns if any)
    df.columns = df.columns.str.strip()

    # Rename columns to match what we need
    # Columns expected: 'Order ID', 'Order Date', 'Product Name', 'Category', 'Region', 'Sales', 'Customer Name'
    # Fallbacks in case names differ slightly
    col_mapping = {
        'Order ID': 'order_id', 
        'Order Date': 'date', 
        'Product Name': 'product',
        'Category': 'category',
        'Region': 'region',
        'Sales': 'amount',
        'Customer Name': 'customer_name'
    }

    print("Inserting data into database...")
    batch = []
    
    for _, row in df.iterrows():
        try:
            # Parse Date (e.g. 08/11/2017 -> DD/MM/YYYY)
            date_str = str(row.get('Order Date', '01/01/2023'))
            try:
                date_val = datetime.strptime(date_str, '%d/%m/%Y')
            except ValueError:
                # Fallback if format is YYYY-MM-DD
                try:
                    date_val = datetime.strptime(date_str, '%Y-%m-%d')
                except ValueError:
                    date_val = datetime.utcnow()
            
            # Extract Sales Amount
            sales_val = row.get('Sales', 0.0)
            if pd.isna(sales_val) or type(sales_val) == str:
                # Could have weird characters
                try:
                    sales_val = float(str(sales_val).replace(',', ''))
                except:
                    sales_val = 0.0
            
            product_val = row.get('Product Name', 'Unknown Product')
            amount_val = float(sales_val)
                
            entry = SalesData(
                order_id=str(row.get('Order ID', '')),
                date=date_val,
                product=str(product_val),
                category=str(row.get('Category', 'Other')),
                region=str(row.get('Region', 'Global')),
                amount=amount_val,
                customer_name=str(row.get('Customer Name', 'Anonymous'))
            )
            batch.append(entry)
            
            # Commit in batches of 1000
            if len(batch) >= 1000:
                db.bulk_save_objects(batch)
                db.commit()
                batch = []
        except Exception as e:
            print(f"Error parsing row: {e}")
            continue

    if batch:
        db.bulk_save_objects(batch)
        db.commit()

    print("Data loading completed.")
    db.close()

if __name__ == "__main__":
    load_data()