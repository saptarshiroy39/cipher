from app.services.caesar._helper import shift_text


def caesar_decrypt(ciphertext: str, key: int) -> dict:
    return {"key": key, "plaintext": shift_text(ciphertext, -key)}
