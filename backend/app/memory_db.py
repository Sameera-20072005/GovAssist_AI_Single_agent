from datetime import datetime, timezone
from typing import Any


class InMemoryCollection:
    def __init__(self) -> None:
        self._docs: list[dict[str, Any]] = []
        self._counter = 0

    async def find_one(self, query: dict) -> dict | None:
        for doc in self._docs:
            if all(doc.get(k) == v for k, v in query.items()):
                return doc.copy()
        return None

    async def insert_one(self, doc: dict) -> Any:
        self._counter += 1
        stored = doc.copy()
        stored["_id"] = f"mem_{self._counter}"
        if "created_at" not in stored:
            stored["created_at"] = datetime.now(timezone.utc)
        self._docs.append(stored)

        class Result:
            inserted_id = stored["_id"]

        return Result()

    async def update_one(self, query: dict, update: dict) -> None:
        for i, doc in enumerate(self._docs):
            if all(doc.get(k) == v for k, v in query.items()):
                if "$set" in update:
                    self._docs[i] = {**doc, **update["$set"]}
                return

    def find(self, query: dict):
        return InMemoryCursor(
            [doc.copy() for doc in self._docs if all(doc.get(k) == v for k, v in query.items())]
        )


class InMemoryCursor:
    def __init__(self, docs: list[dict]) -> None:
        self._docs = docs
        self._sort_key: str | None = None
        self._sort_dir = -1
        self._limit: int | None = None

    def sort(self, key: str, direction: int = -1):
        self._sort_key = key
        self._sort_dir = direction
        return self

    def limit(self, n: int):
        self._limit = n
        return self

    def __aiter__(self):
        docs = self._docs
        if self._sort_key:
            docs = sorted(docs, key=lambda d: d.get(self._sort_key, ""), reverse=self._sort_dir == -1)
        if self._limit:
            docs = docs[: self._limit]
        self._iter_docs = iter(docs)
        return self

    async def __anext__(self):
        return next(self._iter_docs)


class InMemoryDatabase:
    def __init__(self) -> None:
        self.profiles = InMemoryCollection()
        self.recommendation_history = InMemoryCollection()
        self.users = InMemoryCollection()
        self.schemes = InMemoryCollection()

    async def command(self, cmd: str) -> dict:
        return {"ok": 1}


_in_memory_db: InMemoryDatabase | None = None


def get_in_memory_db() -> InMemoryDatabase:
    global _in_memory_db
    if _in_memory_db is None:
        _in_memory_db = InMemoryDatabase()
    return _in_memory_db
