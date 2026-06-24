"""
REALM — Auth routes.
Proxies to Supabase Auth for signup, login, and Discord OAuth.
"""

import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from config import get_supabase_client

router = APIRouter()


class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    display_name: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AuthResponse(BaseModel):
    access_token: str
    refresh_token: str
    user_id: str
    email: str
    display_name: str | None = None


@router.post("/signup", response_model=AuthResponse)
async def signup(request: SignupRequest):
    """Create a new account via Supabase Auth."""
    try:
        supabase = get_supabase_client()
        result = supabase.auth.sign_up(
            {
                "email": request.email,
                "password": request.password,
                "options": {
                    "data": {
                        "display_name": request.display_name,
                    }
                },
            }
        )

        if result.user is None:
            raise HTTPException(status_code=400, detail="Signup failed. Please try again.")

        # Create profile in public.users table
        supabase.table("users").insert(
            {
                "id": result.user.id,
                "email": request.email,
                "display_name": request.display_name,
                "subscription_tier": "free",
            }
        ).execute()

        return AuthResponse(
            access_token=result.session.access_token if result.session else "",
            refresh_token=result.session.refresh_token if result.session else "",
            user_id=result.user.id,
            email=request.email,
            display_name=request.display_name,
        )

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/login", response_model=AuthResponse)
async def login(request: LoginRequest):
    """Authenticate via Supabase Auth and return tokens."""
    try:
        supabase = get_supabase_client()
        result = supabase.auth.sign_in_with_password(
            {"email": request.email, "password": request.password}
        )

        if result.user is None:
            raise HTTPException(status_code=401, detail="Invalid email or password.")

        # Fetch user profile
        profile = (
            supabase.table("users")
            .select("display_name")
            .eq("id", result.user.id)
            .single()
            .execute()
        )

        return AuthResponse(
            access_token=result.session.access_token if result.session else "",
            refresh_token=result.session.refresh_token if result.session else "",
            user_id=result.user.id,
            email=request.email,
            display_name=profile.data.get("display_name") if profile.data else None,
        )

    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))


@router.get("/discord")
async def discord_oauth():
    """
    Initiate Discord OAuth flow via Supabase.
    Returns the OAuth redirect URL — the frontend should redirect the user to this URL.
    Discord OAuth provider must be configured in the Supabase dashboard.
    """
    try:
        supabase = get_supabase_client()
        frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")

        result = supabase.auth.sign_in_with_oauth(
            {
                "provider": "discord",
                "options": {
                    "redirect_to": f"{frontend_url}/auth/callback",
                },
            }
        )

        return {"url": result.url}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/me")
async def get_current_user():
    """
    Get the current authenticated user's profile.
    Requires a valid JWT in the Authorization header.
    TODO: Implement JWT validation middleware.
    """
    raise HTTPException(status_code=501, detail="Not implemented — requires JWT middleware")
