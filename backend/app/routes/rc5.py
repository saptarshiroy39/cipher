from typing import Annotated, Literal

from fastapi import APIRouter, Form
from pydantic import BeforeValidator

from app.routes._helpers import FileUpload, KeyForm, read_file
from app.services.rc5.decrypt import decrypt as rc5_decrypt
from app.services.rc5.encrypt import encrypt as rc5_encrypt
from app.services.rc5.key import generate_key as rc5_generate_key

router = APIRouter(prefix="/rc5", tags=["RC5"])

WordSizeForm = Annotated[Literal[16, 32, 64], BeforeValidator(int), Form()]
RoundsForm = Annotated[int, Form(ge=0, le=255)]


@router.get("/key")
async def rc5_key_route(b: int = 16):
    return {"key": rc5_generate_key(b)}


@router.post("/encrypt")
async def rc5_encrypt_route(file: FileUpload, key: KeyForm, w: WordSizeForm = 32, r: RoundsForm = 12):
    return rc5_encrypt(await read_file(file), key, w, r)


@router.post("/decrypt")
async def rc5_decrypt_route(file: FileUpload, key: KeyForm, w: WordSizeForm = 32, r: RoundsForm = 12):
    return rc5_decrypt(await read_file(file), key, w, r)
