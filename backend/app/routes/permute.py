import asyncio
from collections.abc import AsyncIterable

from fastapi import APIRouter
from fastapi.sse import EventSourceResponse

from app.routes._helpers import AttackEvent, FileUpload, KeyForm, read_file, stream_attack
from app.services.permute.attack import frequency_attack
from app.services.permute.decrypt import decrypt as permute_decrypt
from app.services.permute.encrypt import encrypt as permute_encrypt
from app.services.permute.key import generate_key as permute_generate_key

router = APIRouter(prefix="/permute", tags=["Permutation Cipher"])


@router.get("/key")
async def permute_key_route():
    return {"key": permute_generate_key()}


@router.post("/encrypt")
async def permute_encrypt_route(file: FileUpload, key: KeyForm):
    return permute_encrypt(await read_file(file), key)


@router.post("/decrypt")
async def permute_decrypt_route(file: FileUpload, key: KeyForm):
    return permute_decrypt(await read_file(file), key)


@router.post("/attack")
async def permute_attack_route(file: FileUpload):
    return await asyncio.to_thread(frequency_attack, await read_file(file))


@router.post("/attack/stream", response_class=EventSourceResponse)
async def permute_attack_stream(file: FileUpload) -> AsyncIterable[AttackEvent]:
    async for event in stream_attack(frequency_attack, file):
        yield event
