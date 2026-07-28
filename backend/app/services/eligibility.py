from app.data.schemes import SCHEMES
from app.models.schemas import EligibilityResult


def _matches_list(value: str, allowed: list[str]) -> bool:
    if not allowed:
        return True
    return value in allowed


def check_eligibility(profile: dict, scheme: dict) -> EligibilityResult:
    rules = scheme["eligibility_rules"]
    reasons: list[str] = []
    eligible = True

    age = profile.get("age", 0)
    if age < rules.get("min_age", 0):
        eligible = False
        reasons.append(f"Minimum age requirement is {rules['min_age']} years")
    elif age > rules.get("max_age", 120):
        eligible = False
        reasons.append(f"Maximum age limit is {rules['max_age']} years")

    max_income = rules.get("max_income")
    income = profile.get("income", 0)
    if max_income is not None and income > max_income:
        eligible = False
        reasons.append(f"Annual income exceeds limit of Rs. {max_income:,.0f}")

    if not _matches_list(profile.get("gender", ""), rules.get("genders", [])):
        eligible = False
        reasons.append(f"Scheme is limited to: {', '.join(rules['genders'])}")

    if not _matches_list(profile.get("occupation", ""), rules.get("occupations", [])):
        eligible = False
        reasons.append(f"Applicable occupations: {', '.join(rules['occupations'])}")

    if not _matches_list(profile.get("education", ""), rules.get("education_levels", [])):
        eligible = False
        reasons.append(f"Applicable education levels: {', '.join(rules['education_levels'])}")

    if not _matches_list(profile.get("community", ""), rules.get("communities", [])):
        eligible = False
        reasons.append(f"Applicable communities: {', '.join(rules['communities'])}")

    applicable_states = rules.get("states", []) or scheme.get("applicable_states", [])
    if applicable_states and profile.get("state", "") not in applicable_states:
        eligible = False
        reasons.append(f"Scheme available in: {', '.join(applicable_states)}")

    if eligible:
        reasons = [
            f"You meet the eligibility criteria for {scheme['name']}.",
            f"Your profile (age {age}, {profile.get('occupation', 'N/A')}, income Rs. {income:,.0f}) qualifies.",
        ]
        if scheme.get("state_specific"):
            reasons.append(f"Available in your state: {profile.get('state', 'N/A')}")

    return EligibilityResult(
        scheme_id=scheme["scheme_id"],
        scheme_name=scheme["name"],
        eligible=eligible,
        reasons=reasons,
        required_documents=scheme["required_documents"],
        benefits=scheme["benefits"],
        application_url=scheme["application_url"],
        category=scheme["category"],
        type=scheme["type"],
    )


def check_all_eligibility(profile: dict) -> list[EligibilityResult]:
    return [check_eligibility(profile, scheme) for scheme in SCHEMES]


def get_all_schemes() -> list[dict]:
    return SCHEMES


def get_scheme_by_id(scheme_id: str) -> dict | None:
    return next((s for s in SCHEMES if s["scheme_id"] == scheme_id), None)
