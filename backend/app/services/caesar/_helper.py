def shift_text(text: str, shift: int) -> str:
    return "".join(
        chr((ord(c) - 65 + shift) % 26 + 65) if c.isascii() and c.isupper()
        else chr((ord(c) - 97 + shift) % 26 + 97) if c.isascii() and c.islower()
        else c
        for c in text
    )
