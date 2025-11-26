/**
 * Add RA Bill Form - Matching Excel VBA frmRABillEntry.frm exactly
 * Auto-loads project details from JAN No
 */
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Receipt } from 'lucide-react'
import api from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

// VBA-matched schema
const raBillSchema = z.object({
  jan_no: z.string().min(1, 'JAN No is mandatory'),
  ra_bill_no: z.string().min(1, 'RA Bill No is mandatory'),
  ra_bill_date: z.string().min(1, 'RA Bill Date is mandatory'),
  basic_amount: z.string().min(1, 'Basic Amount is mandatory'),
  deduction: z.string().optional(),
  net_pay: z.string().optional(),
  remark: z.string().optional(),
})

type RABillFormData = z.infer<typeof raBillSchema>

interface AddRABillFormProps {
  open: boolean
  onClose: () => void
}

export default function AddRABillForm({ open, onClose }: AddRABillFormProps) {
  const queryClient = useQueryClient()
  const [projectDetails, setProjectDetails] = useState<any>(null)
  const [netPayCalculated, setNetPayCalculated] = useState<number | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RABillFormData>({
    resolver: zodResolver(raBillSchema),
  })

  const janNo = watch('jan_no')
  const basicAmount = watch('basic_amount')
  const deduction = watch('deduction')

  // VBA: LoadProjectDetails - Auto-fetch project details when JAN No is entered
  useEffect(() => {
    const fetchProjectDetails = async () => {
      if (janNo && janNo.trim()) {
        try {
          const response = await api.get(`/projects/by-jan/${janNo.trim()}`)
          setProjectDetails(response.data)
          toast.success(`Project details loaded for JAN ${janNo}`)
        } catch (error) {
          setProjectDetails(null)
          toast.error('JAN No not found in Project Master')
        }
      } else {
        setProjectDetails(null)
      }
    }

    const timer = setTimeout(fetchProjectDetails, 500)
    return () => clearTimeout(timer)
  }, [janNo])

  // VBA: Auto-calculate Net Pay = Basic Amount - Deduction
  useEffect(() => {
    const basic = parseFloat(basicAmount || '0')
    const ded = parseFloat(deduction || '0')
    
    if (!isNaN(basic)) {
      const netPay = basic - ded
      setNetPayCalculated(netPay)
      setValue('net_pay', netPay.toFixed(2))
    } else {
      setNetPayCalculated(null)
    }
  }, [basicAmount, deduction, setValue])

  const createMutation = useMutation({
    mutationFn: async (data: RABillFormData) => {
      const payload = {
        jan_no: data.jan_no,
        ra_bill_no: data.ra_bill_no,
        ra_bill_date: data.ra_bill_date,
        basic_amount: parseFloat(data.basic_amount),
        deduction: data.deduction ? parseFloat(data.deduction) : 0,
        net_pay: netPayCalculated || 0,
        client_name: projectDetails?.client || '',
        work_name: projectDetails?.work_name || '',
        site_place: projectDetails?.site_place || '',
        po_loa_no: projectDetails?.po_loa_no || '',
        work_order_no: projectDetails?.work_order_no || '',
        work_value: projectDetails?.work_value || null,
        company_name: projectDetails?.aec_aiepl || '',
        remark: data.remark || '',
      }
      return await api.post('/ra-bills/', payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ra-bills'] })
      toast.success('RA Bill added successfully! 🎉')
      handleClose()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create RA Bill')
    },
  })

  const onSubmit = (data: RABillFormData) => {
    if (!projectDetails) {
      toast.error('Please enter a valid JAN No that exists in Project Master')
      return
    }
    createMutation.mutate(data)
  }

  const handleClose = () => {
    reset()
    setProjectDetails(null)
    setNetPayCalculated(null)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto">
        <DialogHeader className="bg-gradient-to-r from-green-600 to-green-700 -mx-6 -mt-6 px-6 py-4 text-white rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <Receipt className="h-6 w-6" />
            </div>
            <DialogTitle className="text-2xl">Add RA Bill</DialogTitle>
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

              {/* RA Bill No */}
              <div>
                <Label htmlFor="ra_bill_no" className="text-sm font-semibold">
                  RA Bill No <span className="text-red-500">*</span>
                </Label>
                <Input id="ra_bill_no" {...register('ra_bill_no')} className="mt-1" />
                {errors.ra_bill_no && (
                  <p className="text-xs text-red-600 mt-1">{errors.ra_bill_no.message}</p>
                )}
              </div>

              {/* RA Bill Date */}
              <div>
                <Label htmlFor="ra_bill_date" className="text-sm font-semibold">
                  RA Bill Date <span className="text-red-500">*</span>
                </Label>
                <Input id="ra_bill_date" type="date" {...register('ra_bill_date')} className="mt-1" />
                {errors.ra_bill_date && (
                  <p className="text-xs text-red-600 mt-1">{errors.ra_bill_date.message}</p>
                )}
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

              {/* PO / LOA No (auto) */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  PO / LOA No <span className="text-xs text-blue-600">(auto)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-gray-100 border border-gray-300 rounded-md flex items-center">
                  <span className="text-gray-700">{projectDetails?.po_loa_no || '-'}</span>
                </div>
              </div>
            </div>

            {/* Column 2 - Right Side */}
            <div className="space-y-4">
              {/* Work Order No (auto) */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  Work Order No <span className="text-xs text-blue-600">(auto)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-gray-100 border border-gray-300 rounded-md flex items-center">
                  <span className="text-gray-700">{projectDetails?.work_order_no || '-'}</span>
                </div>
              </div>

              {/* Work Value (auto) */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  Work Value <span className="text-xs text-blue-600">(auto)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-gray-100 border border-gray-300 rounded-md flex items-center">
                  <span className="text-gray-700 font-mono">
                    {projectDetails?.work_value
                      ? `₹ ${projectDetails.work_value.toLocaleString('en-IN')}`
                      : '-'}
                  </span>
                </div>
              </div>

              {/* Basic Amount */}
              <div>
                <Label htmlFor="basic_amount" className="text-sm font-semibold">
                  Basic Amount (₹) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="basic_amount"
                  type="number"
                  step="0.01"
                  {...register('basic_amount')}
                  className="mt-1 text-right"
                />
                {errors.basic_amount && (
                  <p className="text-xs text-red-600 mt-1">{errors.basic_amount.message}</p>
                )}
              </div>

              {/* Deduction */}
              <div>
                <Label htmlFor="deduction" className="text-sm font-semibold">
                  Deduction (₹)
                </Label>
                <Input
                  id="deduction"
                  type="number"
                  step="0.01"
                  {...register('deduction')}
                  className="mt-1 text-right"
                  placeholder="0.00"
                />
              </div>

              {/* Net Pay (auto) */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  Net Pay <span className="text-xs text-green-600">(auto = Basic - Deduction)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-green-50 border-2 border-green-300 rounded-md flex items-center">
                  <span className="font-mono font-bold text-green-700 text-lg">
                    {netPayCalculated !== null
                      ? `₹ ${netPayCalculated.toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}`
                      : '-'}
                  </span>
                </div>
              </div>

              {/* AEC / AIEPL (auto) */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  AEC / AIEPL <span className="text-xs text-blue-600">(auto)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-gray-100 border border-gray-300 rounded-md flex items-center">
                  <span className="font-semibold text-blue-700">
                    {projectDetails?.aec_aiepl || '-'}
                  </span>
                </div>
              </div>

              {/* Remark */}
              <div>
                <Label htmlFor="remark" className="text-sm font-semibold">
                  Remark
                </Label>
                <Textarea id="remark" {...register('remark')} rows={3} className="mt-1 resize-none" />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end mt-6 pt-4 border-t">
            <Button type="button" variant="outline" onClick={handleClose} size="lg">
              Cancel
            </Button>
            <Button type="submit" size="lg" className="min-w-32" disabled={!projectDetails}>
              Save RA Bill
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

