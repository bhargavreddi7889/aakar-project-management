/**
 * Add Project Form - Matching Excel VBA frmProjectEntry.frm exactly
 * 2-column layout with all Aakar-specific fields
 */
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Building2 } from 'lucide-react'
import api from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

// VBA-matched schema
const projectSchema = z.object({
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
  sub_contractor_contact: z.string().optional(),
  work_status: z.string().optional(),
  bg_sd_status: z.string().optional(),
  remark: z.string().optional(),
})

type ProjectFormData = z.infer<typeof projectSchema>

interface AddProjectFormProps {
  open: boolean
  onClose: () => void
}

export default function AddProjectForm({ open, onClose }: AddProjectFormProps) {
  const queryClient = useQueryClient()
  const [autoCompany, setAutoCompany] = useState<string>('')
  const [workDuration, setWorkDuration] = useState<number | null>(null)
  const [workValueGst, setWorkValueGst] = useState<number | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
  })

  const janNo = watch('jan_no')
  const workValue = watch('work_value')
  const startDatePO = watch('start_date_po')
  const endDatePO = watch('end_date_po')

  // Auto-detect company from JAN No (Aakar business rule)
  useEffect(() => {
    if (janNo) {
      const jan = janNo.trim()
      if (jan.startsWith('10') || jan.startsWith('100')) {
        setAutoCompany('AEC - Aakar Engineers & Contractors')
      } else if (jan.startsWith('20') || jan.startsWith('200')) {
        setAutoCompany('AIEPL - Aakar Infra Engineers Pvt Ltd')
      } else {
        setAutoCompany('Aakar Group')
      }
    } else {
      setAutoCompany('')
    }
  }, [janNo])

  // Auto-calculate Work Duration (Days)
  useEffect(() => {
    if (startDatePO && endDatePO) {
      const start = new Date(startDatePO)
      const end = new Date(endDatePO)
      const diffTime = end.getTime() - start.getTime()
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      setWorkDuration(diffDays >= 0 ? diffDays : null)
    } else {
      setWorkDuration(null)
    }
  }, [startDatePO, endDatePO])

  // Auto-calculate Work Value Including GST (18%)
  useEffect(() => {
    if (workValue) {
      const value = parseFloat(workValue)
      if (!isNaN(value)) {
        setWorkValueGst(value * 1.18)
      } else {
        setWorkValueGst(null)
      }
    } else {
      setWorkValueGst(null)
    }
  }, [workValue])

  const createMutation = useMutation({
    mutationFn: async (data: ProjectFormData) => {
      const payload = {
        ...data,
        work_value: data.work_value ? parseFloat(data.work_value) : null,
        // Backend will auto-detect company from JAN No
      }
      return await api.post('/projects/', payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      toast.success('Project added successfully! 🎉')
      handleClose()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create project')
    },
  })

  const onSubmit = (data: ProjectFormData) => {
    createMutation.mutate(data)
  }

  const handleClose = () => {
    reset()
    setAutoCompany('')
    setWorkDuration(null)
    setWorkValueGst(null)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto">
        <DialogHeader className="bg-gradient-to-r from-blue-600 to-blue-700 -mx-6 -mt-6 px-6 py-4 text-white rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <Building2 className="h-6 w-6" />
            </div>
            <DialogTitle className="text-2xl">Add New Project to Project Master</DialogTitle>
          </div>
          {autoCompany && (
            <div className="mt-3 bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
              <p className="text-sm text-blue-100">Auto-detected Company:</p>
              <p className="font-semibold text-white">{autoCompany}</p>
            </div>
          )}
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
                  placeholder="e.g., 10137"
                  className="mt-1"
                />
                {errors.jan_no && (
                  <p className="text-xs text-red-600 mt-1">{errors.jan_no.message}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  10/100 = AEC | 20/200 = AIEPL
                </p>
              </div>

              {/* PO / LOA No */}
              <div>
                <Label htmlFor="po_loa_no" className="text-sm font-semibold">
                  PO / LOA No
                </Label>
                <Input id="po_loa_no" {...register('po_loa_no')} className="mt-1" />
              </div>

              {/* Work Order No */}
              <div>
                <Label htmlFor="work_order_no" className="text-sm font-semibold">
                  Work Order No
                </Label>
                <Input id="work_order_no" {...register('work_order_no')} className="mt-1" />
              </div>

              {/* Work Name */}
              <div>
                <Label htmlFor="work_name" className="text-sm font-semibold">
                  Work Name
                </Label>
                <Input id="work_name" {...register('work_name')} className="mt-1" />
              </div>

              {/* Site Place */}
              <div>
                <Label htmlFor="site_place" className="text-sm font-semibold">
                  Site Place
                </Label>
                <Input id="site_place" {...register('site_place')} className="mt-1" />
              </div>

              {/* EIC at Aakar */}
              <div>
                <Label htmlFor="eic_aakar" className="text-sm font-semibold">
                  EIC at Aakar
                </Label>
                <Input id="eic_aakar" {...register('eic_aakar')} className="mt-1" />
              </div>

              {/* Client */}
              <div>
                <Label htmlFor="client" className="text-sm font-semibold">
                  Client
                </Label>
                <Input id="client" {...register('client')} className="mt-1" />
              </div>

              {/* EIC at Client */}
              <div>
                <Label htmlFor="eic_client" className="text-sm font-semibold">
                  EIC at Client
                </Label>
                <Input id="eic_client" {...register('eic_client')} className="mt-1" />
              </div>

              {/* Start Date as per PO */}
              <div>
                <Label htmlFor="start_date_po" className="text-sm font-semibold">
                  Start Date as per PO
                </Label>
                <Input
                  id="start_date_po"
                  type="date"
                  {...register('start_date_po')}
                  className="mt-1"
                />
              </div>

              {/* Actual Start Date */}
              <div>
                <Label htmlFor="actual_start_date" className="text-sm font-semibold">
                  Actual Start Date
                </Label>
                <Input
                  id="actual_start_date"
                  type="date"
                  {...register('actual_start_date')}
                  className="mt-1"
                />
              </div>
            </div>

            {/* Column 2 - Right Side */}
            <div className="space-y-4">
              {/* End Date as per PO */}
              <div>
                <Label htmlFor="end_date_po" className="text-sm font-semibold">
                  End Date as per PO
                </Label>
                <Input
                  id="end_date_po"
                  type="date"
                  {...register('end_date_po')}
                  className="mt-1"
                />
              </div>

              {/* Actual End Date */}
              <div>
                <Label htmlFor="actual_end_date" className="text-sm font-semibold">
                  Actual End Date
                </Label>
                <Input
                  id="actual_end_date"
                  type="date"
                  {...register('actual_end_date')}
                  className="mt-1"
                />
              </div>

              {/* Work Duration (Days) - AUTO */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  Work Duration (Days) <span className="text-xs text-blue-600">(auto)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-gray-100 border border-gray-300 rounded-md flex items-center">
                  <span className="font-mono font-semibold text-blue-700">
                    {workDuration !== null ? `${workDuration} days` : '-'}
                  </span>
                </div>
              </div>

              {/* Client Billing Address */}
              <div>
                <Label htmlFor="client_billing_address" className="text-sm font-semibold">
                  Client Billing Address
                </Label>
                <Textarea
                  id="client_billing_address"
                  {...register('client_billing_address')}
                  rows={3}
                  className="mt-1 resize-none"
                />
              </div>

              {/* Work Value */}
              <div>
                <Label htmlFor="work_value" className="text-sm font-semibold">
                  Work Value (₹)
                </Label>
                <Input
                  id="work_value"
                  type="number"
                  step="0.01"
                  {...register('work_value')}
                  className="mt-1 text-right"
                />
              </div>

              {/* Work Value Including GST - AUTO */}
              <div>
                <Label className="text-sm font-semibold text-gray-700">
                  Work Value Including GST <span className="text-xs text-blue-600">(auto +18%)</span>
                </Label>
                <div className="mt-1 h-10 px-3 py-2 bg-gray-100 border border-gray-300 rounded-md flex items-center">
                  <span className="font-mono font-semibold text-green-700">
                    {workValueGst !== null
                      ? `₹ ${workValueGst.toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}`
                      : '-'}
                  </span>
                </div>
              </div>

              {/* Sub Contractor */}
              <div>
                <Label htmlFor="sub_contractor" className="text-sm font-semibold">
                  Sub Contractor
                </Label>
                <Input id="sub_contractor" {...register('sub_contractor')} className="mt-1" />
              </div>

              {/* Sub Contractor Email / Phone */}
              <div>
                <Label htmlFor="sub_contractor_contact" className="text-sm font-semibold">
                  Sub Con Email / Phone
                </Label>
                <Input
                  id="sub_contractor_contact"
                  {...register('sub_contractor_contact')}
                  className="mt-1"
                />
              </div>

              {/* Work Status */}
              <div>
                <Label htmlFor="work_status" className="text-sm font-semibold">
                  Work Status
                </Label>
                <Input
                  id="work_status"
                  {...register('work_status')}
                  placeholder="e.g., Running, Completed"
                  className="mt-1"
                />
              </div>

              {/* BG / SD Status */}
              <div>
                <Label htmlFor="bg_sd_status" className="text-sm font-semibold">
                  BG / SD Status
                </Label>
                <Input id="bg_sd_status" {...register('bg_sd_status')} className="mt-1" />
              </div>
            </div>
          </div>

          {/* Remark - Full Width */}
          <div className="mt-4">
            <Label htmlFor="remark" className="text-sm font-semibold">
              Remark
            </Label>
            <Textarea id="remark" {...register('remark')} rows={3} className="mt-1 resize-none" />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end mt-6 pt-4 border-t">
            <Button type="button" variant="outline" onClick={handleClose} size="lg">
              Cancel
            </Button>
            <Button type="submit" size="lg" className="min-w-32">
              Save Project
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

