from collections import Counter
from collections.abc import Mapping

ENGLISH_FREQ: frozendict[str, float] = frozendict({
    "A": 8.167, "B": 1.492, "C": 2.782, "D": 4.253, "E": 12.702,
    "F": 2.228, "G": 2.015, "H": 6.094, "I": 6.966, "J": 0.153,
    "K": 0.772, "L": 4.025, "M": 2.406, "N": 6.749, "O": 7.507,
    "P": 1.929, "Q": 0.095, "R": 5.987, "S": 6.327, "T": 9.056,
    "U": 2.758, "V": 0.978, "W": 2.360, "X": 0.150, "Y": 1.974,
    "Z": 0.074,
})

COMMON_BIGRAMS: frozenset[str] = frozenset({
    "TH", "HE", "IN", "ER", "AN", "RE", "ON", "EN", "AT", "ND",
    "TI", "ES", "OR", "TE", "OF", "ED", "IS", "IT", "AL", "AR",
    "ST", "TO", "NT", "NG", "SE", "HA", "AS", "OU", "IO", "LE",
})

COMMON_TRIGRAMS: frozenset[str] = frozenset({
    "THE", "AND", "ING", "HER", "HAT", "HIS", "THA", "ERE", "FOR",
    "ENT", "ION", "TER", "WAS", "YOU", "ITH", "VER", "ALL", "WIT",
})


def chi_squared_counts(counts: Mapping[str, int], total: int) -> float:
    if not total:
        return float("inf")
    return sum((counts.get(c, 0) - (p / 100 * total)) ** 2 / (p / 100 * total) for c, p in ENGLISH_FREQ.items())


def chi_squared(text: str) -> float:
    letters = [c.upper() for c in text if c.isascii() and c.isalpha()]
    return chi_squared_counts(Counter(letters), len(letters))
