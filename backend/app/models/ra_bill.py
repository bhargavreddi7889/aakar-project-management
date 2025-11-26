"""
RA Bill Model - Running Account Billing
Matches Excel structure exactly - converted from VBA
"""
from sqlalchemy import Column, Integer, String, Numeric, Date, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base import Base


class RABill(Base):
    __tablename__ = "ra_bills"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Foreign Keys
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    
    # Bill Identification - Matching Excel Columns
    jan_no = Column(String(50), index=True)  # JAN No from Excel
    ra_bill_no = Column(String(50), unique=True, index=True, nullable=False)  # RA Bill No
    ra_bill_date = Column(Date, nullable=False)  # RA Bill Date
    
    # Client and Project Details
    client_name = Column(String(255))  # Client column
    work_name = Column(Text)  # Work Name - can be very long description
    site_place = Column(String(255))  # Site Place
    po_loa_no = Column(String(100))  # PO / LOA No
    work_order_no = Column(String(100))  # Work Order No
    
    # Financial Details - Matching Excel
    work_value = Column(Numeric(15, 2))  # Work Value (contract value)
    basic_amount = Column(Numeric(15, 2), nullable=False)  # Basic Amount (gross amount)
    deduction = Column(Numeric(15, 2), default=0)  # Deduction column
    net_pay = Column(Numeric(15, 2))  # Net Pay (calculated)
    
    # Additional Fields from Excel
    aec_aifp = Column(String(50))  # AEC / AIFP column
    remark = Column(Text)  # Remark column
    
    # Calculation Fields (for VBA logic compatibility)
    retention_percent = Column(Numeric(5, 2), default=10.0)  # Retention %
    retention_amount = Column(Numeric(15, 2))  # Calculated
    advance_deduction = Column(Numeric(15, 2), default=0)
    other_deductions = Column(Numeric(15, 2), default=0)
    
    # GST Calculation (VBA converted logic)
    amount_before_gst = Column(Numeric(15, 2))  # After retention & deductions
    cgst_rate = Column(Numeric(5, 2), default=9.0)
    sgst_rate = Column(Numeric(5, 2), default=9.0)
    igst_rate = Column(Numeric(5, 2), default=18.0)
    cgst_amount = Column(Numeric(15, 2), default=0)
    sgst_amount = Column(Numeric(15, 2), default=0)
    igst_amount = Column(Numeric(15, 2), default=0)
    total_gst = Column(Numeric(15, 2))  # Total of CGST+SGST or IGST
    
    # Payment Details
    payment_status = Column(String(50), default="pending")  # pending, partial, paid
    paid_amount = Column(Numeric(15, 2), default=0)
    payment_date = Column(Date, nullable=True)
    payment_reference = Column(String(100))
    
    # Additional tracking
    is_interstate = Column(Boolean, default=False)  # For GST calculation
    status = Column(String(50), default="draft")  # draft, submitted, approved, paid
    
    # System fields
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    project = relationship("Project", back_populates="ra_bills")
    
    def __repr__(self):
        return f"<RABill {self.ra_bill_no}>"

