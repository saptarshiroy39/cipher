def shift_text(text: str, key: str, sign: int) -> str:
    shifts = [ord(k) - 65 for k in key.upper()]
    key_len = len(shifts)
    result: list[str] = []
    key_index = 0
    for ch in text:
        if ch.isascii() and ch.isalpha():
            base = 65 if ch.isupper() else 97
            shift = shifts[key_index % key_len] * sign
            result.append(chr((ord(ch) - base + shift) % 26 + base))
            key_index += 1
        else:
            result.append(ch)
    return "".join(result)
