import asyncio
from collections.abc import AsyncIterable
from typing import Annotated, Literal

from fastapi import APIRouter, Form
from fastapi.sse import EventSourceResponse
from pydantic import BaseModel, Json

from app.routes._helpers import AttackEvent, FileUpload, read_file, stream_attack
from app.services.hill.attack import hill_attack
from app.services.hill.decrypt import decrypt as hill_decrypt
from app.services.hill.encrypt import encrypt as hill_encrypt
from app.services.hill.key import generate_key as hill_generate_key

router = APIRouter(prefix="/hill", tags=["Hill Cipher (2x2)"])


class HillKey(BaseModel):
    size: Literal[2] = 2
    matrix: list[list[int]]


HillKeyForm = Annotated[Json[HillKey], Form()]


@router.get("/key")
async def hill_key_route():
    return hill_generate_key()


@router.post("/encrypt")
async def hill_encrypt_route(file: FileUpload, key: HillKeyForm):
    return hill_encrypt(await read_file(file), key.model_dump())


@router.post("/decrypt")
async def hill_decrypt_route(file: FileUpload, key: HillKeyForm):
    return hill_decrypt(await read_file(file), key.model_dump())


@router.post("/attack")
async def hill_attack_route(file: FileUpload):
    return await asyncio.to_thread(hill_attack, await read_file(file))


@router.post("/attack/stream", response_class=EventSourceResponse)
async def hill_attack_stream(file: FileUpload) -> AsyncIterable[AttackEvent]:
    async for event in stream_attack(hill_attack, file):
        yield event
