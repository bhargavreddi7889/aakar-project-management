"""
GST Entry Endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.db.session import get_db
from app.core.security import get_current_active_user
from app.models.user import User
from app.models.project import Project
from app.models.gst_entry import GSTEntry
from app.schemas.gst_entry import GSTEntryCreate, GSTEntryUpdate, GSTEntryResponse
from app.services.calculation_service import CalculationService

router = APIRouter()


@router.post("/", response_model=GSTEntryResponse, status_code=status.HTTP_201_CREATED)
def create_gst_entry(
    entry_in: GSTEntryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create new GST entry with automatic GST calculation"""
    # Validate project exists
    project = db.query(Project).filter(Project.id == entry_in.project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Calculate GST amounts
    calculations = CalculationService.calculate_gst_entry(
        taxable_amount=entry_in.taxable_amount,
        is_interstate=entry_in.is_interstate
    )
    
    # Create GST entry
    gst_entry = GSTEntry(
        **entry_in.model_dump(),
        **calculations,
        created_by=current_user.id
    )
    
    db.add(gst_entry)
    db.commit()
    db.refresh(gst_entry)
    
    return gst_entry


@router.get("/", response_model=List[GSTEntryResponse])
def list_gst_entries(
    skip: int = 0,
    limit: int = 100,
    project_id: int = None,
    entry_type: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """List all GST entries with filters"""
    query = db.query(GSTEntry)
    
    if project_id:
        query = query.filter(GSTEntry.project_id == project_id)
    
    if entry_type:
        query = query.filter(GSTEntry.entry_type == entry_type)
    
    entries = query.order_by(GSTEntry.invoice_date.desc()).offset(skip).limit(limit).all()
    return entries


@router.get("/{entry_id}", response_model=GSTEntryResponse)
def get_gst_entry(
    entry_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get GST entry by ID"""
    entry = db.query(GSTEntry).filter(GSTEntry.id == entry_id).first()
    
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="GST Entry not found"
        )
    
    return entry


@router.put("/{entry_id}", response_model=GSTEntryResponse)
def update_gst_entry(
    entry_id: int,
    entry_in: GSTEntryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update GST entry with recalculation"""
    entry = db.query(GSTEntry).filter(GSTEntry.id == entry_id).first()
    
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="GST Entry not found"
        )
    
    # Update fields
    update_data = entry_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(entry, field, value)
    
    # Recalculate if taxable amount or interstate flag changed
    if 'taxable_amount' in update_data or 'is_interstate' in update_data:
        calculations = CalculationService.calculate_gst_entry(
            taxable_amount=entry.taxable_amount,
            is_interstate=entry.is_interstate
        )
        
        for field, value in calculations.items():
            setattr(entry, field, value)
    
    db.commit()
    db.refresh(entry)
    
    return entry


@router.delete("/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_gst_entry(
    entry_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Delete GST entry"""
    entry = db.query(GSTEntry).filter(GSTEntry.id == entry_id).first()
    
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="GST Entry not found"
        )
    
    db.delete(entry)
    db.commit()
    
    return None

