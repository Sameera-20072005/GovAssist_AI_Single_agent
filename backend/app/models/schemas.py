from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class ProfileCreate(BaseModel):
    age: int = Field(..., ge=1, le=120)
    gender: str
    occupation: str
    income: float = Field(..., ge=0)
    education: str
    community: str
    state: str
    district: str


class ProfileResponse(ProfileCreate):
    user_id: str
    created_at: datetime
    updated_at: datetime


class SchemeDocument(BaseModel):
    name: str
    description: str
    category: str
    type: str
    eligibility_rules: dict
    required_documents: list[str]
    benefits: str
    application_url: str
    state_specific: bool = False
    applicable_states: list[str] = []


class EligibilityResult(BaseModel):
    scheme_id: str
    scheme_name: str
    eligible: bool
    reasons: list[str]
    required_documents: list[str]
    benefits: str
    application_url: str
    category: str
    type: str


class RecommendationRequest(BaseModel):
    query: str = ""
    include_ai_explanation: bool = True


class SchemeRecommendation(BaseModel):
    scheme_id: str
    scheme_name: str
    category: str
    type: str
    eligible: bool
    reasons: list[str]
    explanation: str
    required_documents: list[str]
    benefits: str
    next_steps: list[str]
    application_url: str


class RecommendationResponse(BaseModel):
    user_id: str
    query: str
    profile_summary: str
    recommendations: list[SchemeRecommendation]
    total_eligible: int
    total_schemes_checked: int
    agent_message: str
    created_at: datetime


class RecommendationHistoryItem(BaseModel):
    id: str
    user_id: str
    query: str
    total_eligible: int
    recommendations: list[SchemeRecommendation]
    created_at: datetime


class HealthResponse(BaseModel):
    status: str
    environment: str
    database: str
