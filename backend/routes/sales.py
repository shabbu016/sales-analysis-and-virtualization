from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import SalesData
from typing import Optional
from sqlalchemy import func

router = APIRouter()

@router.get("/api/stats")
def get_stats(category: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(func.sum(SalesData.amount), func.count(SalesData.id))
    if category and category != "All":
        query = query.filter(SalesData.category == category)
    
    result = query.first()
    total_sales = result[0] or 0
    total_orders = result[1] or 0
    return {"totalSales": round(total_sales, 2), "totalOrders": total_orders}

@router.get("/api/monthly-trends")
def get_trends(category: Optional[str] = None, db: Session = Depends(get_db)):
    # Using python/sqlite strftime to format datetime column to YYYY-MM
    # SQLite has strftime('%Y-%m', date)
    query = db.query(
        func.strftime('%Y-%m', SalesData.date).label("month"),
        func.sum(SalesData.amount).label("sales")
    )
    if category and category != "All":
        query = query.filter(SalesData.category == category)
        
    query = query.group_by("month").order_by("month")
    rows = query.all()
    
    return [{"month": r.month, "sales": round(r.sales, 2)} for r in rows if r.month]

@router.get("/api/recent-sales")
def get_recent_sales(search: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(SalesData)
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            SalesData.customer_name.ilike(search_term) | 
            SalesData.order_id.ilike(search_term)
        )
    
    rows = query.order_by(SalesData.date.desc()).limit(15).all()
    return [{
        "id": r.order_id or str(r.id),
        "customer": r.customer_name,
        "category": r.category,
        "amount": round(r.amount, 2),
        "date": r.date.strftime("%Y-%m-%d") if r.date else ""
    } for r in rows]

@router.get("/api/region-sales")
def get_region_sales(db: Session = Depends(get_db)):
    rows = db.query(
        SalesData.region,
        func.sum(SalesData.amount).label("sales")
    ).group_by(SalesData.region).all()
    
    return [{"region": r.region, "sales": round(r.sales, 2)} for r in rows]
