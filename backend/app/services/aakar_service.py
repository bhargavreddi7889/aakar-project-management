"""
Aakar-specific Business Logic
Auto-company detection and business rules for Aakar Engineers & Contractors
"""
from typing import Tuple


class AakarService:
    """
    Service for Aakar-specific business logic
    """
    
    # Company constants
    COMPANY_AEC = "AEC"
    COMPANY_AIEPL = "AIEPL"
    COMPANY_AEC_FULL = "Aakar Engineers & Contractors"
    COMPANY_AIEPL_FULL = "Aakar Infra Engineers Pvt Ltd"
    COMPANY_GROUP = "Aakar Group"
    
    @classmethod
    def get_company_from_jan(cls, jan_no: str) -> Tuple[str, str]:
        """
        Auto-detect company based on JAN No format
        
        Business Rule from Aakar:
        • If JAN starts with 10 or 100 → Company = Aakar Engineers & Contractors (AEC)
        • If JAN starts with 20 or 200 → Company = Aakar Infra Engineers Pvt Ltd (AIEPL)
        
        Returns: (short_code, full_name)
        """
        jan_no = str(jan_no).strip()
        
        if jan_no.startswith("10") or jan_no.startswith("100"):
            return cls.COMPANY_AEC, cls.COMPANY_AEC_FULL
        elif jan_no.startswith("20") or jan_no.startswith("200"):
            return cls.COMPANY_AIEPL, cls.COMPANY_AIEPL_FULL
        else:
            # Default to Aakar Group
            return cls.COMPANY_GROUP, cls.COMPANY_GROUP
    
    @classmethod
    def get_full_company_name(cls, short_code: str) -> str:
        """
        Convert company short code to full name
        
        VBA Logic from modSummary:
        Select Case UCase(Trim(companyShort))
            Case "AEC": fullCompany = "Aakar Engineers & Contractors"
            Case "AIEPL": fullCompany = "Aakar Infra Engineers Pvt Ltd"
        End Select
        """
        short_code = str(short_code).strip().upper()
        
        if short_code == "AEC":
            return cls.COMPANY_AEC_FULL
        elif short_code == "AIEPL":
            return cls.COMPANY_AIEPL_FULL
        else:
            return cls.COMPANY_GROUP
    
    @classmethod
    def calculate_work_duration_days(cls, start_date, end_date) -> int:
        """
        Calculate work duration in days
        
        Excel Formula: Work Duration (Days) = End Date - Start Date
        """
        if start_date and end_date:
            delta = end_date - start_date
            return delta.days
        return 0
    
    @classmethod
    def calculate_work_value_including_gst(cls, work_value) -> float:
        """
        Calculate work value including GST
        
        Excel Formula: Work Value Including GST = Work Value * 1.18
        """
        if work_value:
            return float(work_value) * 1.18
        return 0.0

