"""
Project Management Endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.db.session import get_db
from app.core.security import get_current_active_user
from app.models.user import User
from app.models.project import Project
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectResponse, ProjectSummary
from app.services.validation_service import ValidationService
from app.services.report_service import ReportService
from app.services.aakar_service import AakarService

router = APIRouter()


@router.post("/", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    project_in: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create a new project"""
    # Validate JAN No uniqueness (Aakar requirement)
    if hasattr(project_in, 'jan_no') and project_in.jan_no:
        is_valid, message = ValidationService.validate_jan_no(db, project_in.jan_no)
        if not is_valid:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=message)
        
        # Auto-detect company from JAN No (Aakar business rule)
        # 10/100 = AEC, 20/200 = AIEPL
        company_code, company_full = AakarService.get_company_from_jan(project_in.jan_no)
    
    # Validate project code uniqueness (if provided)
    if hasattr(project_in, 'project_code') and project_in.project_code:
        is_valid, message = ValidationService.validate_project_code(db, project_in.project_code)
        if not is_valid:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=message)
    
    # Validate dates if provided
    if project_in.start_date and project_in.expected_completion_date:
        is_valid, message = ValidationService.validate_date_range(
            project_in.start_date,
            project_in.expected_completion_date
        )
        if not is_valid:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=message)
    
    # Create project with auto-detected company
    project_data = project_in.model_dump()
    
    # Auto-detect and set company (Aakar logic)
    if hasattr(project_in, 'jan_no') and project_in.jan_no:
        company_code, company_full = AakarService.get_company_from_jan(project_in.jan_no)
        project_data['aec_aiepl'] = company_code
        
        # Also set legacy fields for compatibility
        project_data['project_code'] = project_in.jan_no if hasattr(project_in, 'jan_no') else None
        project_data['project_name'] = project_in.work_name if hasattr(project_in, 'work_name') else None
        project_data['client_name'] = project_in.client if hasattr(project_in, 'client') else None
        project_data['location'] = project_in.site_place if hasattr(project_in, 'site_place') else None
        project_data['contract_value'] = project_in.work_value if hasattr(project_in, 'work_value') else None
        
        # Calculate work duration if dates provided
        if hasattr(project_in, 'start_date_po') and hasattr(project_in, 'end_date_po'):
            if project_in.start_date_po and project_in.end_date_po:
                project_data['work_duration_days'] = AakarService.calculate_work_duration_days(
                    project_in.start_date_po, 
                    project_in.end_date_po
                )
        
        # Calculate work value including GST
        if hasattr(project_in, 'work_value') and project_in.work_value:
            project_data['work_value_including_gst'] = AakarService.calculate_work_value_including_gst(
                project_in.work_value
            )
    
    project = Project(
        **project_data,
        created_by=current_user.id
    )
    
    db.add(project)
    db.commit()
    db.refresh(project)
    
    return project


@router.get("/", response_model=List[ProjectResponse])
def list_projects(
    skip: int = 0,
    limit: int = 100,
    status: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """List all projects"""
    query = db.query(Project)
    
    if status:
        query = query.filter(Project.status == status)
    
    projects = query.offset(skip).limit(limit).all()
    return projects


@router.get("/by-jan/{jan_no}")
def get_project_by_jan(
    jan_no: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Get project by JAN No (PRIMARY KEY for Aakar system)
    VBA: GetProjectRowByJAN from modProjects.bas
    """
    from sqlalchemy import func
    
    project = db.query(Project).filter(
        func.upper(func.trim(Project.jan_no)) == func.upper(func.trim(jan_no))
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"JAN No '{jan_no}' not found in Project Master"
        )
    return project


@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get project by ID"""
    project = db.query(Project).filter(Project.id == project_id).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    return project


@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    project_in: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update project"""
    project = db.query(Project).filter(Project.id == project_id).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Update fields
    update_data = project_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(project, field, value)
    
    db.commit()
    db.refresh(project)
    
    return project


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Delete project"""
    project = db.query(Project).filter(Project.id == project_id).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    db.delete(project)
    db.commit()
    
    return None


@router.get("/{project_id}/summary")
def get_project_summary(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get project summary with financial details"""
    summary = ReportService.get_project_summary(db, project_id)
    
    if not summary:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    return summary

