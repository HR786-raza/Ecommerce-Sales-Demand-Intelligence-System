import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("backend")

from backend.services.data_service import load_dataset, _df, _models
from backend.routers import (
    kpis,
    sales,
    products,
    customers,
    regions,
    discount,
    seasonality,
    filters,
    forecast,
    inventory,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup Sequence
    logger.info("🚀 Starting E-Commerce Sales & Demand Intelligence API...")
    try:
        df = load_dataset()
        logger.info(f"✅ In-memory dataset ready. {len(df)} transactions loaded.")
    except Exception as e:
        logger.error(f"❌ Failed to load dataset on startup: {e}")

    yield
    # Shutdown
    logger.info("🛑 Shutting down backend service.")


app = FastAPI(
    title="E-Commerce Sales & Demand Intelligence API",
    description="REST API for real-time e-commerce analytics, demand forecasting, customer segmentation, and inventory simulation.",
    version="1.0.0",
    lifespan=lifespan,
)

# Configure CORS
origins_str = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173")
origins = [o.strip() for o in origins_str.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Global Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error processing {request.url}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal Server Error",
            "message": str(exc),
            "path": str(request.url),
        },
    )


# Mount All API Routers under /api
app.include_router(kpis.router, prefix="/api")
app.include_router(sales.router, prefix="/api")
app.include_router(products.router, prefix="/api")
app.include_router(customers.router, prefix="/api")
app.include_router(regions.router, prefix="/api")
app.include_router(discount.router, prefix="/api")
app.include_router(seasonality.router, prefix="/api")
app.include_router(filters.router, prefix="/api")
app.include_router(forecast.router, prefix="/api")
app.include_router(inventory.router, prefix="/api")


# Health Check Endpoints
@app.get("/health")
@app.get("/api/health")
def health_check():
    import backend.services.data_service as ds
    rows = len(ds._df) if ds._df is not None else 0
    models_available = []
    if os.path.exists("models/sales_forecasting_model.pkl"):
        models_available.append("sales_forecasting")
    if os.path.exists("models/segmentation_model.pkl"):
        models_available.append("segmentation")

    return {
        "status": "ok",
        "rows_loaded": rows,
        "models_loaded": models_available,
    }
