import base64
import os

from Crypto.Cipher import AES
from Crypto.Util.Padding import pad

from app.services.aes._helper import parse_key


def encrypt(plaintext: str, hex_key: str) -> dict:
    key_bytes = parse_key(hex_key)
    iv = os.urandom(16)
    cipher = AES.new(key_bytes, AES.MODE_CBC, iv)
    ciphertext = cipher.encrypt(pad(plaintext.encode("utf-8"), AES.block_size))
    return {"key": hex_key, "ciphertext": base64.b64encode(iv + ciphertext).decode("utf-8")}
