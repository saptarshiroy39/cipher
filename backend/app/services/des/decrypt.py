import base64

from Crypto.Cipher import DES
from Crypto.Util.Padding import unpad


def decrypt(b64_ciphertext: str, hex_key: str) -> dict:
    key_bytes = bytes.fromhex(hex_key)
    cipher = DES.new(key_bytes, DES.MODE_ECB)
    plaintext_bytes = unpad(cipher.decrypt(base64.b64decode(b64_ciphertext)), DES.block_size)
    return {"key": hex_key, "plaintext": plaintext_bytes.decode("utf-8")}
