from pydantic_settings import BaseSettings, SettingsConfigDict
from sizelib import size


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Cipher API"
    app_version: str = "2.5.0"
    max_file_size: int = size.mib(10)
    cors_origins: list[str] = ["*"]


settings = Settings()
