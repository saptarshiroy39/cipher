from collections.abc import AsyncIterable
from typing import Annotated

from fastapi import APIRouter, Form
from fastapi.sse import EventSourceResponse

from app.routes._helpers import AttackEvent, FileUpload, read_file, stream_attack
from app.services.caesar.attack import caesar_attack
from app.services.caesar.decrypt import caesar_decrypt
from app.services.caesar.encrypt import caesar_encrypt
from app.services.caesar.key import generate_key as caesar_generate_key

router = APIRouter(prefix="/caesar", tags=["Caesar Cipher"])


@router.get("/key")
async def caesar_key_route():
    return {"key": caesar_generate_key()}


@router.post("/encrypt")
async def caesar_encrypt_route(file: FileUpload, key: Annotated[int, Form()]):
    return caesar_encrypt(await read_file(file), key)


@router.post("/decrypt")
async def caesar_decrypt_route(file: FileUpload, key: Annotated[int, Form()]):
    return caesar_decrypt(await read_file(file), key)


@router.post("/attack")
async def caesar_attack_route(file: FileUpload):
    return caesar_attack(await read_file(file))


@router.post("/attack/stream", response_class=EventSourceResponse)
async def caesar_attack_stream(file: FileUpload) -> AsyncIterable[AttackEvent]:
    async for event in stream_attack(caesar_attack, file):
        yield event
