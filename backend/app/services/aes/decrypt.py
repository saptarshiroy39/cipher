import base64

from Crypto.Cipher import AES
from Crypto.Util.Padding import unpad

from app.services.aes._helper import parse_key


def decrypt(b64_ciphertext: str, hex_key: str) -> dict:
    key_bytes = parse_key(hex_key)
    combined = base64.b64decode(b64_ciphertext)
    cipher = AES.new(key_bytes, AES.MODE_CBC, combined[:16])
    plaintext_bytes = unpad(cipher.decrypt(combined[16:]), AES.block_size)
    return {"key": hex_key, "plaintext": plaintext_bytes.decode("utf-8")}
