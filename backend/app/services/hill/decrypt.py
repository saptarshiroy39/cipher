from app.services.hill._helper import multiply_matrix_vector, reinsert_alpha


def get_inverse_matrix(matrix: list[list[int]]) -> list[list[int]]:
    det = (matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0]) % 26
    det_inv = pow(det, -1, 26)
    return [
        [(matrix[1][1] * det_inv) % 26, (-matrix[0][1] * det_inv) % 26],
        [(-matrix[1][0] * det_inv) % 26, (matrix[0][0] * det_inv) % 26],
    ]


def decrypt(ciphertext: str, key: dict) -> dict:
    inv_matrix = get_inverse_matrix(key["matrix"])
    nums = [ord(ch.upper()) - 65 for ch in ciphertext if ch.isascii() and ch.isalpha()]
    decrypted = [
        chr(val + 65)
        for i in range(0, len(nums), 2)
        for val in multiply_matrix_vector(inv_matrix, nums[i : i + 2])
    ]
    return {"key": key, "plaintext": reinsert_alpha(ciphertext, decrypted)}
