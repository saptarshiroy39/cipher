import secrets

from app.services.permute._helper import ALPHA


def generate_key() -> str:
    shuffled = list(ALPHA)
    secrets.SystemRandom().shuffle(shuffled)
    return "".join(shuffled)
