/**
 * Project Form Schema - Matching VBA frmProjectEntry exactly
 */
import { z } from 'zod'

export const projectFormSchema = z.object({
  // From VBA frmProjectEntry - All 19 fields
  jan_no: z.string().min(1, 'JAN No is mandatory'),
  po_loa_no: z.string().optional(),
  work_order_no: z.string().optional(),
  work_name: z.string().optional(),
  site_place: z.string().optional(),
  eic_aakar: z.string().optional(),
  client: z.string().optional(),
  eic_client: z.string().optional(),
  start_date_po: z.string().optional(),
  actual_start_date: z.string().optional(),
  end_date_po: z.string().optional(),
  actual_end_date: z.string().optional(),
  client_billing_address: z.string().optional(),
  work_value: z.string().optional(),
  sub_contractor: z.string().optional(),
  sub_con_email_phone: z.string().optional(),
  work_status: z.string().optional(),
  bg_sd_status: z.string().optional(),
  remark: z.string().optional(),
})

export type ProjectFormData = z.infer<typeof projectFormSchema>

