"""
REALM — Backend API
FastAPI application entry point.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes import auth, campaigns

app = FastAPI(
    title="REALM API",
    description="Backend API for the REALM TTRPG Platform",
    version="0.1.0",
)

# CORS — allow frontend origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",       # Next.js dev server
        "https://realm.gg",           # Production (placeholder)
        "https://app.thebetatesters.xyz",
        "https://thebetatesters.xyz",
        "https://app.betatesters.xyz",
        "https://betatesters.xyz",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok", "service": "realm-api", "version": "0.1.0"}


# Register route modules
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(campaigns.router, prefix="/api/campaigns", tags=["campaigns"])
