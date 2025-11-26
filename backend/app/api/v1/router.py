"""
Main API Router - Combines all endpoint routers
"""
from fastapi import APIRouter

from app.api.v1.endpoints import auth, projects, ra_bills, gst_entries, reports, exports

api_router = APIRouter()

# Include all endpoint routers
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(projects.router, prefix="/projects", tags=["Projects"])
api_router.include_router(ra_bills.router, prefix="/ra-bills", tags=["RA Bills"])
api_router.include_router(gst_entries.router, prefix="/gst-entries", tags=["GST Entries"])
api_router.include_router(reports.router, prefix="/reports", tags=["Reports"])
api_router.include_router(exports.router, prefix="/exports", tags=["Exports & Downloads"])

