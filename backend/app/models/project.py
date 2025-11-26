"""
Project Model - Matching VBA frmProjectEntry.frm (ProjectMaster)
"""
from sqlalchemy import Column, Integer, String, Numeric, Date, DateTime, Boolean, Text, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base import Base


class Project(Base):
    __tablename__ = "projects"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Fields from VBA frmProjectEntry (in order)
    jan_no = Column(String(50), unique=True, index=True, nullable=False)  # txtJANNo * (mandatory, unique)
    po_loa_no = Column(String(100))  # txtPONo (PO / LOA No)
    work_order_no = Column(String(100))  # txtWorkOrderNo
    work_name = Column(Text)  # txtWorkName
    site_place = Column(String(255))  # txtSitePlace
    eic_aakar = Column(String(255))  # txtEICAakar (EIC at Aakar)
    client = Column(String(255))  # txtClient
    eic_client = Column(String(255))  # txtEICClient (EIC at Client)
    
    # Dates
    start_date_po = Column(Date)  # txtStartDatePO (Start Date as per PO)
    actual_start_date = Column(Date)  # txtActualStartDate
    end_date_po = Column(Date)  # txtEndDatePO (End Date as per PO)
    actual_end_date = Column(Date)  # txtActualEndDate
    
    # Work Duration (Days) - can be calculated
    work_duration_days = Column(Integer)  # Calculated from dates
    
    # Financial
    client_billing_address = Column(Text)  # txtBillingAddress (multiline)
    work_value = Column(Numeric(15, 2))  # txtWorkValue (numeric, right-aligned)
    work_value_including_gst = Column(Numeric(15, 2))  # Calculated with formula
    
    # Sub Contractor
    sub_contractor = Column(String(255))  # txtSubContractor
    sub_con_email_phone = Column(String(255))  # txtSubConContact (Sub Con Email / Phone)
    
    # Status fields
    work_status = Column(String(100))  # txtWorkStatus
    bg_sd_status = Column(String(100))  # txtBGStatus (BG / SD Status)
    
    # Additional
    remark = Column(Text)  # txtRemark (multiline)
    aec_aiepl = Column(String(50))  # AEC / AIEPL (auto-calculated from JAN No)
    
    # For compatibility with existing code
    project_code = Column(String(50), index=True)  # Maps to jan_no
    project_name = Column(String(255))  # Maps to work_name
    client_name = Column(String(255))  # Maps to client
    location = Column(String(255))  # Maps to site_place
    contract_value = Column(Numeric(15, 2))  # Maps to work_value
    status = Column(String(50), default="active")  # active, completed, on_hold, cancelled
    gst_applicable = Column(Boolean, default=True)
    is_interstate = Column(Boolean, default=True)  # IGST by default
    
    # System fields
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    ra_bills = relationship("RABill", back_populates="project", cascade="all, delete-orphan")
    gst_entries = relationship("GSTEntry", back_populates="project", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Project {self.jan_no}: {self.work_name}>"

