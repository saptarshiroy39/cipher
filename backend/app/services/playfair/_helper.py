import string

CHARS = string.ascii_uppercase + string.digits + "@#%&*()_+-={}[]:;\"'<>,.?! \n\t"


def generate_key_data(key: str) -> tuple[list[list[str]], dict[str, tuple[int, int]]]:
    seen_chars: list[str] = []
    seen_set: set[str] = set()
    for ch in key.upper() + CHARS:
        if ch in CHARS and ch not in seen_set:
            seen_chars.append(ch)
            seen_set.add(ch)
    table = [seen_chars[i * 8 : (i + 1) * 8] for i in range(8)]
    lookup = {ch: (r, c) for r, row in enumerate(table) for c, ch in enumerate(row)}
    return table, lookup
