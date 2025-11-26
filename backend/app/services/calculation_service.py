"""
Business Logic Service - VBA Calculation Logic Converted to Python
This replaces all Excel VBA calculation macros
"""
from decimal import Decimal, ROUND_HALF_UP
from typing import Dict, Tuple


class CalculationService:
    """
    Service for all financial calculations
    Replicates VBA macro calculation logic
    """
    
    # GST Rates (from VBA: frmGSTEntry)
    DEFAULT_CGST_RATE = Decimal("9.0")
    DEFAULT_SGST_RATE = Decimal("9.0")
    DEFAULT_IGST_RATE = Decimal("18.0")  # Fixed GST Rate from VBA
    
    # VBA Logic Constants
    GST_RATE = Decimal("0.18")  # 18% as per VBA code
    
    @staticmethod
    def round_decimal(value: Decimal, decimal_places: int = 2) -> Decimal:
        """Round decimal to specified places (mimics Excel rounding)"""
        quantize_str = '0.' + '0' * decimal_places
        return value.quantize(Decimal(quantize_str), rounding=ROUND_HALF_UP)
    
    @classmethod
    def calculate_retention(
        cls,
        gross_amount: Decimal,
        retention_percent: Decimal
    ) -> Decimal:
        """
        Calculate retention amount
        Formula: Gross Amount × (Retention % / 100)
        """
        retention = gross_amount * (retention_percent / Decimal("100"))
        return cls.round_decimal(retention)
    
    @classmethod
    def calculate_amount_before_gst(
        cls,
        gross_amount: Decimal,
        retention_amount: Decimal,
        advance_deduction: Decimal = Decimal(0),
        other_deductions: Decimal = Decimal(0)
    ) -> Decimal:
        """
        Calculate amount before GST
        Formula: Gross Amount - Retention - Advance Deduction - Other Deductions
        """
        amount = gross_amount - retention_amount - advance_deduction - other_deductions
        return cls.round_decimal(amount)
    
    @classmethod
    def calculate_gst(
        cls,
        taxable_amount: Decimal,
        is_interstate: bool = False,
        cgst_rate: Decimal = None,
        sgst_rate: Decimal = None,
        igst_rate: Decimal = None
    ) -> Dict[str, Decimal]:
        """
        Calculate GST amounts based on interstate or intrastate
        Returns: Dict with cgst_amount, sgst_amount, igst_amount, total_gst
        
        VBA Logic:
        If Interstate:
            IGST = Taxable Amount × (IGST Rate / 100)
        Else:
            CGST = Taxable Amount × (CGST Rate / 100)
            SGST = Taxable Amount × (SGST Rate / 100)
        """
        cgst_rate = cgst_rate or cls.DEFAULT_CGST_RATE
        sgst_rate = sgst_rate or cls.DEFAULT_SGST_RATE
        igst_rate = igst_rate or cls.DEFAULT_IGST_RATE
        
        if is_interstate:
            # Interstate: IGST only
            igst_amount = taxable_amount * (igst_rate / Decimal("100"))
            return {
                "cgst_amount": Decimal(0),
                "sgst_amount": Decimal(0),
                "igst_amount": cls.round_decimal(igst_amount),
                "total_gst": cls.round_decimal(igst_amount),
                "cgst_rate": Decimal(0),
                "sgst_rate": Decimal(0),
                "igst_rate": igst_rate
            }
        else:
            # Intrastate: CGST + SGST
            cgst_amount = taxable_amount * (cgst_rate / Decimal("100"))
            sgst_amount = taxable_amount * (sgst_rate / Decimal("100"))
            total_gst = cgst_amount + sgst_amount
            return {
                "cgst_amount": cls.round_decimal(cgst_amount),
                "sgst_amount": cls.round_decimal(sgst_amount),
                "igst_amount": Decimal(0),
                "total_gst": cls.round_decimal(total_gst),
                "cgst_rate": cgst_rate,
                "sgst_rate": sgst_rate,
                "igst_rate": Decimal(0)
            }
    
    @classmethod
    def calculate_net_payable(
        cls,
        amount_before_gst: Decimal,
        total_gst: Decimal
    ) -> Decimal:
        """
        Calculate final net payable amount
        Formula: Amount Before GST + Total GST
        """
        net_payable = amount_before_gst + total_gst
        return cls.round_decimal(net_payable)
    
    @classmethod
    def calculate_ra_bill(
        cls,
        gross_amount: Decimal,
        retention_percent: Decimal,
        advance_deduction: Decimal,
        other_deductions: Decimal,
        is_interstate: bool
    ) -> Dict[str, Decimal]:
        """
        Complete RA Bill calculation pipeline
        This replaces the entire VBA calculation macro for RA Bills
        
        Returns all calculated fields for RA Bill
        """
        # Step 1: Calculate retention
        retention_amount = cls.calculate_retention(gross_amount, retention_percent)
        
        # Step 2: Calculate amount before GST
        amount_before_gst = cls.calculate_amount_before_gst(
            gross_amount,
            retention_amount,
            advance_deduction,
            other_deductions
        )
        
        # Step 3: Calculate GST
        gst_details = cls.calculate_gst(amount_before_gst, is_interstate)
        
        # Step 4: Calculate net payable
        net_payable = cls.calculate_net_payable(
            amount_before_gst,
            gst_details["total_gst"]
        )
        
        return {
            "retention_amount": retention_amount,
            "amount_before_gst": amount_before_gst,
            "cgst_rate": gst_details["cgst_rate"],
            "sgst_rate": gst_details["sgst_rate"],
            "igst_rate": gst_details["igst_rate"],
            "cgst_amount": gst_details["cgst_amount"],
            "sgst_amount": gst_details["sgst_amount"],
            "igst_amount": gst_details["igst_amount"],
            "total_gst": gst_details["total_gst"],
            "net_payable": net_payable
        }
    
    @classmethod
    def calculate_net_pay_simple(
        cls,
        basic_amount: Decimal,
        deduction: Decimal = Decimal(0)
    ) -> Decimal:
        """
        Simple Net Pay Calculation from VBA frmRABillEntry
        VBA Logic: netAmt = basicAmt - deductAmt
        
        This is the basic formula used in RA Bill Entry form
        """
        net_pay = basic_amount - deduction
        return cls.round_decimal(net_pay)
    
    @classmethod
    def calculate_gst_entry(
        cls,
        taxable_amount: Decimal,
        is_interstate: bool = True  # Default to IGST as per VBA
    ) -> Dict[str, Decimal]:
        """
        Calculate GST for a GST entry (input/output)
        VBA Logic from frmGSTEntry:
        - GST Rate = 18%
        - IGST = Taxable * 0.18
        - Invoice Value = Taxable + IGST
        """
        # VBA uses fixed 18% IGST
        igst = taxable_amount * cls.GST_RATE
        total_invoice_value = taxable_amount + igst
        
        return {
            "cgst_amount": Decimal(0),
            "sgst_amount": Decimal(0),
            "igst_amount": cls.round_decimal(igst),
            "total_gst": cls.round_decimal(igst),
            "cgst_rate": Decimal(0),
            "sgst_rate": Decimal(0),
            "igst_rate": cls.DEFAULT_IGST_RATE,
            "total_invoice_value": cls.round_decimal(total_invoice_value)
        }
    
    @classmethod
    def validate_bill_amount(cls, amount: Decimal) -> Tuple[bool, str]:
        """
        Validation logic (replaces VBA validation)
        """
        if amount <= 0:
            return False, "Amount must be greater than zero"
        if amount > Decimal("999999999.99"):
            return False, "Amount exceeds maximum limit"
        return True, "Valid"

