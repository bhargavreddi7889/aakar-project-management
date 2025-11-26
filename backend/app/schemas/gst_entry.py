"""
GST Entry Pydantic Schemas
"""
from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime
from decimal import Decimal


class GSTEntryBase(BaseModel):
    project_id: int
    ra_bill_id: Optional[int] = None
    entry_type: str  # input, output
    transaction_type: Optional[str] = None
    invoice_number: str
    invoice_date: date
    party_name: str
    party_gstin: Optional[str] = None
    party_state: Optional[str] = None
    taxable_amount: Decimal
    is_interstate: Optional[bool] = False
    description: Optional[str] = None
    remarks: Optional[str] = None


class GSTEntryCreate(GSTEntryBase):
    """Create GST Entry - GST amounts calculated by backend"""
    pass


class GSTEntryUpdate(BaseModel):
    invoice_date: Optional[date] = None
    party_name: Optional[str] = None
    party_gstin: Optional[str] = None
    party_state: Optional[str] = None
    taxable_amount: Optional[Decimal] = None
    is_interstate: Optional[bool] = None
    description: Optional[str] = None
    remarks: Optional[str] = None


class GSTEntryResponse(GSTEntryBase):
    id: int
    cgst_rate: Optional[Decimal]
    sgst_rate: Optional[Decimal]
    igst_rate: Optional[Decimal]
    cgst_amount: Optional[Decimal]
    sgst_amount: Optional[Decimal]
    igst_amount: Optional[Decimal]
    total_gst: Optional[Decimal]
    total_invoice_value: Optional[Decimal]
    created_by: Optional[int]
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True


class GSTSummary(BaseModel):
    """GST Summary for reporting"""
    total_output_gst: Decimal
    total_input_gst: Decimal
    net_gst_liability: Decimal
    cgst_liability: Decimal
    sgst_liability: Decimal
    igst_liability: Decimal

