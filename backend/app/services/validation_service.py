"""
Validation Service - Business Rule Validations
Replaces VBA validation logic
"""
from typing import Tuple, Optional
from decimal import Decimal
from datetime import date
from sqlalchemy.orm import Session

from app.models.project import Project
from app.models.ra_bill import RABill


class ValidationService:
    """
    Service for business rule validations
    Replicates VBA validation macros
    """
    
    @staticmethod
    def validate_project_code(db: Session, project_code: str, exclude_id: Optional[int] = None) -> Tuple[bool, str]:
        """Validate project code uniqueness"""
        query = db.query(Project).filter(Project.project_code == project_code)
        if exclude_id:
            query = query.filter(Project.id != exclude_id)
        
        if query.first():
            return False, f"Project code '{project_code}' already exists"
        return True, "Valid"
    
    @staticmethod
    def validate_jan_no(db: Session, jan_no: str, exclude_id: Optional[int] = None) -> Tuple[bool, str]:
        """
        Validate JAN No uniqueness (from VBA frmProjectEntry)
        VBA Logic: "This JAN No already exists in Project Master"
        """
        query = db.query(Project).filter(Project.jan_no == jan_no)
        if exclude_id:
            query = query.filter(Project.id != exclude_id)
        
        if query.first():
            return False, f"This JAN No already exists in Project Master. Please use a different JAN No."
        return True, "Valid"
    
    @staticmethod
    def validate_work_value(work_value: Optional[Decimal]) -> Tuple[bool, str]:
        """
        Validate Work Value is numeric (from VBA frmProjectEntry)
        VBA Logic: "Work Value must be numeric."
        """
        if work_value is not None:
            if not isinstance(work_value, (int, float, Decimal)):
                return False, "Work Value must be numeric."
            if work_value < 0:
                return False, "Work Value cannot be negative."
        return True, "Valid"
    
    @staticmethod
    def validate_jan_exists(db: Session, jan_no: str) -> Tuple[bool, str]:
        """
        Validate JAN No exists in Project Master (from VBA frmRABillEntry)
        VBA Logic: "JAN No not found in Project Master."
        """
        project = db.query(Project).filter(Project.jan_no == jan_no).first()
        if not project:
            return False, "JAN No not found in Project Master. Please enter a valid JAN."
        return True, "Valid"
    
    @staticmethod
    def validate_basic_amount(basic_amount: Optional[Decimal]) -> Tuple[bool, str]:
        """
        Validate Basic Amount (from VBA frmRABillEntry)
        VBA Logic: "Basic Amount must be numeric and not blank."
        """
        if basic_amount is None or basic_amount == 0:
            return False, "Basic Amount must be numeric and not blank."
        if basic_amount < 0:
            return False, "Basic Amount cannot be negative."
        return True, "Valid"
    
    @staticmethod
    def validate_deduction(deduction: Optional[Decimal]) -> Tuple[bool, str]:
        """
        Validate Deduction (from VBA frmRABillEntry)
        VBA Logic: "Deduction must be numeric."
        """
        if deduction is not None and deduction < 0:
            return False, "Deduction cannot be negative."
        return True, "Valid"
    
    @staticmethod
    def validate_bill_number(db: Session, bill_number: str, exclude_id: Optional[int] = None) -> Tuple[bool, str]:
        """
        Validate RA bill number uniqueness (VBA field: ra_bill_no)
        """
        query = db.query(RABill).filter(RABill.ra_bill_no == bill_number)
        if exclude_id:
            query = query.filter(RABill.id != exclude_id)
        
        if query.first():
            return False, f"RA Bill number '{bill_number}' already exists"
        return True, "Valid"
    
    @staticmethod
    def validate_project_status(project: Project) -> Tuple[bool, str]:
        """Validate if project can have new bills"""
        if project.status == "cancelled":
            return False, "Cannot create bills for cancelled projects"
        return True, "Valid"
    
    @staticmethod
    def validate_date_range(start_date: date, end_date: date) -> Tuple[bool, str]:
        """Validate date range"""
        if start_date > end_date:
            return False, "Start date must be before end date"
        return True, "Valid"
    
    @staticmethod
    def validate_retention_percent(retention_percent: Decimal) -> Tuple[bool, str]:
        """Validate retention percentage"""
        if retention_percent < 0 or retention_percent > 100:
            return False, "Retention percentage must be between 0 and 100"
        return True, "Valid"
    
    @staticmethod
    def validate_gst_rates(cgst_rate: Decimal, sgst_rate: Decimal, igst_rate: Decimal) -> Tuple[bool, str]:
        """Validate GST rates"""
        if cgst_rate < 0 or sgst_rate < 0 or igst_rate < 0:
            return False, "GST rates cannot be negative"
        if cgst_rate > 100 or sgst_rate > 100 or igst_rate > 100:
            return False, "GST rates cannot exceed 100%"
        return True, "Valid"
    
    @staticmethod
    def validate_payment_amount(ra_bill: RABill, payment_amount: Decimal) -> Tuple[bool, str]:
        """Validate payment amount against bill"""
        remaining = ra_bill.net_payable - ra_bill.paid_amount
        if payment_amount > remaining:
            return False, f"Payment amount ({payment_amount}) exceeds remaining balance ({remaining})"
        if payment_amount <= 0:
            return False, "Payment amount must be greater than zero"
        return True, "Valid"

