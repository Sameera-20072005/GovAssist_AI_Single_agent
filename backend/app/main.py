from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import connect_db, close_db, get_database
from app.routes.api import router
from app.models.schemas import HealthResponse


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    yield
    await close_db()


app = FastAPI(
    title="GovAssist AI API",
    description="Autonomous Government Certificate & Welfare Assistant - Backend API",
    version="1.0.0",
    lifespan=lifespan,
)

settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)


@app.get("/health", response_model=HealthResponse)
async def health_check():
    db_status = "connected"
    try:
        db = get_database()
        await db.command("ping")
    except Exception:
        db_status = "disconnected"

    return HealthResponse(
        status="healthy",
        environment=settings.environment,
        database=db_status,
    )


@app.get("/")
async def root():
    return {
        "name": "GovAssist AI API",
        "version": "1.0.0",
        "docs": "/docs",
        "agent": "Government Assistance Agent (Single Agent Architecture)",
    }
