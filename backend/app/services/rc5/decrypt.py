import base64
import struct

from app.services.rc5._helper import RC5


def decrypt(b64_ciphertext: str, hex_key: str, w: int = 32, r: int = 12) -> dict:
    rc5 = RC5(bytes.fromhex(hex_key), w=w, r=r)
    ciphertext = base64.b64decode(b64_ciphertext)
    out = bytearray(len(ciphertext))

    for offset in range(0, len(ciphertext), rc5.block_size):
        a, b = struct.unpack_from(rc5.pack_fmt, ciphertext, offset)
        for i in range(rc5.r, 0, -1):
            b = rc5.rshift((b - rc5.s[2 * i + 1]) & rc5.mask, a) ^ a
            a = rc5.rshift((a - rc5.s[2 * i]) & rc5.mask, b) ^ b
        b = (b - rc5.s[1]) & rc5.mask
        a = (a - rc5.s[0]) & rc5.mask
        struct.pack_into(rc5.pack_fmt, out, offset, a, b)

    plaintext = out[:-out[-1]].decode("utf-8")
    return {"key": hex_key, "plaintext": plaintext}
