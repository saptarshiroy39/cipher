from app.services.vigenere._helper import shift_text


def encrypt(plaintext: str, key: str) -> dict:
    key = key.upper()
    return {"key": key, "ciphertext": shift_text(plaintext, key, 1)}
