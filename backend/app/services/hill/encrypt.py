from app.services.hill._helper import multiply_matrix_vector, reinsert_alpha


def encrypt(plaintext: str, key: dict) -> dict:
    matrix = key["matrix"]
    nums = [ord(ch.upper()) - 65 for ch in plaintext if ch.isascii() and ch.isalpha()]
    if len(nums) % 2 != 0:
        nums.append(23)

    encrypted = [
        chr(val + 65)
        for i in range(0, len(nums), 2)
        for val in multiply_matrix_vector(matrix, nums[i : i + 2])
    ]
    return {"key": key, "ciphertext": reinsert_alpha(plaintext, encrypted)}
