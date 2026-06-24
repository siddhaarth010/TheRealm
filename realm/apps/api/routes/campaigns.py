"""
REALM — Campaign routes.
CRUD operations for campaigns, invite system, and membership management.
"""

import secrets
import string
from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from config import get_supabase_client

router = APIRouter()


def _generate_invite_code(length: int = 6) -> str:
    """Generate a unique 6-character alphanumeric invite code."""
    alphabet = string.ascii_uppercase + string.digits
    # Remove ambiguous characters (O/0, I/1, L)
    alphabet = alphabet.replace("O", "").replace("0", "").replace("I", "").replace("1", "").replace("L", "")
    return "".join(secrets.choice(alphabet) for _ in range(length))


class CreateCampaignRequest(BaseModel):
    name: str
    tone: str = "epic"  # funny | serious | epic | horror
    max_players: int = 5


class JoinCampaignRequest(BaseModel):
    invite_code: str


@router.post("")
async def create_campaign(
    request: CreateCampaignRequest,
    authorization: str = Header(...),
):
    """
    Create a new campaign. The authenticated user becomes the DM.
    PRD: Campaign creation is 3 fields: name, tone, group size.
    """
    try:
        supabase = get_supabase_client()

        # Extract user ID from JWT
        # In production, this is handled by middleware; for now, decode from header
        token = authorization.replace("Bearer ", "")
        user = supabase.auth.get_user(token)
        if user is None or user.user is None:
            raise HTTPException(status_code=401, detail="Invalid or expired token.")

        user_id = user.user.id
        invite_code = _generate_invite_code()

        # Validate tone
        valid_tones = ["funny", "serious", "epic", "horror"]
        if request.tone not in valid_tones:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid tone. Must be one of: {', '.join(valid_tones)}",
            )

        # Validate max_players (3-7 per PRD §10.4 Q9 — soft cap at DM + 7)
        if not (3 <= request.max_players <= 7):
            raise HTTPException(
                status_code=400,
                detail="Group size must be between 3 and 7 players.",
            )

        # Create campaign
        campaign_data = {
            "name": request.name,
            "tone": request.tone,
            "status": "active",
            "dm_user_id": user_id,
            "invite_code": invite_code,
            "max_players": request.max_players,
        }

        result = supabase.table("campaigns").insert(campaign_data).execute()

        if not result.data:
            raise HTTPException(status_code=500, detail="Failed to create campaign.")

        campaign = result.data[0]

        # Add DM as a campaign member
        supabase.table("campaign_members").insert(
            {
                "campaign_id": campaign["id"],
                "user_id": user_id,
                "role": "dm",
            }
        ).execute()

        return {
            "id": campaign["id"],
            "name": campaign["name"],
            "tone": campaign["tone"],
            "invite_code": campaign["invite_code"],
            "invite_link": f"/join/{campaign['invite_code']}",
            "max_players": campaign["max_players"],
            "created_at": campaign["created_at"],
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("")
async def list_campaigns(authorization: str = Header(...)):
    """List all campaigns the authenticated user belongs to, sorted by most-recent session."""
    try:
        supabase = get_supabase_client()
        token = authorization.replace("Bearer ", "")
        user = supabase.auth.get_user(token)
        if user is None or user.user is None:
            raise HTTPException(status_code=401, detail="Invalid or expired token.")

        user_id = user.user.id

        # Get campaign IDs the user is a member of
        memberships = (
            supabase.table("campaign_members")
            .select("campaign_id, role")
            .eq("user_id", user_id)
            .execute()
        )

        if not memberships.data:
            return {"campaigns": []}

        campaign_ids = [m["campaign_id"] for m in memberships.data]
        role_map = {m["campaign_id"]: m["role"] for m in memberships.data}

        # Fetch campaign details
        campaigns = (
            supabase.table("campaigns")
            .select("*")
            .in_("id", campaign_ids)
            .eq("status", "active")
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "campaigns": [
                {**c, "user_role": role_map.get(c["id"], "player")}
                for c in (campaigns.data or [])
            ]
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{campaign_id}")
async def get_campaign(campaign_id: str, authorization: str = Header(...)):
    """Get campaign details. Only accessible by campaign members."""
    try:
        supabase = get_supabase_client()
        token = authorization.replace("Bearer ", "")
        user = supabase.auth.get_user(token)
        if user is None or user.user is None:
            raise HTTPException(status_code=401, detail="Invalid or expired token.")

        user_id = user.user.id

        # Verify membership
        membership = (
            supabase.table("campaign_members")
            .select("role")
            .eq("campaign_id", campaign_id)
            .eq("user_id", user_id)
            .single()
            .execute()
        )

        if not membership.data:
            raise HTTPException(status_code=403, detail="You are not a member of this campaign.")

        # Fetch campaign
        campaign = (
            supabase.table("campaigns")
            .select("*")
            .eq("id", campaign_id)
            .single()
            .execute()
        )

        if not campaign.data:
            raise HTTPException(status_code=404, detail="Campaign not found.")

        # Fetch members with their profiles
        members = (
            supabase.table("campaign_members")
            .select("user_id, role, joined_at, users(display_name, avatar_url)")
            .eq("campaign_id", campaign_id)
            .execute()
        )

        # Fetch characters
        characters = (
            supabase.table("characters")
            .select("id, name, race, class, level, portrait_url, user_id")
            .eq("campaign_id", campaign_id)
            .execute()
        )

        return {
            **campaign.data,
            "user_role": membership.data["role"],
            "members": members.data or [],
            "characters": characters.data or [],
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{campaign_id}/join")
async def join_campaign(
    campaign_id: str,
    request: JoinCampaignRequest,
    authorization: str = Header(...),
):
    """
    Join a campaign using an invite code.
    PRD: Invite link opens to a warm visual lobby. Join validates invite code and adds user as player.
    """
    try:
        supabase = get_supabase_client()
        token = authorization.replace("Bearer ", "")
        user = supabase.auth.get_user(token)
        if user is None or user.user is None:
            raise HTTPException(status_code=401, detail="Invalid or expired token.")

        user_id = user.user.id

        # Verify campaign exists and invite code matches
        campaign = (
            supabase.table("campaigns")
            .select("id, name, invite_code, max_players, status")
            .eq("id", campaign_id)
            .single()
            .execute()
        )

        if not campaign.data:
            raise HTTPException(status_code=404, detail="Campaign not found.")

        if campaign.data["status"] != "active":
            raise HTTPException(status_code=400, detail="This campaign is no longer active.")

        if campaign.data["invite_code"] != request.invite_code.upper():
            raise HTTPException(status_code=400, detail="Invalid invite code.")

        # Check if already a member
        existing = (
            supabase.table("campaign_members")
            .select("id")
            .eq("campaign_id", campaign_id)
            .eq("user_id", user_id)
            .execute()
        )

        if existing.data:
            return {"message": "You are already a member of this campaign.", "campaign_id": campaign_id}

        # Check member count
        member_count = (
            supabase.table("campaign_members")
            .select("id", count="exact")
            .eq("campaign_id", campaign_id)
            .execute()
        )

        max_total = campaign.data["max_players"] + 1  # +1 for DM
        if member_count.count and member_count.count >= max_total:
            raise HTTPException(status_code=400, detail="This campaign is full.")

        # Add as player
        supabase.table("campaign_members").insert(
            {
                "campaign_id": campaign_id,
                "user_id": user_id,
                "role": "player",
            }
        ).execute()

        return {
            "message": "Welcome to the adventure!",
            "campaign_id": campaign_id,
            "campaign_name": campaign.data["name"],
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
