from sqlalchemy import Column, Integer, String, Float, DateTime
from backend.database import Base
from datetime import datetime

class SalesData(Base):
    __tablename__ = "sales_data"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(String, index=True)
    date = Column(DateTime, default=datetime.utcnow)
    product = Column(String, index=True)
    category = Column(String, index=True)
    region = Column(String, index=True)
    amount = Column(Float)
    customer_name = Column(String)

class Restaurants(Base):
    __tablename__ = "restaurants"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    password = Column(String)

class Predictions(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    predicted_sales = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)
