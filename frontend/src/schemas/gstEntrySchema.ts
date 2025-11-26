/**
 * GST Entry Form Schema - Matching VBA frmGSTEntry exactly
 */
import { z } from 'zod'

export const gstEntryFormSchema = z.object({
  // From VBA frmGSTEntry - All 21 fields
  jan_no: z.string().min(1, 'JAN No is mandatory'),
  ra_bill_no: z.string().min(1, 'RA Bill No is mandatory'),
  
  // Auto-filled fields
  company: z.string().optional(),
  client: z.string().optional(),
  work_name: z.string().optional(),
  site_place: z.string().optional(),
  ra_bill_date: z.string().optional(),
  taxable: z.string().optional(), // Auto from RA Bill
  gst_rate: z.string().optional(), // Fixed 18%
  igst: z.string().optional(), // Auto-calculated
  invoice_value: z.string().optional(), // Auto-calculated
  
  // User input fields
  invoice_date: z.string().optional(),
  invoice_no: z.string().optional(),
  filing_month: z.string().optional(),
  interest: z.string().optional(),
  payment_date: z.string().optional(),
  payment_details: z.string().optional(),
  filed_status: z.string().optional(),
  sub_vendor: z.string().optional(),
  sub_vendor_email: z.string().optional(),
  remark: z.string().optional(),
  
  project_id: z.number(),
})

export type GSTEntryFormData = z.infer<typeof gstEntryFormSchema>

