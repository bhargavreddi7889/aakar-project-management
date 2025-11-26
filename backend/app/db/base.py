"""
Base class for all SQLAlchemy models
Import all models here so Alembic can detect them
"""
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

# Import all models here for Alembic
from app.models.user import User
from app.models.project import Project
from app.models.ra_bill import RABill
from app.models.gst_entry import GSTEntry

