import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Plus, Trash2, Download, FileText } from 'lucide-react'
import api from '@/lib/api'
import { RABill } from '@/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatDate } from '@/lib/utils'
import AddRABillForm from '@/components/AddRABillForm'

export default function RABills() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const queryClient = useQueryClient()

  const { data: bills, isLoading } = useQuery<RABill[]>({
    queryKey: ['ra-bills'],
    queryFn: async () => {
      const response = await api.get('/ra-bills/')
      return response.data
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await api.delete(`/ra-bills/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ra-bills'] })
      toast.success('RA Bill deleted successfully')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete RA Bill')
    },
  })

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this RA Bill?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleExportCSV = async () => {
    try {
      const response = await api.get('/exports/ra-bills/csv', {
        responseType: 'blob'
      })
      
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `AllRABills_${new Date().toISOString().split('T')[0]}.csv`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success('RA Bills exported successfully!')
    } catch (error) {
      console.error('Export failed:', error)
      toast.error('Export failed. Please try again.')
    }
  }

  if (isLoading) {
    return <div className="flex justify-center py-12">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">RA Bills</h1>
          <p className="text-gray-600 mt-1">Running Account Bills - Aakar System</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportCSV}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New RA Bill
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JAN No</TableHead>
                <TableHead>RA Bill No</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Work Name</TableHead>
                <TableHead>Basic Amount</TableHead>
                <TableHead>Deduction</TableHead>
                <TableHead>Net Pay</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bills?.map((bill) => (
                <TableRow key={bill.id}>
                  <TableCell className="font-medium font-mono">
                    {bill.jan_no || '-'}
                  </TableCell>
                  <TableCell className="font-medium">{bill.ra_bill_no || bill.bill_number}</TableCell>
                  <TableCell>{bill.ra_bill_date ? formatDate(bill.ra_bill_date) : formatDate(bill.bill_date)}</TableCell>
                  <TableCell>{bill.client_name || '-'}</TableCell>
                  <TableCell className="max-w-xs truncate">{bill.work_name || '-'}</TableCell>
                  <TableCell>
                    {bill.basic_amount ? formatCurrency(bill.basic_amount) : formatCurrency(bill.gross_amount || 0)}
                  </TableCell>
                  <TableCell>
                    {formatCurrency(bill.deduction || 0)}
                  </TableCell>
                  <TableCell className="font-semibold text-green-700">
                    {bill.net_pay ? formatCurrency(bill.net_pay) : formatCurrency(bill.net_payable || 0)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(bill.id)}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!bills?.length && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center text-gray-500 py-12">
                    No RA Bills found. Add your first RA Bill!
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add RA Bill Dialog */}
      <AddRABillForm open={isAddDialogOpen} onClose={() => setIsAddDialogOpen(false)} />
    </div>
  )
}
