"""
Export Service - Generate Excel and CSV exports
Provides download functionality for all sections
"""
from typing import List, Dict, Any
from io import BytesIO
from datetime import datetime
from sqlalchemy.orm import Session
import csv
import json

from app.models.project import Project
from app.models.ra_bill import RABill
from app.models.gst_entry import GSTEntry
from app.services.aakar_service import AakarService


class ExportService:
    """
    Service for exporting data to various formats
    """
    
    @staticmethod
    def export_project_summary_to_dict(db: Session, jan_no: str) -> Dict[str, Any]:
        """
        Export project summary as dictionary (for JSON/Excel)
        VBA: SaveSummaryAsFiles from modSummary.bas
        """
        project = db.query(Project).filter(Project.jan_no == jan_no).first()
        if not project:
            return None
        
        ra_bills = db.query(RABill).filter(RABill.jan_no == jan_no).all()
        
        company_full = AakarService.get_full_company_name(project.aec_aiepl or "")
        
        # Calculate totals
        sum_basic = sum(bill.basic_amount or 0 for bill in ra_bills)
        sum_deduction = sum(bill.deduction or 0 for bill in ra_bills)
        sum_net_pay = sum(bill.net_pay or 0 for bill in ra_bills)
        
        return {
            "company": company_full,
            "jan_no": project.jan_no,
            "client": project.client,
            "work_name": project.work_name,
            "site_place": project.site_place,
            "po_loa_no": project.po_loa_no,
            "work_order_no": project.work_order_no,
            "work_value": float(project.work_value) if project.work_value else 0,
            "aec_aiepl": project.aec_aiepl,
            "eic_aakar": project.eic_aakar,
            "eic_client": project.eic_client,
            "start_date_po": project.start_date_po.isoformat() if project.start_date_po else None,
            "actual_start_date": project.actual_start_date.isoformat() if project.actual_start_date else None,
            "end_date_po": project.end_date_po.isoformat() if project.end_date_po else None,
            "actual_end_date": project.actual_end_date.isoformat() if project.actual_end_date else None,
            "work_status": project.work_status,
            "bg_sd_status": project.bg_sd_status,
            "client_billing_address": project.client_billing_address,
            "ra_bills": [
                {
                    "ra_bill_no": bill.ra_bill_no,
                    "ra_bill_date": bill.ra_bill_date.isoformat() if bill.ra_bill_date else None,
                    "basic_amount": float(bill.basic_amount) if bill.basic_amount else 0,
                    "deduction": float(bill.deduction) if bill.deduction else 0,
                    "net_pay": float(bill.net_pay) if bill.net_pay else 0,
                }
                for bill in ra_bills
            ],
            "totals": {
                "sum_basic_amount": float(sum_basic),
                "sum_deduction": float(sum_deduction),
                "sum_net_pay": float(sum_net_pay),
            },
            "generated_at": datetime.now().isoformat()
        }
    
    @staticmethod
    def export_all_projects_to_csv(db: Session) -> str:
        """
        Export all projects to CSV format
        """
        projects = db.query(Project).all()
        
        output = BytesIO()
        writer = csv.writer(output)
        
        # Header
        writer.writerow([
            "JAN No", "PO/LOA No", "Work Order No", "Work Name", "Site Place",
            "EIC at Aakar", "Client", "EIC at Client", "Start Date PO",
            "Actual Start Date", "End Date PO", "Actual End Date",
            "Work Value", "AEC/AIEPL", "Work Status", "BG/SD Status"
        ])
        
        # Data rows
        for p in projects:
            writer.writerow([
                p.jan_no or "",
                p.po_loa_no or "",
                p.work_order_no or "",
                p.work_name or "",
                p.site_place or "",
                p.eic_aakar or "",
                p.client or "",
                p.eic_client or "",
                p.start_date_po or "",
                p.actual_start_date or "",
                p.end_date_po or "",
                p.actual_end_date or "",
                p.work_value or 0,
                p.aec_aiepl or "",
                p.work_status or "",
                p.bg_sd_status or ""
            ])
        
        return output.getvalue().decode('utf-8')
    
    @staticmethod
    def export_all_ra_bills_to_csv(db: Session) -> str:
        """
        Export all RA Bills to CSV format
        """
        bills = db.query(RABill).all()
        
        output = BytesIO()
        writer = csv.writer(output)
        
        # Header
        writer.writerow([
            "JAN No", "RA Bill No", "RA Bill Date", "Client", "Work Name",
            "Site Place", "PO/LOA No", "Work Order No", "Work Value",
            "Basic Amount", "Deduction", "Net Pay", "AEC/AIEPL", "Remark"
        ])
        
        # Data rows
        for bill in bills:
            writer.writerow([
                bill.jan_no or "",
                bill.ra_bill_no or "",
                bill.ra_bill_date or "",
                bill.client_name or "",
                bill.work_name or "",
                bill.site_place or "",
                bill.po_loa_no or "",
                bill.work_order_no or "",
                bill.work_value or 0,
                bill.basic_amount or 0,
                bill.deduction or 0,
                bill.net_pay or 0,
                bill.company_name or "",
                bill.remark or ""
            ])
        
        return output.getvalue().decode('utf-8')
    
    @staticmethod
    def export_all_gst_entries_to_csv(db: Session) -> str:
        """
        Export all GST Entries to CSV format
        """
        entries = db.query(GSTEntry).all()
        
        output = BytesIO()
        writer = csv.writer(output)
        
        # Header
        writer.writerow([
            "JAN No", "RA Bill No", "Company", "Client", "Work Name", "Site Place",
            "RA Bill Date", "Invoice Date", "Invoice No", "Filing Month",
            "Taxable Value", "GST Rate", "IGST Amount", "Invoice Value",
            "Interest", "Payment Date", "Payment Details", "Filed Status",
            "Sub Vendor", "Sub Vendor Email", "Remark"
        ])
        
        # Data rows
        for entry in entries:
            writer.writerow([
                entry.jan_no or "",
                entry.ra_bill_no or "",
                entry.company or "",
                entry.client or "",
                entry.work_name or "",
                entry.site_place or "",
                entry.ra_bill_date or "",
                entry.invoice_date or "",
                entry.invoice_no or "",
                entry.filing_month or "",
                entry.taxable_value or 0,
                entry.gst_rate or 0,
                entry.igst_amount or 0,
                entry.invoice_value or 0,
                entry.interest or 0,
                entry.payment_date or "",
                entry.payment_details or "",
                entry.filed_status or "",
                entry.sub_vendor or "",
                entry.sub_vendor_email or "",
                entry.remark or ""
            ])
        
        return output.getvalue().decode('utf-8')
    
    @staticmethod
    def generate_filename(prefix: str, jan_no: str = None, extension: str = "csv") -> str:
        """
        Generate standardized filename for exports
        VBA: basePath = "ProjectSummary_" & janNo & ".xlsx"
        """
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        if jan_no:
            return f"{prefix}_{jan_no}_{timestamp}.{extension}"
        return f"{prefix}_{timestamp}.{extension}"

