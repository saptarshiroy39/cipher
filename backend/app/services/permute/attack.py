import random
import re
from collections import Counter

from app.services._helper import COMMON_BIGRAMS, COMMON_TRIGRAMS, ENGLISH_FREQ, chi_squared_counts
from app.services.permute._helper import ALPHA, substitute

CW_SETS = frozendict({
    1: frozenset({"A", "I"}),
    2: frozenset({"OF", "TO", "IN", "IS", "IT", "BE", "AS", "AT", "SO", "WE", "HE", "BY", "OR", "ON", "DO", "IF", "ME", "MY", "AN"}),
    3: frozenset({"THE", "AND", "FOR", "ARE", "BUT", "NOT", "YOU", "ALL", "CAN", "WAS", "ONE", "OUT", "HIS", "HER", "HOW", "ITS"}),
    4: frozenset({"THAT", "WITH", "HAVE", "THIS", "WILL", "YOUR", "FROM", "THEY", "BEEN", "GOOD", "SOME", "TIME", "WHEN", "WERE"}),
})


def pat(word: str) -> str:
    mapping: dict[str, str] = {}
    return "".join(mapping.setdefault(c, str(len(mapping))) for c in word)


def _build_pdb() -> frozendict[str, tuple[str, ...]]:
    pdb: dict[str, list[str]] = {}
    for words in CW_SETS.values():
        for word in words:
            pdb.setdefault(pat(word), []).append(word)
    return frozendict({k: tuple(v) for k, v in pdb.items()})


PDB = _build_pdb()


def precompute(ct: str):
    alpha_upper = [c.upper() for c in ct if c.isascii() and c.isalpha()]
    total = len(alpha_upper)
    unigrams = Counter(alpha_upper)
    bigrams = Counter(alpha_upper[i] + alpha_upper[i + 1] for i in range(total - 1))
    trigrams = Counter(alpha_upper[i] + alpha_upper[i + 1] + alpha_upper[i + 2] for i in range(total - 2))
    word_counts = Counter(w.upper() for w in re.findall(r"[A-Za-z]+", ct))
    return total, unigrams, bigrams, trigrams, word_counts


def score(km, total, unigrams, bigrams, trigrams, word_counts) -> float:
    if not total:
        return float("-inf")

    freq = Counter()
    for c, count in unigrams.items():
        freq[km.get(c, "?")] += count

    s = -chi_squared_counts(freq, total)
    s += sum(2 * count for bg, count in bigrams.items() if km.get(bg[0], "?") + km.get(bg[1], "?") in COMMON_BIGRAMS)
    s += sum(3 * count for tg, count in trigrams.items() if km.get(tg[0], "?") + km.get(tg[1], "?") + km.get(tg[2], "?") in COMMON_TRIGRAMS)
    s += sum(
        4 * (len(cw) ** 1.5) * count
        for cw, count in word_counts.items()
        if len(cw) in CW_SETS and "".join(km.get(c, "?") for c in cw) in CW_SETS[len(cw)]
    )
    return s


def init_key(ct: str) -> dict[str, str]:
    counts = Counter(c.upper() for c in ct if c.isascii() and c.isalpha())
    cipher_order = [c for c, _ in counts.most_common()]
    english_order = [c for c, _ in sorted(ENGLISH_FREQ.items(), key=lambda x: -x[1])]
    km = dict(zip(cipher_order, english_order))
    used = set(km.values())
    unused = iter(c for c in ALPHA if c not in used)
    for c in ALPHA:
        if c not in km:
            km[c] = next(unused)
    return km


def hint_seed(ct: str, km: dict[str, str]) -> dict[str, str]:
    km = km.copy()
    used_vals = set(km.values())
    for cw in re.findall(r"[A-Z]+", ct.upper()):
        cands = PDB.get(pat(cw), [])
        if len(cands) != 1:
            continue
        lh: dict[str, str] = {}
        lh_vals: set[str] = set()
        ok = True
        for cc, pc in zip(cw, cands[0]):
            if (cc in lh and lh[cc] != pc) or (pc in lh_vals and lh.get(cc) != pc):
                ok = False
                break
            lh[cc] = pc
            lh_vals.add(pc)
        if not ok:
            continue
        for cc, pc in lh.items():
            if pc not in used_vals or km.get(cc) == pc:
                for k, v in km.items():
                    if v == pc:
                        km[k] = km[cc]
                km[cc] = pc
                used_vals.add(pc)
    return km


def _build_letter_index(bigrams, trigrams, word_counts):
    bg_idx: dict[str, list[str]] = {c: [] for c in ALPHA}
    for bg in bigrams:
        for ch in set(bg):
            bg_idx[ch].append(bg)

    tg_idx: dict[str, list[str]] = {c: [] for c in ALPHA}
    for tg in trigrams:
        for ch in set(tg):
            tg_idx[ch].append(tg)

    wd_idx: dict[str, list[str]] = {c: [] for c in ALPHA}
    for cw in word_counts:
        if len(cw) in CW_SETS:
            for ch in set(cw):
                wd_idx[ch].append(cw)

    return bg_idx, tg_idx, wd_idx


def _partial_score(km, letters, bgs, tgs, wds, unigrams, total, bigrams, trigrams, word_counts) -> float:
    s = 0.0
    for k in letters:
        expected = ENGLISH_FREQ.get(km.get(k, "?"), 0.01) / 100 * total
        s -= (unigrams.get(k, 0) - expected) ** 2 / expected
    s += sum(2 * bigrams[bg] for bg in bgs if km.get(bg[0], "?") + km.get(bg[1], "?") in COMMON_BIGRAMS)
    s += sum(3 * trigrams[tg] for tg in tgs if km.get(tg[0], "?") + km.get(tg[1], "?") + km.get(tg[2], "?") in COMMON_TRIGRAMS)
    s += sum(
        4 * (len(cw) ** 1.5) * word_counts[cw]
        for cw in wds
        if "".join(km.get(c, "?") for c in cw) in CW_SETS[len(cw)]
    )
    return s


def hill_climb(km, precomputed_data, iters: int = 10000, restarts: int = 10, progress_callback=None):
    total, unigrams, bigrams, trigrams, word_counts = precomputed_data
    bg_idx, tg_idx, wd_idx = _build_letter_index(bigrams, trigrams, word_counts)

    best = km.copy()
    bs = score(best, total, unigrams, bigrams, trigrams, word_counts)
    ks = list(ALPHA)

    for restart_i in range(restarts):
        if progress_callback:
            progress_callback(float(restart_i), float(restarts), f"Hill climbing (Restart {restart_i + 1}/{restarts})...")

        cur = best.copy()
        for _ in range(3):
            a, b = random.sample(ks, 2)
            cur[a], cur[b] = cur[b], cur[a]

        cs = score(cur, total, unigrams, bigrams, trigrams, word_counts)
        improved = True
        it = 0

        while improved and it < iters:
            improved = False
            it += 1

            if progress_callback and it % max(iters // 20, 1) == 0:
                progress_callback(restart_i + it / iters, restarts, f"Hill climbing (Restart {restart_i + 1}/{restarts}, Iteration {it})...")

            for i in range(26):
                for j in range(i + 1, 26):
                    k1, k2 = ks[i], ks[j]
                    bgs = set(bg_idx[k1]) | set(bg_idx[k2])
                    tgs = set(tg_idx[k1]) | set(tg_idx[k2])
                    wds = set(wd_idx[k1]) | set(wd_idx[k2])

                    old_s = _partial_score(cur, (k1, k2), bgs, tgs, wds, unigrams, total, bigrams, trigrams, word_counts)
                    cur[k1], cur[k2] = cur[k2], cur[k1]
                    new_s = _partial_score(cur, (k1, k2), bgs, tgs, wds, unigrams, total, bigrams, trigrams, word_counts)

                    if new_s > old_s:
                        cs += new_s - old_s
                        improved = True
                    else:
                        cur[k1], cur[k2] = cur[k2], cur[k1]

        if cs > bs:
            bs = cs
            best = cur.copy()

    return best


def frequency_attack(ct: str, restarts: int = 10, progress_callback=None) -> dict:
    if progress_callback:
        progress_callback(0, restarts + 2, "Precomputing statistics...")
    precomputed_data = precompute(ct)
    if progress_callback:
        progress_callback(1, restarts + 2, "Seeding initial key...")
    km = hint_seed(ct, init_key(ct))
    km = hill_climb(
        km,
        precomputed_data,
        iters=10000,
        restarts=restarts,
        progress_callback=lambda i, t, s: progress_callback(i + 2.0, float(t + 2), s) if progress_callback else None,
    )
    km = hint_seed(ct, km)
    plaintext = substitute(ct, km)

    inv = {plain: cipher for cipher, plain in km.items()}
    key_str = "".join(inv.get(c, "?") for c in ALPHA)

    if progress_callback:
        progress_callback(restarts + 2, restarts + 2, "Complete")

    return {"guessed_key": key_str, "guessed_plaintext": plaintext}
