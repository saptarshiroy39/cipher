from collections import Counter

from app.services._helper import COMMON_BIGRAMS, chi_squared_counts
from app.services.vigenere._helper import shift_text


def get_top_key_lengths(cipher_alpha: str, max_key_len: int = 20, top_n: int = 3) -> list[int]:
    ic_scores: dict[int, float] = {}
    for key_len in range(1, max_key_len + 1):
        ic_total = 0.0
        for i in range(key_len):
            subseq = cipher_alpha[i::key_len]
            n = len(subseq)
            if n < 2:
                continue
            freq = Counter(subseq)
            ic_total += sum(f * (f - 1) for f in freq.values()) / (n * (n - 1))
        ic_scores[key_len] = ic_total / key_len
    return sorted(ic_scores, key=ic_scores.get, reverse=True)[:top_n]


def score_plaintext(text: str) -> int:
    text = text.upper()
    return sum(text.count(bg) for bg in COMMON_BIGRAMS)


def reduce_key(key: str) -> str:
    for length in range(1, len(key) + 1):
        if len(key) % length == 0:
            pattern = key[:length]
            if pattern * (len(key) // length) == key:
                return pattern
    return key


def vigenere_attack(ciphertext: str, progress_callback=None) -> dict:
    cipher_alpha = "".join(c for c in ciphertext.upper() if c.isascii() and c.isalpha())
    if not cipher_alpha:
        return {"guessed_key": "", "guessed_plaintext": ""}

    top_lengths = get_top_key_lengths(cipher_alpha)
    total_shifts = sum(length * 26 for length in top_lengths)
    shifts_tested = 0

    if progress_callback:
        progress_callback(0, total_shifts, "Finding key lengths...")

    best_key = ""
    best_text = ""
    best_score = -1

    for length in top_lengths:
        if progress_callback:
            progress_callback(shifts_tested, total_shifts, f"Trying key length {length}...")

        key_chars: list[str] = []
        for i in range(length):
            subseq = cipher_alpha[i::length]
            n = len(subseq)
            counts = [0] * 26
            for c in subseq:
                counts[ord(c) - 65] += 1

            best_shift = 0
            best_chi_sq = float("inf")
            for shift in range(26):
                shifts_tested += 1
                if progress_callback and shifts_tested % 5 == 0:
                    progress_callback(shifts_tested, total_shifts, f"Testing key length {length} (Shift {shift + 1}/26)...")

                shifted_counts = {chr(k + 65): counts[(k + shift) % 26] for k in range(26)}
                chi_sq = chi_squared_counts(shifted_counts, n)
                if chi_sq < best_chi_sq:
                    best_chi_sq = chi_sq
                    best_shift = shift

            key_chars.append(chr(best_shift + 65))

        candidate_key = "".join(key_chars)
        candidate_text = shift_text(ciphertext, candidate_key, -1)
        english_score = score_plaintext("".join(c for c in candidate_text if c.isascii() and c.isalpha()))

        if english_score > best_score:
            best_score = english_score
            best_key = candidate_key
            best_text = candidate_text

    if progress_callback:
        progress_callback(total_shifts, total_shifts, "Complete")

    return {"guessed_key": reduce_key(best_key), "guessed_plaintext": best_text}
