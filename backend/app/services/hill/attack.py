import itertools
import math

from app.services._helper import COMMON_BIGRAMS, COMMON_TRIGRAMS, chi_squared
from app.services.hill.decrypt import decrypt


def score_text(text: str) -> float:
    s = -chi_squared(text)
    s += 3 * sum(text[i : i + 2] in COMMON_BIGRAMS for i in range(len(text) - 1))
    s += 5 * sum(text[i : i + 3] in COMMON_TRIGRAMS for i in range(len(text) - 2))
    return s


def hill_attack(ciphertext: str, progress_callback=None) -> dict:
    cipher_nums = [ord(ch) - 65 for ch in ciphertext.upper() if ch.isascii() and ch.isalpha()]
    sample_len = min(200, len(cipher_nums))

    best_score = float("-inf")
    best_key = None
    total_iters = 26**4
    report_interval = max(total_iters // 200, 1)

    for iter_count, (a, b, c, d) in enumerate(itertools.product(range(26), repeat=4), start=1):
        if progress_callback and iter_count % report_interval == 0:
            progress_callback(iter_count, total_iters, f"Testing matrix [[{a}, {b}], [{c}, {d}]]...")

        det = (a * d - b * c) % 26
        if math.gcd(det, 26) != 1:
            continue

        det_inv = pow(det, -1, 26)
        inv00, inv01 = (d * det_inv) % 26, (-b * det_inv) % 26
        inv10, inv11 = (-c * det_inv) % 26, (a * det_inv) % 26

        chars: list[str] = []
        for i in range(0, sample_len - 1, 2):
            c0, c1 = cipher_nums[i], cipher_nums[i + 1]
            chars.append(chr((inv00 * c0 + inv01 * c1) % 26 + 65))
            chars.append(chr((inv10 * c0 + inv11 * c1) % 26 + 65))

        score = score_text("".join(chars))
        if score > best_score:
            best_score = score
            best_key = [[a, b], [c, d]]

    if best_key:
        key_data = {"size": 2, "matrix": best_key}
        full_plaintext = decrypt(ciphertext, key_data)
        if progress_callback:
            progress_callback(total_iters, total_iters, "Complete")
        return {"guessed_key": key_data, "guessed_plaintext": full_plaintext["plaintext"]}

    return {"guessed_key": None, "guessed_plaintext": None}
