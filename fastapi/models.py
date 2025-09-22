from sqlalchemy import Column, Integer, String, DateTime
from datetime import datetime
from pydantic import BaseModel
from typing import Optional
from database import Base

class User(Base):
    __tablename__ = "User"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    password = Column(String)
    age = Column(Integer, default=0)
    createdAt = Column(DateTime, default=datetime.now)

# Pydantic models for request/response
class UserCreate(BaseModel):
    email: str
    password: str
    age: Optional[int] = 0

class UserUpdate(BaseModel):
    email: Optional[str] = None
    password: Optional[str] = None
    age: Optional[int] = None

class UserResponse(BaseModel):
    id: int
    email: str
    age: int
    createdAt: datetime

    class Config:
        orm_mode = True
