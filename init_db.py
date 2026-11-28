from app import models  # noqa: F401 — регистрирует модели в Base.metadata
from app.core.database import Base, engine

if __name__ == "__main__":
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    print("Tables created")