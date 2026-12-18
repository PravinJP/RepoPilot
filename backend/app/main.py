from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.routes.repositories import router as repos_router
from app.api.v1.routes.auth import router as auth_router
from app.api.v1.routes.conversations import router as convo_router
from app.core.config import settings
from app.core.database import check_connection

app = FastAPI(title=settings.app_name)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(repos_router)
app.include_router(convo_router)


@app.get("/")
def root():
    return {"message": "RepoPilot is running", "app": settings.app_name}

@app.api_route("/health", methods=["GET", "HEAD"])
def health():
    db_ok = check_connection()
    return {
        "status": "ok" if db_ok else "degraded",
        "db": "connected" if db_ok else "disconnected",
    }