from app.services.permute._helper import ALPHA, substitute


def encrypt(plaintext: str, key: str) -> dict:
    key = key.upper()
    return {"key": key, "ciphertext": substitute(plaintext, dict(zip(ALPHA, key)))}
