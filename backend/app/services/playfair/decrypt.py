from app.services.playfair._helper import CHARS, generate_key_data


def clean_playfair_artifacts(text: str) -> str:
    cleaned = [
        ch for i, ch in enumerate(text)
        if not (
            0 < i < len(text) - 1
            and (
                (ch == "X" and text[i - 1] == text[i + 1] != "X")
                or (ch == "Y" and text[i - 1] == text[i + 1] == "X")
            )
        )
    ]
    result = "".join(cleaned)
    if len(result) >= 2 and (
        (result.endswith("X") and result[-2] != "X")
        or (result.endswith("Y") and result[-2] == "X")
    ):
        result = result[:-1]
    return result


def decrypt_digrams(table: list[list[str]], lookup: dict[str, tuple[int, int]], ciphertext: str) -> str:
    chars = [ch for ch in ciphertext.upper() if ch in CHARS]
    if len(chars) % 2 != 0:
        raise ValueError("Playfair ciphertext must have an even number of valid characters.")
    result: list[str] = []
    for i in range(0, len(chars), 2):
        ra, ca = lookup[chars[i]]
        rb, cb = lookup[chars[i + 1]]
        if ra == rb:
            result.extend([table[ra][(ca - 1) % 8], table[rb][(cb - 1) % 8]])
        elif ca == cb:
            result.extend([table[(ra - 1) % 8][ca], table[(rb - 1) % 8][cb]])
        else:
            result.extend([table[ra][cb], table[rb][ca]])
    return "".join(result)


def decrypt(ciphertext: str, key: str, auto_clean: bool = True) -> dict:
    table, lookup = generate_key_data(key)
    raw = decrypt_digrams(table, lookup, ciphertext)
    return {"key": key, "plaintext": clean_playfair_artifacts(raw) if auto_clean else raw}
