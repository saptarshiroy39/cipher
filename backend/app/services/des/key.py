import os


def generate_key() -> str:
    return os.urandom(8).hex()
