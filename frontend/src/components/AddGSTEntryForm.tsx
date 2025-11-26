/**
 * Add GST Entry Form - Matching Excel VBA frmGSTEntry.frm exactly
 * Auto-loads project details and calculates IGST/Invoice Value
 */
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { FileSpreadsheet } from 'lucide-react'
import api from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// VBA-matched schema
const gstEntrySchema = z.object({
  jan_no: z.string().min(1, 'JAN No is mandatory'),
  ra_bill_no: z.string().min(1, 'RA Bill No is mandatory'),
  invoice_date: z.string().optional(),
  invoice_no: z.string().optional(),
  filing_month: z.string().optional(),
  interest: z.string().optional(),
  payment_date: z.string().optional(),
  payment_details: z.string().optional(),
  filed_status: z.string().optional(),
  sub_vendor_email: z.string().optional(),
  remark: z.string().optional(),
})

type GSTEntryFormData = z.infer<typeof gstEntrySchema>

interface AddGSTEntryFormProps {
  open: boolean
  onClose: () => void
}

const GST_RATE = 0.18 // 18%

export default function AddGSTEntryForm({ open, onClose }: AddGSTEntryFormProps) {
  const queryClient = useQueryClient()
  const [projectDetails, setProjectDetails] = useState<any>(null)
  const [selectedRABill, setSelectedRABill] = useState<any>(null)
  const [raBills, setRABills] = useState<any[]>([])
  const [igstAmount, setIgstAmount] = useState<number | null>(null)
  const [invoiceValue, setInvoiceValue] = useState<number | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<GSTEntryFormData>({
    resolver: zodResolver(gstEntrySchema),
  })

  const janNo = watch('jan_no')
  const raBillNo = watch('ra_bill_no')

  // VBA: LoadInitialData - Fetch project details when JAN No is entered
  useEffect(() => {
    const fetchProjectAndBills = async () => {
      if (janNo && janNo.trim()) {
        try {
          // Fetch project details
          const projectResponse = await api.get(`/projects/by-jan/${janNo.trim()}`)
          setProjectDetails(projectResponse.data)

          // Fetch RA Bills for this JAN
          const billsResponse = await api.get(`/ra-bills/by-jan/${janNo.trim()}`)
          setRABills(billsResponse.data || [])
          
          toast.success(`Loaded details for JAN ${janNo}`)
        } catch (error) {
          setProjectDetails(null)
          setRABills([])
          toast.error('JAN No not found in Project Master')
        }
      } else {
        setProjectDetails(null)
        setRABills([])
      }
    }

    const timer = setTimeout(fetchProjectAndBills, 500)
    return () => clearTimeout(timer)
  }, [janNo])

  // VBA: LoadRABillData - When RA Bill is selected, load its details
  useEffect(() => {
    if (raBillNo && raBills.length > 0) {
      const bill = raBills.find((b) => b.ra_bill_no === raBillNo)
      if (bill) {
        setSelectedRABill(bill)
        
        // VBA: Auto-calculate IGST and Invoice Value
        const taxable = bill.basic_amount || 0
        const igst = taxable * GST_RATE
        const invValue = taxable + igst
        
        setIgstAmount(igst)
        setInvoiceValue(invValue)
      }
    } else {
      setSelectedRABill(null)
      setIgstAmount(null)
      setInvoiceValue(null)
    }
  }, [raBillNo, raBills])

  const createMutation = useMutation({
    mutationFn: async (data: GSTEntryFormData) => {
      const payload = {
        jan_no: data.jan_no,
        ra_bill_no: data.ra_bill_no,
        company: projectDetails?.aec_aiepl === 'AEC' 
          ? 'Aakar Engineers & Contractors' 
          : projectDetails?.aec_aiepl === 'AIEPL'
          ? 'Aakar Infra Engineers Pvt Ltd'
          : 'Aakar Group',
        client: projectDetails?.client || '',
        work_name: projectDetails?.work_name || '',
        site_place: projectDetails?.site_place || '',
        ra_bill_date: selectedRABill?.ra_bill_date || null,
        invoice_date: data.invoice_date || null,
        invoice_no: data.invoice_no || '',
        filing_month: data.filing_month || '',
        taxable_value: selectedRABill?.basic_amount || 0,
        gst_rate: GST_RATE,
        igst_amount: igstAmount || 0,
        invoice_value: invoiceValue || 0,
        interest: data.interest ? parseFloat(data.interest) : 0,
        payment_date: data.payment_date || null,
        payment_details: data.payment_details || '',
        filed_status: data.filed_status || '',
        sub_vendor: projectDetails?.sub_contractor || '',
        sub_vendor_email: data.sub_vendor_email || '',
        remark: data.remark || '',
      }
      return await api.post('/gst-entries/', payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gst-entries'] })
      toast.success('GST Entry added successfully! 🎉')
      handleClose()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create GST Entry')
    },
  })

  const onSubmit = (data: GSTEntryFormData) => {
    if (!projectDetails) {
      toast.error('Please enter a valid JAN No')
      return
    }
    if (!selectedRABill) {
      toast.error('Please select a valid RA Bill No')
      return
    }
    createMutation.mutate(data)
  }

  const handleClose = () => {
    reset()
    setProjectDetails(null)
    setSelectedRABill(null)
    setRABills([])
    setIgstAmount(null)
    setInvoiceValue(null)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto">
        <DialogHeader className="bg-gradient-to-r from-purple-600 to-purple-700 -mx-6 -mt-6 px-6 py-4 text-white rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <FileSpreadsheet className="h-6 w-6" />
            </div>
            <DialogTitle className="text-2xl">GST Entry</DialogTitle>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6">
          {/* 2-Column Layout matching VBA */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            {/* Column 1 - Left Side */}
            <div className="space-y-4">
              {/* JAN No */}
              <div>
                <Label htmlFor="jan_no" className="text-sm font-semibold">
                  JAN No <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="jan_no"
                  {...register('jan_no')}
                  placeholder="Enter JAN No"
                  className="mt-1"
                />
                {errors.jan_no && (
                  <p className="text-xs text-red-600 mt-1">{errors.jan_no.message}</p>
                )}
              </div>

              {/* RA Bill No - Dropdown */}
              <div>
                <Label htmlFor="ra_bill_no" className="text-sm font-semibold">
                  RA Bill No <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={raBillNo || ''}
                  onValueChange={(value) => setValue('ra_bill_no', value)}
                  disabled={raBills.length === 0}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select RA Bill" />
                  </SelectTrigger>
                  <SelectContent>
                    {raBills.map((bill) => (
                      <SelectItem key={bill.ra_bill_no} value={bill.ra_bill_no}>
                        {bill.ra_bill_no}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.ra_bill_no && (
                  <p className="text-xs text-red-600 mt-1">{errors.ra_bill_no.message}</p>
                )}
              </div>

              {/* Company (auto) */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  Company <span className="text-xs text-blue-600">(auto)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-gray-100 border border-gray-300 rounded-md flex items-center">
                  <span className="text-gray-700 text-sm">
                    {projectDetails?.aec_aiepl === 'AEC'
                      ? 'Aakar Engineers & Contractors'
                      : projectDetails?.aec_aiepl === 'AIEPL'
                      ? 'Aakar Infra Engineers Pvt Ltd'
                      : '-'}
                  </span>
                </div>
              </div>

              {/* Client (auto) */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  Client <span className="text-xs text-blue-600">(auto)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-gray-100 border border-gray-300 rounded-md flex items-center">
                  <span className="text-gray-700">{projectDetails?.client || '-'}</span>
                </div>
              </div>

              {/* Work Name (auto) */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  Work Name <span className="text-xs text-blue-600">(auto)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-gray-100 border border-gray-300 rounded-md flex items-center">
                  <span className="text-gray-700">{projectDetails?.work_name || '-'}</span>
                </div>
              </div>

              {/* Site Place (auto) */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  Site Place <span className="text-xs text-blue-600">(auto)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-gray-100 border border-gray-300 rounded-md flex items-center">
                  <span className="text-gray-700">{projectDetails?.site_place || '-'}</span>
                </div>
              </div>

              {/* RA Bill Date (auto) */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  RA Bill Date <span className="text-xs text-blue-600">(auto)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-gray-100 border border-gray-300 rounded-md flex items-center">
                  <span className="text-gray-700">
                    {selectedRABill?.ra_bill_date
                      ? new Date(selectedRABill.ra_bill_date).toLocaleDateString('en-IN')
                      : '-'}
                  </span>
                </div>
              </div>

              {/* Invoice Date */}
              <div>
                <Label htmlFor="invoice_date" className="text-sm font-semibold">
                  Invoice Date
                </Label>
                <Input id="invoice_date" type="date" {...register('invoice_date')} className="mt-1" />
              </div>

              {/* Invoice No */}
              <div>
                <Label htmlFor="invoice_no" className="text-sm font-semibold">
                  Invoice No
                </Label>
                <Input id="invoice_no" {...register('invoice_no')} className="mt-1" />
              </div>

              {/* Filing Month */}
              <div>
                <Label htmlFor="filing_month" className="text-sm font-semibold">
                  Filing Month
                </Label>
                <Input
                  id="filing_month"
                  {...register('filing_month')}
                  placeholder="e.g., Nov-2025"
                  className="mt-1"
                />
              </div>

              {/* Taxable Value (auto) */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  Taxable Value <span className="text-xs text-blue-600">(auto from RA Bill)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-gray-100 border border-gray-300 rounded-md flex items-center">
                  <span className="font-mono text-gray-700">
                    {selectedRABill?.basic_amount
                      ? `₹ ${selectedRABill.basic_amount.toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                        })}`
                      : '-'}
                  </span>
                </div>
              </div>
            </div>

            {/* Column 2 - Right Side */}
            <div className="space-y-4">
              {/* GST Rate (auto) */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  GST Rate <span className="text-xs text-blue-600">(auto 18%)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-gray-100 border border-gray-300 rounded-md flex items-center">
                  <span className="font-semibold text-gray-700">18%</span>
                </div>
              </div>

              {/* IGST (auto) */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  IGST <span className="text-xs text-green-600">(auto = Taxable × 18%)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-green-50 border-2 border-green-300 rounded-md flex items-center">
                  <span className="font-mono font-bold text-green-700">
                    {igstAmount !== null
                      ? `₹ ${igstAmount.toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                        })}`
                      : '-'}
                  </span>
                </div>
              </div>

              {/* Invoice Value (auto) */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  Invoice Value <span className="text-xs text-green-600">(auto = Taxable + IGST)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-green-50 border-2 border-green-300 rounded-md flex items-center">
                  <span className="font-mono font-bold text-green-700 text-lg">
                    {invoiceValue !== null
                      ? `₹ ${invoiceValue.toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                        })}`
                      : '-'}
                  </span>
                </div>
              </div>

              {/* Interest */}
              <div>
                <Label htmlFor="interest" className="text-sm font-semibold">
                  Interest (₹)
                </Label>
                <Input
                  id="interest"
                  type="number"
                  step="0.01"
                  {...register('interest')}
                  className="mt-1 text-right"
                  placeholder="0.00"
                />
              </div>

              {/* Payment Date */}
              <div>
                <Label htmlFor="payment_date" className="text-sm font-semibold">
                  Payment Date
                </Label>
                <Input id="payment_date" type="date" {...register('payment_date')} className="mt-1" />
              </div>

              {/* Payment Details */}
              <div>
                <Label htmlFor="payment_details" className="text-sm font-semibold">
                  Payment Details
                </Label>
                <Textarea
                  id="payment_details"
                  {...register('payment_details')}
                  rows={2}
                  className="mt-1 resize-none"
                />
              </div>

              {/* Filed Status */}
              <div>
                <Label htmlFor="filed_status" className="text-sm font-semibold">
                  Filed Status
                </Label>
                <Input
                  id="filed_status"
                  {...register('filed_status')}
                  placeholder="e.g., Filed, Pending"
                  className="mt-1"
                />
              </div>

              {/* Sub Vendor (auto) */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  Sub Vendor <span className="text-xs text-blue-600">(auto)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-gray-100 border border-gray-300 rounded-md flex items-center">
                  <span className="text-gray-700">{projectDetails?.sub_contractor || '-'}</span>
                </div>
              </div>

              {/* Sub Vendor Email */}
              <div>
                <Label htmlFor="sub_vendor_email" className="text-sm font-semibold">
                  Sub Vendor Email
                </Label>
                <Input
                  id="sub_vendor_email"
                  type="email"
                  {...register('sub_vendor_email')}
                  className="mt-1"
                />
              </div>

              {/* Remark */}
              <div>
                <Label htmlFor="remark" className="text-sm font-semibold">
                  Remark
                </Label>
                <Textarea id="remark" {...register('remark')} rows={2} className="mt-1 resize-none" />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end mt-6 pt-4 border-t">
            <Button type="button" variant="outline" onClick={handleClose} size="lg">
              Cancel
            </Button>
            <Button
              type="submit"
              size="lg"
              className="min-w-32"
              disabled={!projectDetails || !selectedRABill}
            >
              Save GST Entry
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

