from app.services.permute._helper import ALPHA, substitute


def decrypt(ciphertext: str, key: str) -> dict:
    key = key.upper()
    return {"key": key, "plaintext": substitute(ciphertext, dict(zip(key, ALPHA)))}
