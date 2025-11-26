"""
Report Service - Generate summaries and reports
Replaces VBA reporting logic
"""
from typing import List, Dict, Any
from decimal import Decimal
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.project import Project
from app.models.ra_bill import RABill
from app.models.gst_entry import GSTEntry


class ReportService:
    """
    Service for generating reports and summaries
    """
    
    @staticmethod
    def get_project_summary(db: Session, project_id: int) -> Dict[str, Any]:
        """
        Get comprehensive project summary
        Replicates VBA project summary report (modSummary.bas)
        """
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            return None
        
        # Get all RA bills for project
        ra_bills = db.query(RABill).filter(RABill.project_id == project_id).all()
        
        total_billed = sum(bill.net_payable or Decimal(0) for bill in ra_bills)
        total_paid = sum(bill.paid_amount or Decimal(0) for bill in ra_bills)
        outstanding = total_billed - total_paid
        
        billing_percentage = 0.0
        if project.contract_value and project.contract_value > 0:
            billing_percentage = float((total_billed / project.contract_value) * 100)
        
        return {
            "project": project,
            "total_bills": len(ra_bills),
            "total_billed": total_billed,
            "total_paid": total_paid,
            "outstanding_amount": outstanding,
            "billing_percentage": round(billing_percentage, 2),
            "contract_value": project.contract_value or Decimal(0),
            "advance_received": project.advance_received or Decimal(0),
            "bills": ra_bills
        }
    
    @staticmethod
    def get_project_summary_by_jan(db: Session, jan_no: str) -> Dict[str, Any]:
        """
        Get project summary by JAN No (VBA: GenerateProjectSummary in modSummary.bas)
        
        VBA Logic:
        - Get project details by JAN No
        - Get all RA bills for that JAN
        - Calculate totals: Basic Amount, Deduction, Net Pay
        - Include full project details
        """
        project = db.query(Project).filter(Project.jan_no == jan_no).first()
        if not project:
            return None
        
        # Get all RA bills for this JAN
        ra_bills = db.query(RABill).filter(RABill.jan_no == jan_no).all()
        
        # VBA calculates these totals
        sum_basic = sum(bill.basic_amount or Decimal(0) for bill in ra_bills)
        sum_deduction = sum(bill.deduction or Decimal(0) for bill in ra_bills)
        sum_net_pay = sum(bill.net_pay or Decimal(0) for bill in ra_bills)
        
        # Company full name (VBA logic)
        company_name = "Aakar Group"
        if project.aec_aiepl:
            if project.aec_aiepl.upper() == "AEC":
                company_name = "Aakar Engineers & Contractors"
            elif project.aec_aiepl.upper() == "AIEPL":
                company_name = "Aakar Infra Engineers Pvt Ltd"
        
        return {
            "jan_no": jan_no,
            "company_full_name": company_name,
            "project": {
                "jan_no": project.jan_no,
                "client": project.client,
                "work_name": project.work_name,
                "site_place": project.site_place,
                "po_loa_no": project.po_loa_no,
                "work_order_no": project.work_order_no,
                "work_value": project.work_value,
                "aec_aiepl": project.aec_aiepl,
                "eic_aakar": project.eic_aakar,
                "eic_client": project.eic_client,
                "client_billing_address": project.client_billing_address,
                "start_date_po": project.start_date_po,
                "actual_start_date": project.actual_start_date,
                "end_date_po": project.end_date_po,
                "actual_end_date": project.actual_end_date,
                "work_status": project.work_status,
                "bg_sd_status": project.bg_sd_status,
            },
            "ra_bills": [
                {
                    "ra_bill_no": bill.ra_bill_no,
                    "ra_bill_date": bill.ra_bill_date,
                    "basic_amount": bill.basic_amount,
                    "deduction": bill.deduction,
                    "net_pay": bill.net_pay,
                }
                for bill in ra_bills
            ],
            "totals": {
                "sum_basic_amount": sum_basic,
                "sum_deduction": sum_deduction,
                "sum_net_pay": sum_net_pay,
            },
            "total_bills_count": len(ra_bills),
        }
    
    @staticmethod
    def get_all_projects_summary(db: Session) -> List[Dict[str, Any]]:
        """Get summary for all projects"""
        projects = db.query(Project).all()
        summaries = []
        
        for project in projects:
            summary = ReportService.get_project_summary(db, project.id)
            if summary:
                summaries.append(summary)
        
        return summaries
    
    @staticmethod
    def get_gst_summary(db: Session, start_date=None, end_date=None) -> Dict[str, Decimal]:
        """
        Generate GST summary report
        Calculates net GST liability
        """
        query = db.query(GSTEntry)
        
        if start_date:
            query = query.filter(GSTEntry.invoice_date >= start_date)
        if end_date:
            query = query.filter(GSTEntry.invoice_date <= end_date)
        
        entries = query.all()
        
        output_gst = Decimal(0)
        input_gst = Decimal(0)
        output_cgst = Decimal(0)
        output_sgst = Decimal(0)
        output_igst = Decimal(0)
        input_cgst = Decimal(0)
        input_sgst = Decimal(0)
        input_igst = Decimal(0)
        
        for entry in entries:
            if entry.entry_type == "output":
                output_gst += entry.total_gst or Decimal(0)
                output_cgst += entry.cgst_amount or Decimal(0)
                output_sgst += entry.sgst_amount or Decimal(0)
                output_igst += entry.igst_amount or Decimal(0)
            elif entry.entry_type == "input":
                input_gst += entry.total_gst or Decimal(0)
                input_cgst += entry.cgst_amount or Decimal(0)
                input_sgst += entry.sgst_amount or Decimal(0)
                input_igst += entry.igst_amount or Decimal(0)
        
        net_gst_liability = output_gst - input_gst
        net_cgst = output_cgst - input_cgst
        net_sgst = output_sgst - input_sgst
        net_igst = output_igst - input_igst
        
        return {
            "total_output_gst": output_gst,
            "total_input_gst": input_gst,
            "net_gst_liability": net_gst_liability,
            "output_cgst": output_cgst,
            "output_sgst": output_sgst,
            "output_igst": output_igst,
            "input_cgst": input_cgst,
            "input_sgst": input_sgst,
            "input_igst": input_igst,
            "net_cgst_liability": net_cgst,
            "net_sgst_liability": net_sgst,
            "net_igst_liability": net_igst
        }
    
    @staticmethod
    def get_outstanding_bills(db: Session) -> List[RABill]:
        """Get all outstanding (unpaid/partially paid) bills"""
        return db.query(RABill).filter(
            RABill.payment_status.in_(["pending", "partial"])
        ).all()
    
    @staticmethod
    def get_dashboard_stats(db: Session) -> Dict[str, Any]:
        """
        Get dashboard statistics
        """
        total_projects = db.query(func.count(Project.id)).scalar()
        active_projects = db.query(func.count(Project.id)).filter(
            Project.status == "active"
        ).scalar()
        
        total_bills = db.query(func.count(RABill.id)).scalar()
        
        total_billed = db.query(func.sum(RABill.net_payable)).scalar() or Decimal(0)
        total_paid = db.query(func.sum(RABill.paid_amount)).scalar() or Decimal(0)
        total_outstanding = total_billed - total_paid
        
        pending_bills_count = db.query(func.count(RABill.id)).filter(
            RABill.payment_status == "pending"
        ).scalar()
        
        return {
            "total_projects": total_projects,
            "active_projects": active_projects,
            "total_bills": total_bills,
            "total_billed": total_billed,
            "total_paid": total_paid,
            "total_outstanding": total_outstanding,
            "pending_bills_count": pending_bills_count
        }

