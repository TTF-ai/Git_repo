from sqlalchemy import Column, Integer, Float, String
from database import Base

class PollutionLog(Base):
    __tablename__ = "pollution_logs"

    id = Column(Integer, primary_key=True, index=True)
    lat = Column(Float)
    lng = Column(Float)
    status = Column(String)