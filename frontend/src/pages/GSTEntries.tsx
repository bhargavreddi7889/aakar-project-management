import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Plus, Trash2, Download } from 'lucide-react'
import api from '@/lib/api'
import { GSTEntry } from '@/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatDate } from '@/lib/utils'
import AddGSTEntryForm from '@/components/AddGSTEntryForm'

export default function GSTEntries() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const queryClient = useQueryClient()

  const { data: entries, isLoading } = useQuery<GSTEntry[]>({
    queryKey: ['gst-entries'],
    queryFn: async () => {
      const response = await api.get('/gst-entries/')
      return response.data
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await api.delete(`/gst-entries/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gst-entries'] })
      toast.success('GST Entry deleted successfully')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete GST Entry')
    },
  })

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this GST Entry?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleExportCSV = async () => {
    try {
      const response = await api.get('/exports/gst-entries/csv', {
        responseType: 'blob'
      })
      
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `AllGSTEntries_${new Date().toISOString().split('T')[0]}.csv`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success('GST Entries exported successfully!')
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
          <h1 className="text-3xl font-bold text-gray-900">GST Entries</h1>
          <p className="text-gray-600 mt-1">GST Status & Invoice Management - Aakar System</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportCSV}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New GST Entry
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>JAN No</TableHead>
                  <TableHead>RA Bill No</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Work Name</TableHead>
                  <TableHead>Invoice No</TableHead>
                  <TableHead>Invoice Date</TableHead>
                  <TableHead>Taxable Value</TableHead>
                  <TableHead>IGST</TableHead>
                  <TableHead>Invoice Value</TableHead>
                  <TableHead>Filed Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries?.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium font-mono">
                      {entry.jan_no || '-'}
                    </TableCell>
                    <TableCell className="font-medium">{entry.ra_bill_no || '-'}</TableCell>
                    <TableCell className="text-sm">{entry.company || '-'}</TableCell>
                    <TableCell>{entry.client || '-'}</TableCell>
                    <TableCell className="max-w-xs truncate">{entry.work_name || '-'}</TableCell>
                    <TableCell>{entry.invoice_no || '-'}</TableCell>
                    <TableCell>
                      {entry.invoice_date ? formatDate(entry.invoice_date) : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      {entry.taxable_value ? formatCurrency(entry.taxable_value) : '-'}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-green-700">
                      {entry.igst_amount ? formatCurrency(entry.igst_amount) : '-'}
                    </TableCell>
                    <TableCell className="text-right font-bold text-blue-700">
                      {entry.invoice_value ? formatCurrency(entry.invoice_value) : '-'}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={entry.filed_status === 'Filed' ? 'success' : 'warning'}
                      >
                        {entry.filed_status || 'Pending'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(entry.id)}
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {!entries?.length && (
                  <TableRow>
                    <TableCell colSpan={12} className="text-center text-gray-500 py-12">
                      No GST Entries found. Add your first GST Entry!
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add GST Entry Dialog */}
      <AddGSTEntryForm open={isAddDialogOpen} onClose={() => setIsAddDialogOpen(false)} />
    </div>
  )
}
