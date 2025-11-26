"""
Reports and Summaries Endpoints
"""
from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session
from datetime import date
from typing import Optional

from app.db.session import get_db
from app.core.security import get_current_active_user
from app.models.user import User
from app.services.report_service import ReportService
from app.services.aakar_service import AakarService

router = APIRouter()


@router.get("/dashboard")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get dashboard statistics"""
    stats = ReportService.get_dashboard_stats(db)
    return stats


@router.get("/projects-summary")
def get_all_projects_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get summary for all projects"""
    summaries = ReportService.get_all_projects_summary(db)
    return summaries


@router.get("/gst-summary")
def get_gst_summary(
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get GST summary report"""
    summary = ReportService.get_gst_summary(db, start_date, end_date)
    return summary


@router.get("/outstanding-bills")
def get_outstanding_bills(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get all outstanding bills"""
    bills = ReportService.get_outstanding_bills(db)
    return bills


@router.get("/project-summary-by-jan/{jan_no}")
def get_project_summary_by_jan(
    jan_no: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Get complete project summary by JAN No
    VBA: GenerateProjectSummary from modSummary.bas
    
    Returns:
    - Full project details
    - All RA bills for this JAN
    - Totals: Basic Amount, Deduction, Net Pay
    """
    summary = ReportService.get_project_summary_by_jan(db, jan_no)
    if not summary:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"JAN No '{jan_no}' not found in Project Master."
        )
    return summary

