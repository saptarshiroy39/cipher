from app.services._helper import chi_squared


def caesar_decrypt(text: str, key: int) -> str:
    return "".join(
        chr((ord(c) - 65 - key) % 26 + 65) if c.isascii() and c.isupper()
        else chr((ord(c) - 97 - key) % 26 + 97) if c.isascii() and c.islower()
        else c
        for c in text
    )


def caesar_attack(text: str, progress_callback=None) -> dict:
    if progress_callback:
        progress_callback(0, 26, "Starting attack...")

    results = []
    for k in range(26):
        score = chi_squared(caesar_decrypt(text, k))
        plaintext = caesar_decrypt(text, k)
        results.append((k, score, plaintext))
        if progress_callback:
            progress_callback(k + 1, 26, f"Testing shift {k}...")

    best_key, _, best_plaintext = min(results, key=lambda x: x[1])

    if progress_callback:
        progress_callback(26, 26, "Complete")

    return {"guessed_key": best_key, "guessed_plaintext": best_plaintext}
