import databases
from sqlalchemy import create_engine, MetaData
from sqlalchemy.ext.declarative import declarative_base

DATABASE_URL = ""

# Database instance
db = databases.Database(DATABASE_URL)

# SQLAlchemy
metadata = MetaData()
engine = create_engine(DATABASE_URL)
Base = declarative_base()
