"""
RA Bill Pydantic Schemas - Matching Excel Structure
"""
from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import date, datetime
from decimal import Decimal


class RABillBase(BaseModel):
    # Bill Identification
    jan_no: Optional[str] = None
    ra_bill_no: str
    ra_bill_date: date
    
    # Client and Project Details (from Excel)
    client_name: Optional[str] = None
    work_name: Optional[str] = None
    site_place: Optional[str] = None
    po_loa_no: Optional[str] = None
    work_order_no: Optional[str] = None
    
    # Financial Details (from Excel columns)
    work_value: Optional[Decimal] = None
    basic_amount: Decimal  # This is the gross amount
    deduction: Optional[Decimal] = Decimal(0)
    
    # Additional Excel fields
    aec_aifp: Optional[str] = None
    remark: Optional[str] = None
    
    # For calculation purposes
    retention_percent: Optional[Decimal] = Decimal("10.0")
    advance_deduction: Optional[Decimal] = Decimal(0)
    other_deductions: Optional[Decimal] = Decimal(0)
    is_interstate: Optional[bool] = False
    project_id: int


class RABillCreate(RABillBase):
    """Schema for creating RA Bill - calculations done by backend"""
    
    @field_validator('basic_amount', 'advance_deduction', 'other_deductions', 'deduction')
    @classmethod
    def validate_positive(cls, v):
        if v and v < 0:
            raise ValueError('Amount must be positive')
        return v


class RABillUpdate(BaseModel):
    jan_no: Optional[str] = None
    ra_bill_date: Optional[date] = None
    client_name: Optional[str] = None
    work_name: Optional[str] = None
    site_place: Optional[str] = None
    po_loa_no: Optional[str] = None
    work_order_no: Optional[str] = None
    work_value: Optional[Decimal] = None
    basic_amount: Optional[Decimal] = None
    deduction: Optional[Decimal] = None
    aec_aifp: Optional[str] = None
    remark: Optional[str] = None
    retention_percent: Optional[Decimal] = None
    advance_deduction: Optional[Decimal] = None
    other_deductions: Optional[Decimal] = None
    is_interstate: Optional[bool] = None
    status: Optional[str] = None


class RABillResponse(RABillBase):
    id: int
    # Calculated fields
    retention_amount: Optional[Decimal]
    amount_before_gst: Optional[Decimal]
    cgst_rate: Optional[Decimal]
    sgst_rate: Optional[Decimal]
    igst_rate: Optional[Decimal]
    cgst_amount: Optional[Decimal]
    sgst_amount: Optional[Decimal]
    igst_amount: Optional[Decimal]
    total_gst: Optional[Decimal]
    net_pay: Optional[Decimal]  # This is the final net payable
    
    # Payment details
    payment_status: str
    paid_amount: Optional[Decimal]
    payment_date: Optional[date]
    payment_reference: Optional[str]
    status: str
    
    created_by: Optional[int]
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True


class RABillWithProject(RABillResponse):
    """RA Bill with project details"""
    project_name: str
    project_code: str


class PaymentUpdate(BaseModel):
    """Schema for recording payment against RA Bill"""
    paid_amount: Decimal
    payment_date: date
    payment_reference: Optional[str] = None
    payment_status: str = "paid"  # partial, paid
