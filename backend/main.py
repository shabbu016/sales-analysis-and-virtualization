from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.database import engine, Base
from backend.routes import sales, ai

# Ensure database tables are created (already handled in load_data usually, but good practice here too)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Sales Analytics API", description="Production-ready FastAPI with SQLite and ML")

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(sales.router, tags=["Sales Data"])
app.include_router(ai.router, tags=["AI & Forecasting"])

@app.get("/")
def read_root():
    return {
        "status": "Online", 
        "database": "SQLite", 
        "ai_status": "Active (Linear Regression)"
    }