"""Add phone column to existing users table."""
from database import engine
from sqlalchemy import text

try:
    with engine.connect() as conn:
        conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR"))
        conn.commit()
        print("✅ phone column added to users table")
except Exception as e:
    print(f"Migration note: {e}")
    print("Column may already exist or table needs recreation.")
