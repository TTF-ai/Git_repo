import os
import sys

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# We define a basic mapping to avoid importing the whole app
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy import Column, Integer, String

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True)
    password = Column(String)

DATABASE_URL = "postgresql://postgres:1234@localhost:5432/marine_db"

try:
    engine = create_engine(DATABASE_URL)
    Session = sessionmaker(bind=engine)
    session = Session()

    users = session.query(User).all()

    print(f"Total Users Found: {len(users)}")
    for u in users:
        print(f"- ID: {u.id}, Username: {u.username}, Password Hash: {u.password[:10]}...")
except Exception as e:
    print(f"Database Error: {e}")
