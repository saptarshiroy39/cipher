from fastapi import APIRouter

from app.routes._helpers import FileUpload, KeyForm, read_file
from app.services.des.decrypt import decrypt as des_decrypt
from app.services.des.encrypt import encrypt as des_encrypt
from app.services.des.key import generate_key as des_generate_key

router = APIRouter(prefix="/des", tags=["DES"])


@router.get("/key")
async def des_key_route():
    return {"key": des_generate_key()}


@router.post("/encrypt")
async def des_encrypt_route(file: FileUpload, key: KeyForm):
    return des_encrypt(await read_file(file), key)


@router.post("/decrypt")
async def des_decrypt_route(file: FileUpload, key: KeyForm):
    return des_decrypt(await read_file(file), key)
