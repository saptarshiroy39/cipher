import base64
import struct

from app.services.rc5._helper import RC5


def _pad(data: bytes, block_size: int) -> bytes:
    padding_len = block_size - (len(data) % block_size)
    return data + bytes([padding_len] * padding_len)


def encrypt(plaintext: str, hex_key: str, w: int = 32, r: int = 12) -> dict:
    rc5 = RC5(bytes.fromhex(hex_key), w=w, r=r)
    padded = _pad(plaintext.encode("utf-8"), rc5.block_size)
    out = bytearray(len(padded))

    for offset in range(0, len(padded), rc5.block_size):
        a, b = struct.unpack_from(rc5.pack_fmt, padded, offset)
        a = (a + rc5.s[0]) & rc5.mask
        b = (b + rc5.s[1]) & rc5.mask
        for i in range(1, rc5.r + 1):
            a = (rc5.lshift(a ^ b, b) + rc5.s[2 * i]) & rc5.mask
            b = (rc5.lshift(b ^ a, a) + rc5.s[2 * i + 1]) & rc5.mask
        struct.pack_into(rc5.pack_fmt, out, offset, a, b)

    return {"key": hex_key, "ciphertext": base64.b64encode(out).decode("utf-8")}
