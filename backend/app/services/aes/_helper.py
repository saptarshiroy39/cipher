def parse_key(hex_key: str) -> bytes:
    key_bytes = bytes.fromhex(hex_key)
    if len(key_bytes) not in (16, 24, 32):
        raise ValueError("Key must be 16, 24, or 32 bytes (32, 48, or 64 hex chars).")
    return key_bytes
