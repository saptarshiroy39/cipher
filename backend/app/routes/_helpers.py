import asyncio
from collections.abc import AsyncIterable, Callable
from typing import Annotated, Any

from fastapi import File, Form, HTTPException, UploadFile
from pydantic import BaseModel

from app.config import settings

FileUpload = Annotated[UploadFile, File()]
KeyForm = Annotated[str, Form()]


class AttackEvent(BaseModel):
    progress: int
    status: str
    result: dict[str, Any] | None = None
    error: str | None = None


async def read_file(file: UploadFile) -> str:
    if file.size and file.size > settings.max_file_size:
        raise HTTPException(status_code=413, detail="File too large")

    raw = await file.read()

    if len(raw) > settings.max_file_size:
        raise HTTPException(status_code=413, detail="File too large")

    try:
        return raw.decode("utf-8")
    except UnicodeDecodeError:
        return raw.decode("cp1252", errors="replace")


def get_name(file: UploadFile) -> str:
    name = file.filename or "file"
    return name.rsplit(".", 1)[0] if "." in name else name


async def stream_attack(attack_fn: Callable[..., dict[str, Any]], file: UploadFile) -> AsyncIterable[AttackEvent]:
    content = await read_file(file)
    loop = asyncio.get_running_loop()
    q: asyncio.Queue[AttackEvent | None] = asyncio.Queue()

    def on_progress(current: int, total: int, status: str) -> None:
        pct = int((current / total) * 100) if total else 0
        loop.call_soon_threadsafe(q.put_nowait, AttackEvent(progress=pct, status=status))

    async def worker() -> None:
        try:
            result = await asyncio.to_thread(attack_fn, content, progress_callback=on_progress)
            q.put_nowait(AttackEvent(progress=100, status="Complete", result=result))
        except Exception as exc:
            q.put_nowait(AttackEvent(progress=-1, status="Error", error=str(exc)))
        finally:
            q.put_nowait(None)

    task = asyncio.create_task(worker())
    try:
        while (event := await q.get()) is not None:
            yield event
    finally:
        await task
