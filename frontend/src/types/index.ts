/**
 * TypeScript type definitions matching backend schemas
 */

export interface Project {
  id: number
  project_code: string
  project_name: string
  client_name?: string
  location?: string
  contract_value?: number
  advance_received?: number
  start_date?: string
  expected_completion_date?: string
  actual_completion_date?: string
  status: 'active' | 'completed' | 'on_hold' | 'cancelled'
  gst_applicable: boolean
  is_interstate: boolean
  description?: string
  remarks?: string
  created_by?: number
  created_at: string
  updated_at?: string
}

export interface RABill {
  id: number
  project_id: number
  bill_number: string
  bill_date: string
  ra_number?: string
  gross_amount: number
  retention_percent: number
  retention_amount?: number
  advance_deduction: number
  other_deductions: number
  deduction_remarks?: string
  amount_before_gst?: number
  cgst_rate?: number
  sgst_rate?: number
  igst_rate?: number
  cgst_amount?: number
  sgst_amount?: number
  igst_amount?: number
  total_gst?: number
  net_payable?: number
  payment_status: 'pending' | 'partial' | 'paid'
  paid_amount?: number
  payment_date?: string
  payment_reference?: string
  remarks?: string
  created_by?: number
  created_at: string
  updated_at?: string
}

export interface GSTEntry {
  id: number
  project_id: number
  ra_bill_id?: number
  entry_type: 'input' | 'output'
  transaction_type?: string
  invoice_number: string
  invoice_date: string
  party_name: string
  party_gstin?: string
  party_state?: string
  taxable_amount: number
  cgst_rate?: number
  sgst_rate?: number
  igst_rate?: number
  cgst_amount?: number
  sgst_amount?: number
  igst_amount?: number
  total_gst?: number
  total_invoice_value?: number
  is_interstate: boolean
  description?: string
  remarks?: string
  created_by?: number
  created_at: string
  updated_at?: string
}

export interface DashboardStats {
  total_projects: number
  active_projects: number
  total_bills: number
  total_billed: number
  total_paid: number
  total_outstanding: number
  pending_bills_count: number
}

export interface GSTSummary {
  total_output_gst: number
  total_input_gst: number
  net_gst_liability: number
  output_cgst: number
  output_sgst: number
  output_igst: number
  input_cgst: number
  input_sgst: number
  input_igst: number
  net_cgst_liability: number
  net_sgst_liability: number
  net_igst_liability: number
}

export interface ProjectSummary {
  project: Project
  total_bills: number
  total_billed: number
  total_paid: number
  outstanding_amount: number
  billing_percentage: number
  contract_value: number
  advance_received: number
}

