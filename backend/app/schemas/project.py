"""
Project Pydantic Schemas
"""
from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime
from decimal import Decimal


class ProjectBase(BaseModel):
    project_code: str
    project_name: str
    client_name: Optional[str] = None
    location: Optional[str] = None
    contract_value: Optional[Decimal] = None
    advance_received: Optional[Decimal] = Decimal(0)
    start_date: Optional[date] = None
    expected_completion_date: Optional[date] = None
    status: Optional[str] = "active"
    gst_applicable: Optional[bool] = True
    is_interstate: Optional[bool] = False
    description: Optional[str] = None
    remarks: Optional[str] = None


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    project_name: Optional[str] = None
    client_name: Optional[str] = None
    location: Optional[str] = None
    contract_value: Optional[Decimal] = None
    advance_received: Optional[Decimal] = None
    expected_completion_date: Optional[date] = None
    actual_completion_date: Optional[date] = None
    status: Optional[str] = None
    gst_applicable: Optional[bool] = None
    is_interstate: Optional[bool] = None
    description: Optional[str] = None
    remarks: Optional[str] = None


class ProjectResponse(ProjectBase):
    id: int
    actual_completion_date: Optional[date] = None
    created_by: Optional[int] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class ProjectSummary(BaseModel):
    """Project summary with calculated fields"""
    id: int
    project_code: str
    project_name: str
    client_name: Optional[str]
    status: str
    contract_value: Optional[Decimal]
    total_billed: Decimal
    total_paid: Decimal
    outstanding_amount: Decimal
    billing_percentage: float
    
    class Config:
        from_attributes = True

