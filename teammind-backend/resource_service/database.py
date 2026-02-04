from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

SQLALCHEMY_DATABASE_URL = "sqlite:///./resource_service_new.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Ensure tables exist and perform minimal runtime migrations for development.
def _ensure_schema():
    """Create tables if missing and add lightweight schema migrations.

    This is intentionally small and safe for local development: it will
    create missing tables and add the `url` column to `resources` if the
    column is not present.
    """
    import os
    import sqlite3

    # Only operate on SQLite development DBs
    if not SQLALCHEMY_DATABASE_URL.startswith("sqlite:///"):
        return

    db_path = SQLALCHEMY_DATABASE_URL.replace("sqlite:///", "")

    # Create tables if DB or tables missing
    from sqlalchemy import inspect
    try:
        Base.metadata.create_all(bind=engine)
    except Exception:
        # If creation fails, continue to attempt lightweight fixes below
        pass

    if not os.path.exists(db_path):
        return

    try:
        conn = sqlite3.connect(db_path)
        cur = conn.cursor()
        cur.execute("PRAGMA table_info(resources)")
        cols = [row[1] for row in cur.fetchall()]
        if "url" not in cols:
            cur.execute("ALTER TABLE resources ADD COLUMN url TEXT")
            conn.commit()
        # Add resource_type column if missing. Use a safe default so ALTER TABLE
        # can add it without violating NOT NULL constraints on existing rows.
        if "resource_type" not in cols:
            cur.execute("ALTER TABLE resources ADD COLUMN resource_type TEXT DEFAULT 'file'")
            # Ensure any existing rows have a value (should be applied by DEFAULT,
            # but keep explicit update for SQLite clarity).
            cur.execute("UPDATE resources SET resource_type = 'file' WHERE resource_type IS NULL")
            conn.commit()
        conn.close()
    except Exception:
        # don't crash the app on migration errors in dev environment
        try:
            conn.close()
        except Exception:
            pass


# Run schema checks/migrations on import (safe for local dev)
_ensure_schema()