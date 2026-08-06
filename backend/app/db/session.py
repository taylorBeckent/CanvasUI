from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import settings

# 创建数据库引擎，负责管理连接池和底层连接
engine = create_engine(settings.DATABASE_URL)

# 创建 SessionLocal 类，它是一个会话工厂，每个请求会生成一个独立的数据库会话
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 创建 Base 基类，后续所有的数据模型（Model）都要继承它
class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
