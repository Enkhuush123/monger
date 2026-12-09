from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings

db_uri = settings.SQLALCHEMY_DATABASE_URI

if db_uri.startswith("sqlite"):
    engine = create_engine(db_uri, connect_args={"check_same_thread": False})
else:
    engine = create_engine(db_uri, pool_pre_ping=True, pool_recycle=300)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def ensure_schema_columns():
    try:
        inspector = inspect(engine)
        alter_statements = []

        if inspector.has_table("places"):
            existing_place_cols = {col["name"] for col in inspector.get_columns("places")}
            if "latitude" not in existing_place_cols:
                alter_statements.append("ALTER TABLE places ADD COLUMN latitude FLOAT DEFAULT 47.9188")
            if "longitude" not in existing_place_cols:
                alter_statements.append("ALTER TABLE places ADD COLUMN longitude FLOAT DEFAULT 106.9176")
            if "subscription_tier" not in existing_place_cols:
                alter_statements.append("ALTER TABLE places ADD COLUMN subscription_tier VARCHAR(50) DEFAULT 'free'")

        if inspector.has_table("blog_posts"):
            existing_bp_cols = {col["name"] for col in inspector.get_columns("blog_posts")}
            if "image_url" not in existing_bp_cols:
                alter_statements.append("ALTER TABLE blog_posts ADD COLUMN image_url VARCHAR(500)")
            if "likes" not in existing_bp_cols:
                alter_statements.append("ALTER TABLE blog_posts ADD COLUMN likes INTEGER DEFAULT 0")

        if inspector.has_table("blogs"):
            existing_blog_cols = {col["name"] for col in inspector.get_columns("blogs")}
            if "followers" not in existing_blog_cols:
                alter_statements.append("ALTER TABLE blogs ADD COLUMN followers INTEGER DEFAULT 0")

        if alter_statements:
            with engine.begin() as conn:
                for stmt in alter_statements:
                    conn.execute(text(stmt))
    except Exception as e:
        print("Schema column check notice:", e)

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
