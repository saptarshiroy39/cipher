FROM python:3.15-slim AS builder

COPY --from=ghcr.io/astral-sh/uv:latest /uv /bin/

WORKDIR /app
COPY pyproject.toml uv.lock .
ENV UV_PROJECT_ENVIRONMENT=/opt/venv
RUN uv sync --frozen --no-dev --no-install-project --no-cache

FROM python:3.15-slim AS runtime

ENV PORT=7860 \
  PYTHONUNBUFFERED=1 \
  PYTHONDONTWRITEBYTECODE=1 \
  HOME=/home/user \
  PATH=/opt/venv/bin:$PATH

RUN useradd -m -u 1000 user
WORKDIR /home/user/app

COPY --from=builder /opt/venv /opt/venv
COPY --chown=user app app

USER user

EXPOSE ${PORT}

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"]
