from app.services.playfair._helper import CHARS, generate_key_data


def prepare_text(text: str) -> list[str]:
    filtered = [ch for ch in text.upper() if ch in CHARS]
    digrams: list[str] = []
    i = 0
    while i < len(filtered):
        a = filtered[i]
        b = filtered[i + 1] if i + 1 < len(filtered) else None
        if b is None or a == b:
            digrams.extend([a, "Y" if a == "X" else "X"])
            i += 1
        else:
            digrams.extend([a, b])
            i += 2
    return digrams


def encrypt_digrams(table: list[list[str]], lookup: dict[str, tuple[int, int]], digrams: list[str]) -> str:
    result: list[str] = []
    for i in range(0, len(digrams), 2):
        ra, ca = lookup[digrams[i]]
        rb, cb = lookup[digrams[i + 1]]
        if ra == rb:
            result.extend([table[ra][(ca + 1) % 8], table[rb][(cb + 1) % 8]])
        elif ca == cb:
            result.extend([table[(ra + 1) % 8][ca], table[(rb + 1) % 8][cb]])
        else:
            result.extend([table[ra][cb], table[rb][ca]])
    return "".join(result)


def encrypt(plaintext: str, key: str) -> dict:
    table, lookup = generate_key_data(key)
    return {"key": key, "ciphertext": encrypt_digrams(table, lookup, prepare_text(plaintext))}
