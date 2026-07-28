from fastapi import HTTPException, Header, Depends
from typing import Optional
import httpx
import jwt
from jwt import PyJWKClient

from app.config import get_settings


async def verify_clerk_token(
    authorization: Optional[str] = Header(None),
    x_user_id: Optional[str] = Header(None, alias="X-User-Id"),
) -> str:
    """Verify Clerk JWT or accept X-User-Id header for development."""
    settings = get_settings()

    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ", 1)[1]
        try:
            if settings.clerk_jwks_url:
                jwks_client = PyJWKClient(settings.clerk_jwks_url)
                signing_key = jwks_client.get_signing_key_from_jwt(token)
                payload = jwt.decode(
                    token,
                    signing_key.key,
                    algorithms=["RS256"],
                    options={"verify_aud": False},
                )
                user_id = payload.get("sub")
                if user_id:
                    return user_id
            elif settings.environment == "development":
                payload = jwt.decode(token, options={"verify_signature": False})
                user_id = payload.get("sub")
                if user_id:
                    return user_id
        except Exception:
            pass

    if x_user_id and settings.environment == "development":
        return x_user_id

    if settings.environment == "development":
        return "dev-user"

    raise HTTPException(status_code=401, detail="Unauthorized")


def get_current_user_id(user_id: str = Depends(verify_clerk_token)) -> str:
    return user_id
