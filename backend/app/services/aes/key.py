import os


def generate_key(bits: int = 128) -> str:
    if bits not in (128, 192, 256):
        raise ValueError("Key size must be 128, 192, or 256 bits.")
    return os.urandom(bits // 8).hex()
