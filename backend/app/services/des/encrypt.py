import base64

from Crypto.Cipher import DES
from Crypto.Util.Padding import pad


def encrypt(plaintext: str, hex_key: str) -> dict:
    key_bytes = bytes.fromhex(hex_key)
    if len(key_bytes) != 8:
        raise ValueError("Key must be exactly 16 hex characters (8 bytes).")

    cipher = DES.new(key_bytes, DES.MODE_ECB)
    ciphertext = cipher.encrypt(pad(plaintext.encode("utf-8"), DES.block_size))
    return {"key": hex_key, "ciphertext": base64.b64encode(ciphertext).decode("utf-8")}
