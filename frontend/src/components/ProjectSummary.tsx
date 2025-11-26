/**
 * Project Summary Component - Matching Excel Project Summary exactly
 * VBA: GenerateProjectSummary from modSummary.bas
 */
import { useQuery } from '@tanstack/react-query'
import { Download, Printer } from 'lucide-react'
import api from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatCurrency, formatDate } from '@/lib/utils'

interface ProjectSummaryProps {
  janNo: string
}

export default function ProjectSummary({ janNo }: ProjectSummaryProps) {
  const { data: summary, isLoading } = useQuery({
    queryKey: ['project-summary', janNo],
    queryFn: async () => {
      const response = await api.get(`/reports/project-summary-by-jan/${janNo}`)
      return response.data
    },
    enabled: !!janNo,
  })

  const handlePrint = () => {
    window.print()
  }

  const handleExport = async () => {
    try {
      const response = await api.get(`/exports/project-summary/${janNo}`, {
        responseType: 'blob'
      })
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `ProjectSummary_${janNo}_${new Date().toISOString().split('T')[0]}.json`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Export failed:', error)
      alert('Export failed. Please try again.')
    }
  }

  if (isLoading) {
    return <div className="flex justify-center py-12">Loading summary...</div>
  }

  if (!summary) {
    return <div className="text-center py-12 text-gray-500">No data found</div>
  }

  const project = summary.project
  const bills = summary.ra_bills || []
  const totals = summary.totals || {}

  return (
    <div className="bg-white print:bg-white">
      {/* Print Header - Actions */}
      <div className="mb-6 flex justify-between items-center print:hidden">
        <h2 className="text-2xl font-bold text-gray-900">Project Summary</h2>
        <div className="flex gap-2">
          <Button onClick={handlePrint} variant="outline">
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
          <Button onClick={handleExport} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export (Excel/PDF)
          </Button>
        </div>
      </div>

      {/* Summary Document */}
      <div className="max-w-5xl mx-auto bg-white p-8 shadow-lg print:shadow-none border print:border-0">
        {/* Company Header */}
        <div className="text-center mb-6 border-b-2 border-gray-300 pb-4">
          <h1 className="text-2xl font-bold text-gray-900">
            {summary.company_full_name || 'Aakar Engineers & Contractors'}
          </h1>
          <h2 className="text-lg font-semibold text-gray-700 mt-2">
            PROJECT SUMMARY - JAN {janNo}
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Generated on: {new Date().toLocaleDateString('en-IN')}
          </p>
        </div>

        {/* Project Details Table */}
        <div className="mb-8">
          <table className="w-full border-collapse border border-gray-300">
            <tbody>
              <tr className="border-b border-gray-300">
                <td className="px-4 py-2 font-semibold bg-gray-50 w-1/3 border-r border-gray-300">
                  JAN No
                </td>
                <td className="px-4 py-2">{project.jan_no}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="px-4 py-2 font-semibold bg-gray-50 border-r border-gray-300">
                  Client
                </td>
                <td className="px-4 py-2">{project.client || '-'}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="px-4 py-2 font-semibold bg-gray-50 border-r border-gray-300">
                  Work Name
                </td>
                <td className="px-4 py-2">{project.work_name || '-'}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="px-4 py-2 font-semibold bg-gray-50 border-r border-gray-300">
                  Site Place
                </td>
                <td className="px-4 py-2">{project.site_place || '-'}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="px-4 py-2 font-semibold bg-gray-50 border-r border-gray-300">
                  PO / LOA No
                </td>
                <td className="px-4 py-2">{project.po_loa_no || '-'}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="px-4 py-2 font-semibold bg-gray-50 border-r border-gray-300">
                  Work Order No
                </td>
                <td className="px-4 py-2">{project.work_order_no || '-'}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="px-4 py-2 font-semibold bg-gray-50 border-r border-gray-300">
                  Work Value
                </td>
                <td className="px-4 py-2">
                  {project.work_value ? formatCurrency(project.work_value) : '-'}
                </td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="px-4 py-2 font-semibold bg-gray-50 border-r border-gray-300">
                  Company (AEC / AIEPL)
                </td>
                <td className="px-4 py-2">{project.aec_aiepl || '-'}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="px-4 py-2 font-semibold bg-gray-50 border-r border-gray-300">
                  EIC at Aakar
                </td>
                <td className="px-4 py-2">{project.eic_aakar || '-'}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="px-4 py-2 font-semibold bg-gray-50 border-r border-gray-300">
                  EIC at Client
                </td>
                <td className="px-4 py-2">{project.eic_client || '-'}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="px-4 py-2 font-semibold bg-gray-50 border-r border-gray-300">
                  Start Date as per PO
                </td>
                <td className="px-4 py-2">
                  {project.start_date_po ? formatDate(project.start_date_po) : '-'}
                </td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="px-4 py-2 font-semibold bg-gray-50 border-r border-gray-300">
                  Actual Start Date
                </td>
                <td className="px-4 py-2">
                  {project.actual_start_date ? formatDate(project.actual_start_date) : '-'}
                </td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="px-4 py-2 font-semibold bg-gray-50 border-r border-gray-300">
                  End Date as per PO
                </td>
                <td className="px-4 py-2">
                  {project.end_date_po ? formatDate(project.end_date_po) : '-'}
                </td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="px-4 py-2 font-semibold bg-gray-50 border-r border-gray-300">
                  Actual End Date
                </td>
                <td className="px-4 py-2">
                  {project.actual_end_date ? formatDate(project.actual_end_date) : '-'}
                </td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="px-4 py-2 font-semibold bg-gray-50 border-r border-gray-300">
                  Work Status
                </td>
                <td className="px-4 py-2">{project.work_status || '-'}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="px-4 py-2 font-semibold bg-gray-50 border-r border-gray-300">
                  BG / SD Status
                </td>
                <td className="px-4 py-2">{project.bg_sd_status || '-'}</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-semibold bg-gray-50 border-r border-gray-300">
                  Billing Address
                </td>
                <td className="px-4 py-2 whitespace-pre-wrap">
                  {project.client_billing_address || '-'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* RA Bills Section */}
        <div>
          <h3 className="text-lg font-bold text-white bg-blue-600 px-4 py-2 mb-4">
            RA Bills
          </h3>

          {bills.length === 0 ? (
            <div className="text-center py-8 text-blue-600 font-medium border border-blue-300 bg-blue-50">
              No RA bills found for this JAN No.
            </div>
          ) : (
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-blue-500 text-white">
                  <th className="px-4 py-2 text-left border border-gray-300">RA Bill No</th>
                  <th className="px-4 py-2 text-left border border-gray-300">RA Bill Date</th>
                  <th className="px-4 py-2 text-right border border-gray-300">Basic Amount</th>
                  <th className="px-4 py-2 text-right border border-gray-300">Deduction</th>
                  <th className="px-4 py-2 text-right border border-gray-300">Net Pay</th>
                </tr>
              </thead>
              <tbody>
                {bills.map((bill: any, index: number) => (
                  <tr key={index} className="border-b border-gray-300">
                    <td className="px-4 py-2 border border-gray-300">{bill.ra_bill_no}</td>
                    <td className="px-4 py-2 border border-gray-300">
                      {bill.ra_bill_date ? formatDate(bill.ra_bill_date) : '-'}
                    </td>
                    <td className="px-4 py-2 text-right border border-gray-300">
                      {formatCurrency(bill.basic_amount || 0)}
                    </td>
                    <td className="px-4 py-2 text-right border border-gray-300">
                      {formatCurrency(bill.deduction || 0)}
                    </td>
                    <td className="px-4 py-2 text-right border border-gray-300">
                      {formatCurrency(bill.net_pay || 0)}
                    </td>
                  </tr>
                ))}
                {/* Totals Row */}
                <tr className="bg-gray-100 font-bold">
                  <td className="px-4 py-2 border border-gray-300" colSpan={2}>
                    TOTAL
                  </td>
                  <td className="px-4 py-2 text-right border border-gray-300">
                    {formatCurrency(totals.sum_basic_amount || 0)}
                  </td>
                  <td className="px-4 py-2 text-right border border-gray-300">
                    {formatCurrency(totals.sum_deduction || 0)}
                  </td>
                  <td className="px-4 py-2 text-right border border-gray-300">
                    {formatCurrency(totals.sum_net_pay || 0)}
                  </td>
                </tr>
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-600 border-t border-gray-300 pt-4">
          <p>Aakar Commercial Project Management System v1.0</p>
        </div>
      </div>
    </div>
  )
}

