from app.services.vigenere._helper import shift_text


def decrypt(ciphertext: str, key: str) -> dict:
    key = key.upper()
    return {"key": key, "plaintext": shift_text(ciphertext, key, -1)}
