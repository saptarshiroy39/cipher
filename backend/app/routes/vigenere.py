import asyncio
from collections.abc import AsyncIterable

from fastapi import APIRouter
from fastapi.sse import EventSourceResponse

from app.routes._helpers import AttackEvent, FileUpload, KeyForm, read_file, stream_attack
from app.services.vigenere.attack import vigenere_attack
from app.services.vigenere.decrypt import decrypt as vigenere_decrypt
from app.services.vigenere.encrypt import encrypt as vigenere_encrypt
from app.services.vigenere.key import generate_key as vigenere_generate_key

router = APIRouter(prefix="/vigenere", tags=["Vigenère Cipher"])


@router.get("/key")
async def vigenere_key_route():
    return {"key": vigenere_generate_key()}


@router.post("/encrypt")
async def vigenere_encrypt_route(file: FileUpload, key: KeyForm):
    return vigenere_encrypt(await read_file(file), key)


@router.post("/decrypt")
async def vigenere_decrypt_route(file: FileUpload, key: KeyForm):
    return vigenere_decrypt(await read_file(file), key)


@router.post("/attack")
async def vigenere_attack_route(file: FileUpload):
    return await asyncio.to_thread(vigenere_attack, await read_file(file))


@router.post("/attack/stream", response_class=EventSourceResponse)
async def vigenere_attack_stream(file: FileUpload) -> AsyncIterable[AttackEvent]:
    async for event in stream_attack(vigenere_attack, file):
        yield event
