from fastapi import APIRouter

from app.routes._helpers import FileUpload, KeyForm, read_file
from app.services.aes.decrypt import decrypt as aes_decrypt
from app.services.aes.encrypt import encrypt as aes_encrypt
from app.services.aes.key import generate_key as aes_generate_key

router = APIRouter(prefix="/aes", tags=["AES"])


@router.get("/key")
async def aes_key_route(bits: int = 128):
    return {"key": aes_generate_key(bits)}


@router.post("/encrypt")
async def aes_encrypt_route(file: FileUpload, key: KeyForm):
    return aes_encrypt(await read_file(file), key)


@router.post("/decrypt")
async def aes_decrypt_route(file: FileUpload, key: KeyForm):
    return aes_decrypt(await read_file(file), key)
