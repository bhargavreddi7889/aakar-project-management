"""
RA Bill Endpoints - Running Account Billing
All VBA billing logic converted to API endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.db.session import get_db
from app.core.security import get_current_active_user
from app.models.user import User
from app.models.project import Project
from app.models.ra_bill import RABill
from app.schemas.ra_bill import (
    RABillCreate,
    RABillUpdate,
    RABillResponse,
    RABillWithProject,
    PaymentUpdate
)
from app.services.calculation_service import CalculationService
from app.services.validation_service import ValidationService

router = APIRouter()


@router.post("/", response_model=RABillResponse, status_code=status.HTTP_201_CREATED)
def create_ra_bill(
    bill_in: RABillCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Create new RA Bill with automatic calculations
    Replicates VBA bill creation macro
    """
    # VBA Validation from frmRABillEntry
    
    # 1. Validate JAN No exists (VBA: LoadProjectDetails check)
    if hasattr(bill_in, 'jan_no') and bill_in.jan_no:
        is_valid, message = ValidationService.validate_jan_exists(db, bill_in.jan_no)
        if not is_valid:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=message)
    
    # 2. Validate project exists
    project = db.query(Project).filter(Project.id == bill_in.project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # 3. Validate Basic Amount (VBA validation)
    is_valid, message = ValidationService.validate_basic_amount(bill_in.basic_amount)
    if not is_valid:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=message)
    
    # 4. Validate Deduction (VBA validation)
    is_valid, message = ValidationService.validate_deduction(bill_in.deduction)
    if not is_valid:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=message)
    
    # 5. Validate project status
    is_valid, message = ValidationService.validate_project_status(project)
    if not is_valid:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=message)
    
    # 6. Validate bill number uniqueness
    is_valid, message = ValidationService.validate_bill_number(db, bill_in.ra_bill_no)
    if not is_valid:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=message)
    
    # VBA Simple Calculation from frmRABillEntry:
    # net_pay = basic_amount - deduction
    net_pay = CalculationService.calculate_net_pay_simple(
        basic_amount=bill_in.basic_amount,
        deduction=bill_in.deduction or Decimal(0)
    )
    
    # For advanced calculations (retention, GST, etc.) if needed
    calculations = CalculationService.calculate_ra_bill(
        gross_amount=bill_in.basic_amount,
        retention_percent=bill_in.retention_percent,
        advance_deduction=bill_in.advance_deduction,
        other_deductions=bill_in.other_deductions,
        is_interstate=project.is_interstate
    ) if bill_in.retention_percent else {}
    
    # Create RA Bill with calculated values
    ra_bill = RABill(
        **bill_in.model_dump(),
        **calculations,
        created_by=current_user.id
    )
    
    db.add(ra_bill)
    db.commit()
    db.refresh(ra_bill)
    
    return ra_bill


@router.get("/", response_model=List[RABillResponse])
def list_ra_bills(
    skip: int = 0,
    limit: int = 100,
    project_id: int = None,
    payment_status: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """List all RA Bills with filters"""
    query = db.query(RABill)
    
    if project_id:
        query = query.filter(RABill.project_id == project_id)
    
    if payment_status:
        query = query.filter(RABill.payment_status == payment_status)
    
    bills = query.order_by(RABill.bill_date.desc()).offset(skip).limit(limit).all()
    return bills


@router.get("/by-jan/{jan_no}")
def get_ra_bills_by_jan(
    jan_no: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Get all RA Bills for a JAN No
    VBA: Loads RA Bills dropdown in frmGSTEntry
    """
    from sqlalchemy import func
    
    bills = db.query(RABill).filter(
        func.upper(func.trim(RABill.jan_no)) == func.upper(func.trim(jan_no))
    ).order_by(RABill.ra_bill_date.desc()).all()
    
    return bills


@router.get("/{bill_id}", response_model=RABillResponse)
def get_ra_bill(
    bill_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get RA Bill by ID"""
    bill = db.query(RABill).filter(RABill.id == bill_id).first()
    
    if not bill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="RA Bill not found"
        )
    
    return bill


@router.put("/{bill_id}", response_model=RABillResponse)
def update_ra_bill(
    bill_id: int,
    bill_in: RABillUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Update RA Bill with recalculation
    """
    bill = db.query(RABill).filter(RABill.id == bill_id).first()
    
    if not bill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="RA Bill not found"
        )
    
    # Get project for calculations
    project = db.query(Project).filter(Project.id == bill.project_id).first()
    
    # Update basic fields
    update_data = bill_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(bill, field, value)
    
    # Recalculate if financial fields changed
    if any(k in update_data for k in ['gross_amount', 'retention_percent', 'advance_deduction', 'other_deductions']):
        calculations = CalculationService.calculate_ra_bill(
            gross_amount=bill.gross_amount,
            retention_percent=bill.retention_percent,
            advance_deduction=bill.advance_deduction,
            other_deductions=bill.other_deductions,
            is_interstate=project.is_interstate
        )
        
        for field, value in calculations.items():
            setattr(bill, field, value)
    
    db.commit()
    db.refresh(bill)
    
    return bill


@router.post("/{bill_id}/payment", response_model=RABillResponse)
def record_payment(
    bill_id: int,
    payment: PaymentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Record payment against RA Bill"""
    bill = db.query(RABill).filter(RABill.id == bill_id).first()
    
    if not bill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="RA Bill not found"
        )
    
    # Validate payment amount
    is_valid, message = ValidationService.validate_payment_amount(bill, payment.paid_amount)
    if not is_valid:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=message)
    
    # Update payment details
    bill.paid_amount = bill.paid_amount + payment.paid_amount
    bill.payment_date = payment.payment_date
    bill.payment_reference = payment.payment_reference
    
    # Update payment status
    if bill.paid_amount >= bill.net_payable:
        bill.payment_status = "paid"
    elif bill.paid_amount > 0:
        bill.payment_status = "partial"
    else:
        bill.payment_status = "pending"
    
    db.commit()
    db.refresh(bill)
    
    return bill


@router.delete("/{bill_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_ra_bill(
    bill_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Delete RA Bill"""
    bill = db.query(RABill).filter(RABill.id == bill_id).first()
    
    if not bill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="RA Bill not found"
        )
    
    db.delete(bill)
    db.commit()
    
    return None

