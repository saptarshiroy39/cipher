from collections import Counter

ROWS = [
    ["A", "F", "K", "P", "U", "1", "6"],
    ["B", "G", "L", "Q", "V", "2", "7"],
    ["C", "H", "M", "R", "W", "3", "8"],
    ["D", "I", "N", "S", "X", "4", "9"],
    ["E", "J", "O", "T", "Y", "5", "0"],
]


def fast_ratio(seq1, seq2, lookahead: int = 10) -> float:
    if not seq1 and not seq2:
        return 1.0
    if not seq1 or not seq2:
        return 0.0

    i = j = matches = 0
    n1, n2 = len(seq1), len(seq2)

    while i < n1 and j < n2:
        if seq1[i] == seq2[j]:
            matches += 1
            i += 1
            j += 1
        else:
            found = False
            for k in range(1, lookahead + 1):
                if i + k < n1 and seq1[i + k] == seq2[j]:
                    i += k
                    found = True
                    break
                if j + k < n2 and seq1[i] == seq2[j + k]:
                    j += k
                    found = True
                    break
            if not found:
                i += 1
                j += 1

    return (2.0 * matches) / (n1 + n2)


def _grid_table(fmt, width: int) -> str:
    lines = ["".join(fmt(c).ljust(width) for c in row) for row in ROWS]
    lines.append(" " * (width * 4) + fmt("Z"))
    return "\n".join(lines)


def _seq_match_pct(seq_a, seq_b) -> float:
    if not seq_a and not seq_b:
        return 1.0
    if not seq_a or not seq_b:
        return 0.0
    return sum(x == y for x, y in zip(seq_a, seq_b)) / min(len(seq_a), len(seq_b))


def compare(original: str, recovered: str) -> str:
    original = original.upper()
    recovered = recovered.upper()

    overall_pct = fast_ratio(original, recovered)

    alpha_orig = [x for x in original if x.isalpha()]
    alpha_recv = [x for x in recovered if x.isalpha()]
    alpha_pct = fast_ratio(alpha_orig, alpha_recv)

    non_alpha_orig = [x for x in original if not x.isalpha()]
    non_alpha_recv = [x for x in recovered if not x.isalpha()]
    non_alpha_pct = fast_ratio(non_alpha_orig, non_alpha_recv)

    word_a, word_b = original.split(), recovered.split()
    line_a, line_b = original.splitlines(), recovered.splitlines()
    word_pct = _seq_match_pct(word_a, word_b)
    line_pct = _seq_match_pct(line_a, line_b)

    length_diff = len(recovered) - len(original)
    length_pct = 1.0 - (abs(length_diff) / max(len(original), len(recovered), 1))

    score = (
        overall_pct * 0.25
        + alpha_pct * 0.25
        + non_alpha_pct * 0.05
        + word_pct * 0.20
        + line_pct * 0.10
        + length_pct * 0.15
    )

    if score >= 0.99:
        verdict = "PERFECT"
    elif score >= 0.95:
        verdict = "NEAR PERFECT"
    elif score >= 0.85:
        verdict = "NEAR MATCH"
    elif score >= 0.60:
        verdict = "PARTIAL MATCH"
    elif score >= 0.30:
        verdict = "WEAK MATCH"
    else:
        verdict = "FAILED"

    report = [
        "======== COMPARISON REPORT ========\n",
        f"VERDICT: {verdict}\n",
        f"Original File Length: {len(original)}",
        f"Decrypted File Length: {len(recovered)}",
        f"Length difference: {'+' + str(length_diff) if length_diff > 0 else str(length_diff)}\n",
        f"Overall accuracy: {overall_pct * 100:.2f}%",
        f"Alphabet accuracy: {alpha_pct * 100:.2f}%" if alpha_orig else "Alphabet accuracy: N/A",
        f"Non-alpha accuracy: {non_alpha_pct * 100:.2f}%" if non_alpha_orig else "Non-alpha accuracy: N/A",
    ]

    if word_a and word_b:
        report.append(f"\nWord accuracy: {word_pct * 100:.2f}%")
    if line_a and line_b:
        report.append(f"Line accuracy: {line_pct * 100:.2f}%")

    freq_a = Counter(c for c in original if c.isascii() and c.isalnum())
    freq_b = Counter(c for c in recovered if c.isascii() and c.isalnum())
    total_a = sum(freq_a.values())
    total_b = sum(freq_b.values())

    def fmt_diff(c: str) -> str:
        pa = freq_a.get(c, 0) / total_a * 100 if total_a else 0
        pb = freq_b.get(c, 0) / total_b * 100 if total_b else 0
        return f"{c}: {pb - pa:+.2f}%"

    report.extend([
        "\nCharacter string in descending by count:",
        f"{'Original File:'.ljust(16)}{''.join(c for c, _ in freq_a.most_common())}",
        f"{'Decrypted File:'.ljust(16)}{''.join(c for c, _ in freq_b.most_common())}",
        "\nCharacter frequency diff:",
        _grid_table(fmt_diff, 16),
        "\nCharacter Count in Original File:",
        _grid_table(lambda c: f"{c}: {freq_a.get(c, 0)}", 12),
        "\nCharacter Count in Decrypted File:",
        _grid_table(lambda c: f"{c}: {freq_b.get(c, 0)}", 12),
    ])

    return "\n".join(report)
