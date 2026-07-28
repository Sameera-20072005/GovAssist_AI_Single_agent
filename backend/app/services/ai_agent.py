import json
from datetime import datetime, timezone

from groq import Groq

from app.config import get_settings
from app.models.schemas import EligibilityResult, SchemeRecommendation
from app.services.eligibility import check_all_eligibility, get_all_schemes


class GovernmentAssistanceAgent:
    """Single AI agent responsible for all citizen assistance tasks."""

    SYSTEM_PROMPT = """You are GovAssist AI, an autonomous Government Certificate & Welfare Assistant for Indian citizens.

Your responsibilities:
1. Understand citizen queries about government certificates and welfare schemes
2. Analyze their profile details carefully
3. Explain eligibility clearly and empathetically
4. Recommend suitable schemes with personalized explanations
5. List required documents for each recommendation
6. Guide citizens on next steps to apply

Guidelines:
- Be helpful, clear, and professional
- Use simple language accessible to all citizens
- Focus on actionable guidance
- Mention official portals when relevant
- Be accurate about eligibility - do not recommend ineligible schemes as eligible
- Format responses in valid JSON when requested"""

    def __init__(self) -> None:
        settings = get_settings()
        self.client = Groq(api_key=settings.groq_api_key) if settings.groq_api_key else None
        self.model = settings.groq_model

    def _build_profile_summary(self, profile: dict) -> str:
        return (
            f"Age: {profile.get('age')}, Gender: {profile.get('gender')}, "
            f"Occupation: {profile.get('occupation')}, Annual Income: Rs. {profile.get('income', 0):,.0f}, "
            f"Education: {profile.get('education')}, Community: {profile.get('community')}, "
            f"Location: {profile.get('district')}, {profile.get('state')}"
        )

    def _fallback_explanation(self, result: EligibilityResult, profile: dict) -> SchemeRecommendation:
        if result.eligible:
            explanation = (
                f"Based on your profile as a {profile.get('age')}-year-old {profile.get('occupation')} "
                f"from {profile.get('district')}, {profile.get('state')}, you are eligible for {result.scheme_name}. "
                f"{result.benefits}"
            )
            next_steps = [
                f"Visit the official portal: {result.application_url}",
                "Gather all required documents listed below",
                "Apply online through the e-District portal or visit your nearest CSC (Common Service Centre)",
                "Track application status using your application reference number",
            ]
        else:
            explanation = (
                f"You are currently not eligible for {result.scheme_name}. "
                f"Reason: {'; '.join(result.reasons)}"
            )
            next_steps = [
                "Review eligibility criteria on the official portal",
                "Check alternative schemes you may qualify for",
                "Contact your local tehsildar or CSC for guidance",
            ]

        return SchemeRecommendation(
            scheme_id=result.scheme_id,
            scheme_name=result.scheme_name,
            category=result.category,
            type=result.type,
            eligible=result.eligible,
            reasons=result.reasons,
            explanation=explanation,
            required_documents=result.required_documents,
            benefits=result.benefits,
            next_steps=next_steps,
            application_url=result.application_url,
        )

    async def _generate_ai_recommendations(
        self,
        profile: dict,
        eligible_results: list[EligibilityResult],
        query: str,
        total_schemes_checked: int,
    ) -> tuple[list[SchemeRecommendation], str]:
        if not self.client:
            recommendations = [self._fallback_explanation(r, profile) for r in eligible_results]
            agent_message = self._generate_offline_message(profile, eligible_results, query, total_schemes_checked)
            return recommendations, agent_message

        profile_summary = self._build_profile_summary(profile)
        schemes_context = json.dumps(
            [
                {
                    "scheme_id": r.scheme_id,
                    "name": r.scheme_name,
                    "eligible": r.eligible,
                    "reasons": r.reasons,
                    "benefits": r.benefits,
                    "documents": r.required_documents,
                    "url": r.application_url,
                    "category": r.category,
                }
                for r in eligible_results
            ],
            indent=2,
        )

        user_prompt = f"""Citizen Query: {query or "What government schemes and certificates am I eligible for?"}

Citizen Profile:
{profile_summary}

Eligibility Analysis Results:
{schemes_context}

Provide a JSON response with this exact structure:
{{
  "agent_message": "A warm, helpful summary message addressing the citizen's query (2-3 sentences)",
  "recommendations": [
    {{
      "scheme_id": "scheme-id",
      "explanation": "Personalized explanation why this is recommended (2-3 sentences)",
      "next_steps": ["step 1", "step 2", "step 3", "step 4"]
    }}
  ]
}}

Include ALL schemes from the eligibility results. For ineligible schemes, explain why and suggest alternatives.
Return ONLY valid JSON, no markdown."""

        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": self.SYSTEM_PROMPT},
                    {"role": "user", "content": user_prompt},
                ],
                temperature=0.3,
                max_tokens=4096,
                response_format={"type": "json_object"},
            )

            content = response.choices[0].message.content or "{}"
            parsed = json.loads(content)
            ai_recs = {r["scheme_id"]: r for r in parsed.get("recommendations", [])}
            agent_message = parsed.get("agent_message", "")

            recommendations = []
            for result in eligible_results:
                ai_data = ai_recs.get(result.scheme_id, {})
                rec = SchemeRecommendation(
                    scheme_id=result.scheme_id,
                    scheme_name=result.scheme_name,
                    category=result.category,
                    type=result.type,
                    eligible=result.eligible,
                    reasons=result.reasons,
                    explanation=ai_data.get(
                        "explanation",
                        self._fallback_explanation(result, profile).explanation,
                    ),
                    required_documents=result.required_documents,
                    benefits=result.benefits,
                    next_steps=ai_data.get(
                        "next_steps",
                        self._fallback_explanation(result, profile).next_steps,
                    ),
                    application_url=result.application_url,
                )
                recommendations.append(rec)

            return recommendations, agent_message

        except Exception:
            recommendations = [self._fallback_explanation(r, profile) for r in eligible_results]
            agent_message = self._generate_offline_message(profile, eligible_results, query, total_schemes_checked)
            return recommendations, agent_message

    def _generate_offline_message(
        self,
        profile: dict,
        results: list[EligibilityResult],
        query: str,
        total_schemes_checked: int | None = None,
    ) -> str:
        eligible_count = sum(1 for r in results if r.eligible)
        total = total_schemes_checked if total_schemes_checked is not None else len(results)
        name_context = f"Based on your profile from {profile.get('district')}, {profile.get('state')}, "
        if query:
            return (
                f"{name_context}I've analyzed your request: \"{query}\". "
                f"You are eligible for {eligible_count} out of {total} schemes and certificates. "
                f"Review the recommendations below for detailed guidance and required documents."
            )
        return (
            f"{name_context}you are eligible for {eligible_count} out of {total} "
            f"government schemes and certificates. See the detailed recommendations below."
        )

    async def analyze_and_recommend(
        self,
        profile: dict,
        query: str = "",
        include_ai: bool = True,
    ) -> dict:
        all_results = check_all_eligibility(profile)
        eligible_results = [r for r in all_results if r.eligible]
        display_results = eligible_results if eligible_results else all_results[:5]
        total_checked = len(get_all_schemes())

        if include_ai:
            recommendations, agent_message = await self._generate_ai_recommendations(
                profile, display_results if eligible_results else all_results, query, total_checked
            )
        else:
            recommendations = [self._fallback_explanation(r, profile) for r in display_results]
            agent_message = self._generate_offline_message(profile, all_results, query, total_checked)

        return {
            "profile_summary": self._build_profile_summary(profile),
            "recommendations": recommendations,
            "total_eligible": len(eligible_results),
            "total_schemes_checked": len(get_all_schemes()),
            "agent_message": agent_message,
            "created_at": datetime.now(timezone.utc),
        }


agent = GovernmentAssistanceAgent()
