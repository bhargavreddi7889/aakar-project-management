/**
 * RA Bill Form Schema - Matching VBA frmRABillEntry exactly
 */
import { z } from 'zod'

export const raBillFormSchema = z.object({
  // From VBA frmRABillEntry - All 14 fields
  jan_no: z.string().min(1, 'JAN No is mandatory'),
  ra_bill_no: z.string().min(1, 'RA Bill No is mandatory'),
  ra_bill_date: z.string().min(1, 'RA Bill Date is mandatory'),
  basic_amount: z.string().min(1, 'Basic Amount is mandatory'),
  deduction: z.string().optional(),
  net_pay: z.string().optional(), // Auto-calculated
  
  // Auto-filled fields (from Project Master)
  client_name: z.string().optional(),
  work_name: z.string().optional(),
  site_place: z.string().optional(),
  po_loa_no: z.string().optional(),
  work_order_no: z.string().optional(),
  work_value: z.string().optional(),
  aec_aiepl: z.string().optional(),
  remark: z.string().optional(),
  
  project_id: z.number(),
})

export type RABillFormData = z.infer<typeof raBillFormSchema>

