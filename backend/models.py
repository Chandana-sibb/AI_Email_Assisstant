# models.py
from sqlalchemy import Column, Integer, String, Boolean, Text, Float, DateTime
from db import Base
from datetime import datetime

class Email(Base):
    __tablename__ = "emails"

    id = Column(Integer, primary_key=True, index=True)
    sender = Column(String, index=True)
    subject = Column(String)
    body = Column(Text)
    priority = Column(String)
    priority_score = Column(Float)
    sentiment = Column(String)
    draft_response = Column(Text)  # AI-suggested response
    response = Column(Text)        # Approved & sent response
    is_sent = Column(Boolean, default=False)
    resolved = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow,unique=True)
