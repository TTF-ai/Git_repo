from sqlalchemy import create_engine
from sqlalchemy.sql import text
DATABASE_URL = "postgresql://postgres:1234@localhost:5432/marine_db"
engine = create_engine(DATABASE_URL)
with engine.begin() as con:
    try:
        con.execute(text("ALTER TABLE users ADD COLUMN role VARCHAR NOT NULL DEFAULT 'coast_guard'"))
        print("Role column added to users table.")
    except Exception as e:
        print("Error or already exists:", e)
