import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { FileText, Download, TrendingUp, TrendingDown } from 'lucide-react'
import api from '@/lib/api'
import { GSTSummary, ProjectSummary, RABill } from '@/types'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatDate, formatPercentage } from '@/lib/utils'

export default function Reports() {
  const [dateRange, setDateRange] = useState({ start: '', end: '' })

  const { data: gstSummary } = useQuery<GSTSummary>({
    queryKey: ['gst-summary', dateRange],
    queryFn: async () => {
      let url = '/reports/gst-summary'
      if (dateRange.start && dateRange.end) {
        url += `?start_date=${dateRange.start}&end_date=${dateRange.end}`
      }
      const response = await api.get(url)
      return response.data
    },
  })

  const { data: projectsSummary } = useQuery<ProjectSummary[]>({
    queryKey: ['projects-summary'],
    queryFn: async () => {
      const response = await api.get('/reports/projects-summary')
      return response.data
    },
  })

  const { data: outstandingBills } = useQuery<RABill[]>({
    queryKey: ['outstanding-bills'],
    queryFn: async () => {
      const response = await api.get('/reports/outstanding-bills')
      return response.data
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports & Summaries</h1>
          <p className="text-gray-600 mt-1">Financial reports and analytics</p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Reports
        </Button>
      </div>

      {/* GST Summary */}
      <Card>
        <CardHeader>
          <CardTitle>GST Summary</CardTitle>
          <CardDescription>GST Input vs Output Analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-700 font-medium">Output GST</p>
                  <p className="text-2xl font-bold text-green-900 mt-1">
                    {formatCurrency(gstSummary?.total_output_gst || 0)}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-700 font-medium">Input GST</p>
                  <p className="text-2xl font-bold text-blue-900 mt-1">
                    {formatCurrency(gstSummary?.total_input_gst || 0)}
                  </p>
                </div>
                <TrendingDown className="h-8 w-8 text-blue-600" />
              </div>
            </div>

            <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-orange-700 font-medium">Net GST Liability</p>
                  <p className="text-2xl font-bold text-orange-900 mt-1">
                    {formatCurrency(gstSummary?.net_gst_liability || 0)}
                  </p>
                </div>
                <FileText className="h-8 w-8 text-orange-600" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600">CGST Liability</p>
              <p className="font-semibold text-gray-900 mt-1">
                {formatCurrency(gstSummary?.net_cgst_liability || 0)}
              </p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600">SGST Liability</p>
              <p className="font-semibold text-gray-900 mt-1">
                {formatCurrency(gstSummary?.net_sgst_liability || 0)}
              </p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600">IGST Liability</p>
              <p className="font-semibold text-gray-900 mt-1">
                {formatCurrency(gstSummary?.net_igst_liability || 0)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Projects Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Projects Financial Summary</CardTitle>
          <CardDescription>Project-wise billing and payment status</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project Code</TableHead>
                <TableHead>Project Name</TableHead>
                <TableHead>Contract Value</TableHead>
                <TableHead>Total Billed</TableHead>
                <TableHead>Total Paid</TableHead>
                <TableHead>Outstanding</TableHead>
                <TableHead>Billing %</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projectsSummary?.map((summary) => (
                <TableRow key={summary.project.id}>
                  <TableCell className="font-medium">
                    {summary.project.project_code}
                  </TableCell>
                  <TableCell>{summary.project.project_name}</TableCell>
                  <TableCell>{formatCurrency(summary.contract_value)}</TableCell>
                  <TableCell>{formatCurrency(summary.total_billed)}</TableCell>
                  <TableCell>{formatCurrency(summary.total_paid)}</TableCell>
                  <TableCell className="font-semibold text-orange-600">
                    {formatCurrency(summary.outstanding_amount)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={summary.billing_percentage > 80 ? 'success' : 'default'}>
                      {formatPercentage(summary.billing_percentage)}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {!projectsSummary?.length && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                    No project data available
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Outstanding Bills */}
      <Card>
        <CardHeader>
          <CardTitle>Outstanding Bills</CardTitle>
          <CardDescription>Bills pending payment or partially paid</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bill Number</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Net Payable</TableHead>
                <TableHead>Paid Amount</TableHead>
                <TableHead>Outstanding</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {outstandingBills?.map((bill) => (
                <TableRow key={bill.id}>
                  <TableCell className="font-medium">{bill.bill_number}</TableCell>
                  <TableCell>{formatDate(bill.bill_date)}</TableCell>
                  <TableCell>{formatCurrency(bill.net_payable || 0)}</TableCell>
                  <TableCell>{formatCurrency(bill.paid_amount || 0)}</TableCell>
                  <TableCell className="font-semibold text-red-600">
                    {formatCurrency((bill.net_payable || 0) - (bill.paid_amount || 0))}
                  </TableCell>
                  <TableCell>
                    <Badge variant={bill.payment_status === 'pending' ? 'warning' : 'default'}>
                      {bill.payment_status.toUpperCase()}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {!outstandingBills?.length && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                    No outstanding bills - All payments cleared!
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

