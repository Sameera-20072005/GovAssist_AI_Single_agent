from datetime import datetime, timezone
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException

from app.auth import get_current_user_id
from app.database import get_database
from app.models.schemas import (
    ProfileCreate,
    ProfileResponse,
    RecommendationRequest,
    RecommendationResponse,
    RecommendationHistoryItem,
    EligibilityResult,
)
from app.services.ai_agent import agent
from app.services.eligibility import check_all_eligibility, get_all_schemes, get_scheme_by_id

router = APIRouter(prefix="/api", tags=["api"])


def _serialize_doc(doc: dict) -> dict:
    if doc and "_id" in doc:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
    return doc


@router.get("/schemes")
async def list_schemes():
    return {"schemes": get_all_schemes(), "total": len(get_all_schemes())}


@router.get("/schemes/{scheme_id}")
async def get_scheme(scheme_id: str):
    scheme = get_scheme_by_id(scheme_id)
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")
    return scheme


@router.get("/profile", response_model=ProfileResponse)
async def get_profile(user_id: str = Depends(get_current_user_id)):
    db = get_database()
    profile = await db.profiles.find_one({"user_id": user_id})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found. Please complete your profile.")
    return ProfileResponse(**profile)


@router.post("/profile", response_model=ProfileResponse)
async def upsert_profile(
    data: ProfileCreate,
    user_id: str = Depends(get_current_user_id),
):
    db = get_database()
    now = datetime.now(timezone.utc)
    profile_data = {
        "user_id": user_id,
        **data.model_dump(),
        "updated_at": now,
    }

    existing = await db.profiles.find_one({"user_id": user_id})
    if existing:
        await db.profiles.update_one({"user_id": user_id}, {"$set": profile_data})
    else:
        profile_data["created_at"] = now
        await db.profiles.insert_one(profile_data)

    profile = await db.profiles.find_one({"user_id": user_id})
    return ProfileResponse(**profile)


@router.post("/eligibility/check")
async def check_eligibility(
    user_id: str = Depends(get_current_user_id),
) -> dict:
    db = get_database()
    profile = await db.profiles.find_one({"user_id": user_id})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    results = check_all_eligibility(profile)
    eligible = [r for r in results if r.eligible]
    return {
        "results": results,
        "total_checked": len(results),
        "total_eligible": len(eligible),
    }


@router.post("/recommendations", response_model=RecommendationResponse)
async def get_recommendations(
    request: RecommendationRequest,
    user_id: str = Depends(get_current_user_id),
):
    db = get_database()
    profile = await db.profiles.find_one({"user_id": user_id})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found. Please complete your profile first.")

    result = await agent.analyze_and_recommend(
        profile=profile,
        query=request.query,
        include_ai=request.include_ai_explanation,
    )

    history_doc = {
        "user_id": user_id,
        "query": request.query,
        "profile_summary": result["profile_summary"],
        "recommendations": [r.model_dump() for r in result["recommendations"]],
        "total_eligible": result["total_eligible"],
        "total_schemes_checked": result["total_schemes_checked"],
        "agent_message": result["agent_message"],
        "created_at": result["created_at"],
    }
    insert_result = await db.recommendation_history.insert_one(history_doc)

    return RecommendationResponse(
        user_id=user_id,
        query=request.query,
        profile_summary=result["profile_summary"],
        recommendations=result["recommendations"],
        total_eligible=result["total_eligible"],
        total_schemes_checked=result["total_schemes_checked"],
        agent_message=result["agent_message"],
        created_at=result["created_at"],
    )


@router.get("/recommendations/history")
async def get_recommendation_history(
    user_id: str = Depends(get_current_user_id),
    limit: int = 20,
):
    db = get_database()
    cursor = db.recommendation_history.find({"user_id": user_id}).sort("created_at", -1).limit(limit)
    history = []
    async for doc in cursor:
        history.append(
            RecommendationHistoryItem(
                id=str(doc["_id"]),
                user_id=doc["user_id"],
                query=doc.get("query", ""),
                total_eligible=doc.get("total_eligible", 0),
                recommendations=doc.get("recommendations", []),
                created_at=doc.get("created_at"),
            )
        )
    return {"history": history, "total": len(history)}


@router.get("/recommendations/history/{history_id}")
async def get_recommendation_detail(
    history_id: str,
    user_id: str = Depends(get_current_user_id),
):
    db = get_database()
    try:
        query_id: object = ObjectId(history_id)
    except Exception:
        query_id = history_id

    doc = await db.recommendation_history.find_one(
        {"_id": query_id, "user_id": user_id}
    )
    if not doc:
        doc = await db.recommendation_history.find_one(
            {"_id": history_id, "user_id": user_id}
        )

    if not doc:
        raise HTTPException(status_code=404, detail="Recommendation not found")

    return RecommendationHistoryItem(
        id=str(doc["_id"]),
        user_id=doc["user_id"],
        query=doc.get("query", ""),
        total_eligible=doc.get("total_eligible", 0),
        recommendations=doc.get("recommendations", []),
        created_at=doc.get("created_at"),
    )
