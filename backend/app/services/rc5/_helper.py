_WORD_SPEC = frozendict({
    16: ("<2H", 0xB7E1, 0x9E37),
    32: ("<2I", 0xB7E15163, 0x9E3779B9),
    64: ("<2Q", 0xB7E151628AED2A6B, 0x9E3779B97F4A7C15),
})


class RC5:
    def __init__(self, key_bytes: bytes, w: int = 32, r: int = 12):
        self.w = w
        self.r = r
        self.mask = (1 << w) - 1
        self.pack_fmt, p_const, q_const = _WORD_SPEC[w]
        self.block_size = 2 * (w // 8)
        self.s = self._key_expand(key_bytes, p_const, q_const)

    def lshift(self, val: int, n: int) -> int:
        n %= self.w
        return ((val << n) & self.mask) | (val >> (self.w - n))

    def rshift(self, val: int, n: int) -> int:
        n %= self.w
        return ((val >> n) | (val << (self.w - n))) & self.mask

    def _key_expand(self, key_bytes: bytes, p_const: int, q_const: int) -> list[int]:
        if not key_bytes:
            key_bytes = b"\x00"

        u = self.w // 8
        words = [0] * max(1, (len(key_bytes) + u - 1) // u)
        for i, byte in enumerate(key_bytes):
            words[i // u] += byte << (8 * (i % u))

        t = 2 * (self.r + 1)
        s = [0] * t
        s[0] = p_const
        for i in range(1, t):
            s[i] = (s[i - 1] + q_const) & self.mask

        i = j = a = b = 0
        for _ in range(3 * max(len(words), t)):
            a = s[i] = self.lshift((s[i] + a + b) & self.mask, 3)
            b = words[j] = self.lshift((words[j] + a + b) & self.mask, a + b)
            i = (i + 1) % t
            j = (j + 1) % len(words)
        return s
