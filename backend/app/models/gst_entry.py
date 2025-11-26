"""
GST Entry Model - Matching VBA frmGSTEntry.frm
"""
from sqlalchemy import Column, Integer, String, Numeric, Date, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base import Base


class GSTEntry(Base):
    __tablename__ = "gst_entries"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Foreign Keys
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    ra_bill_id = Column(Integer, ForeignKey("ra_bills.id"), nullable=True)
    
    # Fields from VBA frmGSTEntry (in order)
    jan_no = Column(String(50), index=True, nullable=False)  # txtJANNo *
    ra_bill_no = Column(String(50), index=True, nullable=False)  # cboRABillNo *
    company = Column(String(255))  # txtCompany (auto)
    client = Column(String(255))  # txtClient (auto)
    work_name = Column(Text)  # txtWorkName (auto)
    site_place = Column(String(255))  # txtSitePlace (auto)
    ra_bill_date = Column(Date)  # txtRABillDate (auto)
    
    # Invoice Details
    invoice_date = Column(Date)  # txtInvoiceDate
    invoice_no = Column(String(100), index=True)  # txtInvoiceNo
    filing_month = Column(String(50))  # txtFilingMonth
    
    # Financial Details (VBA calculations)
    taxable = Column(Numeric(15, 2))  # txtTaxable (auto from RA Bill BasicAmount)
    gst_rate = Column(String(10), default="18%")  # txtGSTRate (auto, fixed 18%)
    igst = Column(Numeric(15, 2))  # txtIGST (auto: taxable * 0.18)
    invoice_value = Column(Numeric(15, 2))  # txtInvoiceValue (auto: taxable + igst)
    interest = Column(Numeric(15, 2), default=0)  # txtInterest
    
    # Payment Details
    payment_date = Column(Date)  # txtPaymentDate
    payment_details = Column(Text)  # txtPaymentDetails (multiline)
    filed_status = Column(String(100))  # txtFiledStatus
    
    # Sub Vendor Details
    sub_vendor = Column(String(255))  # txtSubVendor (auto from Project)
    sub_vendor_email = Column(String(255))  # txtSubVendorEmail
    
    # Additional
    remark = Column(Text)  # txtRemark (multiline)
    
    # For compatibility with existing code
    entry_type = Column(String(50), default="output")  # output GST
    is_interstate = Column(Boolean, default=True)  # IGST by default
    
    # System fields
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    project = relationship("Project", back_populates="gst_entries")
    
    def __repr__(self):
        return f"<GSTEntry JAN:{self.jan_no} RA:{self.ra_bill_no}>"

