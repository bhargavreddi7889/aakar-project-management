"""
Export Endpoints - Download data in various formats
"""
from fastapi import APIRouter, Depends, Response, HTTPException, status
from sqlalchemy.orm import Session
import json

from app.db.session import get_db
from app.core.security import get_current_active_user
from app.models.user import User
from app.services.export_service import ExportService

router = APIRouter()


@router.get("/project-summary/{jan_no}")
def export_project_summary_json(
    jan_no: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Export project summary as JSON
    VBA: SaveSummaryAsFiles from modSummary.bas
    """
    data = ExportService.export_project_summary_to_dict(db, jan_no)
    if not data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"JAN No '{jan_no}' not found"
        )
    
    filename = ExportService.generate_filename("ProjectSummary", jan_no, "json")
    
    return Response(
        content=json.dumps(data, indent=2),
        media_type="application/json",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        }
    )


@router.get("/projects/csv")
def export_all_projects_csv(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Export all projects to CSV
    """
    csv_content = ExportService.export_all_projects_to_csv(db)
    filename = ExportService.generate_filename("AllProjects", extension="csv")
    
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        }
    )


@router.get("/ra-bills/csv")
def export_all_ra_bills_csv(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Export all RA Bills to CSV
    """
    csv_content = ExportService.export_all_ra_bills_to_csv(db)
    filename = ExportService.generate_filename("AllRABills", extension="csv")
    
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        }
    )


@router.get("/gst-entries/csv")
def export_all_gst_entries_csv(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Export all GST Entries to CSV
    """
    csv_content = ExportService.export_all_gst_entries_to_csv(db)
    filename = ExportService.generate_filename("AllGSTEntries", extension="csv")
    
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        }
    )

