from app.services.caesar._helper import shift_text


def caesar_encrypt(plaintext: str, key: int) -> dict:
    return {"key": key, "ciphertext": shift_text(plaintext, key)}
