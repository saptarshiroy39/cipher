from fastapi import APIRouter

from app.routes._helpers import FileUpload, KeyForm, read_file
from app.services.playfair.decrypt import decrypt as playfair_decrypt
from app.services.playfair.encrypt import encrypt as playfair_encrypt
from app.services.playfair.key import generate_key as playfair_generate_key

router = APIRouter(prefix="/playfair", tags=["Playfair Cipher (8x8)"])


@router.get("/key")
async def playfair_key_route():
    return {"key": playfair_generate_key()}


@router.post("/encrypt")
async def playfair_encrypt_route(file: FileUpload, key: KeyForm):
    return playfair_encrypt(await read_file(file), key)


@router.post("/decrypt")
async def playfair_decrypt_route(file: FileUpload, key: KeyForm):
    return playfair_decrypt(await read_file(file), key)
