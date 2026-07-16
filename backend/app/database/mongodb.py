from app.config.settings import settings


def get_database_config() -> dict[str, str]:
    """Expose database settings for future connection setup."""
    return {"url": settings.mongodb_url, "database": settings.mongodb_db_name}
