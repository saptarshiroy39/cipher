ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"


def substitute(text: str, mapping: dict[str, str]) -> str:
    return "".join(
        mapping[ch] if ch.isascii() and ch.isupper()
        else mapping[ch.upper()].lower() if ch.isascii() and ch.islower()
        else ch
        for ch in text
    )
