def multiply_matrix_vector(matrix: list[list[int]], vector: list[int]) -> list[int]:
    return [
        (matrix[0][0] * vector[0] + matrix[0][1] * vector[1]) % 26,
        (matrix[1][0] * vector[0] + matrix[1][1] * vector[1]) % 26,
    ]


def reinsert_alpha(text: str, letters: list[str]) -> str:
    result: list[str] = []
    idx = 0
    for ch in text:
        if ch.isascii() and ch.isalpha():
            result.append(letters[idx])
            idx += 1
        else:
            result.append(ch)
    if idx < len(letters):
        result.append(letters[idx])
    return "".join(result)
