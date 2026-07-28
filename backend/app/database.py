from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.config import get_settings
from app.memory_db import get_in_memory_db, InMemoryDatabase

_client: AsyncIOMotorClient | None = None
_use_memory: bool = False


async def connect_db() -> None:
    global _client, _use_memory
    settings = get_settings()
    try:
        _client = AsyncIOMotorClient(settings.mongodb_uri, serverSelectionTimeoutMS=3000)
        await _client.admin.command("ping")
        _use_memory = False
    except Exception:
        _client = None
        _use_memory = True


async def close_db() -> None:
    global _client
    if _client:
        _client.close()
        _client = None


def get_database() -> AsyncIOMotorDatabase | InMemoryDatabase:
    if _use_memory or _client is None:
        return get_in_memory_db()
    return _client.get_default_database()
