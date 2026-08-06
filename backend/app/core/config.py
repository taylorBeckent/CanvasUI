from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "Canvas Blog API"
    DATABASE_URL: str = "postgresql://myuser:mypassword@10.211.55.7:5432/canvas_blog"
    SECRET_KEY: str = "change-this-to-a-random-secret-key-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24
    CORS_ORIGINS: list[str] = ["http://localhost:3000"]

    class Config:
        env_file = ".env"


settings = Settings()
