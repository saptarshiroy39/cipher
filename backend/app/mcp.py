import asyncio
import json
from typing import Literal

from app.services.aes.decrypt import decrypt as aes_decrypt
from app.services.aes.encrypt import encrypt as aes_encrypt
from app.services.aes.key import generate_key as aes_generate_key
from app.services.caesar.attack import caesar_attack
from app.services.caesar.decrypt import caesar_decrypt
from app.services.caesar.encrypt import caesar_encrypt
from app.services.caesar.key import generate_key as caesar_generate_key
from app.services.des.decrypt import decrypt as des_decrypt
from app.services.des.encrypt import encrypt as des_encrypt
from app.services.des.key import generate_key as des_generate_key
from app.services.hill.attack import hill_attack
from app.services.hill.decrypt import decrypt as hill_decrypt
from app.services.hill.encrypt import encrypt as hill_encrypt
from app.services.hill.key import generate_key as hill_generate_key
from app.services.permute.attack import frequency_attack as permute_attack
from app.services.permute.decrypt import decrypt as permute_decrypt
from app.services.permute.encrypt import encrypt as permute_encrypt
from app.services.permute.key import generate_key as permute_generate_key
from app.services.playfair.decrypt import decrypt as playfair_decrypt
from app.services.playfair.encrypt import encrypt as playfair_encrypt
from app.services.playfair.key import generate_key as playfair_generate_key
from app.services.rc5.decrypt import decrypt as rc5_decrypt
from app.services.rc5.encrypt import encrypt as rc5_encrypt
from app.services.rc5.key import generate_key as rc5_generate_key
from app.services.report.compare import compare
from app.services.vigenere.attack import vigenere_attack
from app.services.vigenere.decrypt import decrypt as vigenere_decrypt
from app.services.vigenere.encrypt import encrypt as vigenere_encrypt
from app.services.vigenere.key import generate_key as vigenere_generate_key

CipherName = Literal["caesar", "permute", "vigenere", "playfair", "hill", "des", "aes", "rc5"]
AttackCipher = Literal["caesar", "permute", "vigenere", "hill"]


def register_mcp(mcp) -> None:
    @mcp.tool
    def generate_key(cipher: CipherName, bits: Literal[128, 192, 256] = 128, byte_length: int = 16) -> dict:
        """Generate a valid random key for the selected cipher (bits for AES, byte_length for RC5)."""
        match cipher:
            case "caesar":
                return {"key": caesar_generate_key()}
            case "permute":
                return {"key": permute_generate_key()}
            case "vigenere":
                return {"key": vigenere_generate_key()}
            case "playfair":
                return {"key": playfair_generate_key()}
            case "hill":
                return hill_generate_key()
            case "des":
                return {"key": des_generate_key()}
            case "aes":
                return {"key": aes_generate_key(bits)}
            case "rc5":
                return {"key": rc5_generate_key(byte_length)}

    @mcp.tool
    def encrypt(cipher: CipherName, plaintext: str, key: str, word_size: Literal[16, 32, 64] = 32, rounds: int = 12) -> dict:
        """Encrypt text using Cipher. For Hill, pass key as JSON like '{"size": 2, "matrix": [[3,3],[2,5]]}'. word_size/rounds apply only to RC5."""
        match cipher:
            case "caesar":
                return caesar_encrypt(plaintext, int(key))
            case "permute":
                return permute_encrypt(plaintext, key)
            case "vigenere":
                return vigenere_encrypt(plaintext, key)
            case "playfair":
                return playfair_encrypt(plaintext, key)
            case "hill":
                return hill_encrypt(plaintext, json.loads(key))
            case "des":
                return des_encrypt(plaintext, key)
            case "aes":
                return aes_encrypt(plaintext, key)
            case "rc5":
                return rc5_encrypt(plaintext, key, word_size, rounds)

    @mcp.tool
    def decrypt(cipher: CipherName, ciphertext: str, key: str, word_size: Literal[16, 32, 64] = 32, rounds: int = 12) -> dict:
        """Decrypt text using Cipher. Same key format as encrypt."""
        match cipher:
            case "caesar":
                return caesar_decrypt(ciphertext, int(key))
            case "permute":
                return permute_decrypt(ciphertext, key)
            case "vigenere":
                return vigenere_decrypt(ciphertext, key)
            case "playfair":
                return playfair_decrypt(ciphertext, key)
            case "hill":
                return hill_decrypt(ciphertext, json.loads(key))
            case "des":
                return des_decrypt(ciphertext, key)
            case "aes":
                return aes_decrypt(ciphertext, key)
            case "rc5":
                return rc5_decrypt(ciphertext, key, word_size, rounds)

    @mcp.tool
    async def attack(cipher: AttackCipher, ciphertext: str) -> dict:
        """Run frequency-analysis cryptanalysis to recover key and plaintext without the key."""
        match cipher:
            case "caesar":
                return await asyncio.to_thread(caesar_attack, ciphertext)
            case "permute":
                return await asyncio.to_thread(permute_attack, ciphertext)
            case "vigenere":
                return await asyncio.to_thread(vigenere_attack, ciphertext)
            case "hill":
                return await asyncio.to_thread(hill_attack, ciphertext)

    @mcp.tool
    def compare_report(original: str, recovered: str) -> str:
        """Compare original plaintext vs recovered/decrypted text and return an accuracy report."""
        return compare(original, recovered)
