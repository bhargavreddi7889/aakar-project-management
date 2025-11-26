import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Plus, Trash2, FileText, Download, Upload } from 'lucide-react'
import api from '@/lib/api'
import { Project } from '@/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatDate } from '@/lib/utils'
import AddProjectForm from '@/components/AddProjectForm'
import BulkUploadProjects from '@/components/BulkUploadProjects'

export default function Projects() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false)
  const queryClient = useQueryClient()

  const { data: projects, isLoading } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: async () => {
      const response = await api.get('/projects/')
      return response.data
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await api.delete(`/projects/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      toast.success('Project deleted successfully')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete project')
    },
  })

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this project from Project Master?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleExportCSV = async () => {
    try {
      const response = await api.get('/exports/projects/csv', {
        responseType: 'blob'
      })
      
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `ProjectMaster_${new Date().toISOString().split('T')[0]}.csv`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success('Project Master exported successfully!')
    } catch (error) {
      console.error('Export failed:', error)
      toast.error('Export failed. Please try again.')
    }
  }

  if (isLoading) {
    return <div className="flex justify-center py-12">Loading Project Master...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Project Master</h1>
          <p className="text-gray-600 mt-1">Aakar Commercial Project Management System</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportCSV}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button variant="outline" onClick={() => setIsBulkUploadOpen(true)}>
            <Upload className="h-4 w-4 mr-2" />
            Bulk Upload
          </Button>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add New Project
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-blue-50">
                  <TableHead className="font-semibold">JAN No</TableHead>
                  <TableHead className="font-semibold">PO / LOA No</TableHead>
                  <TableHead className="font-semibold">Work Order No</TableHead>
                  <TableHead className="font-semibold min-w-[200px]">Work Name</TableHead>
                  <TableHead className="font-semibold">Site Place</TableHead>
                  <TableHead className="font-semibold">EIC at Aakar</TableHead>
                  <TableHead className="font-semibold">Client</TableHead>
                  <TableHead className="font-semibold">EIC at Client</TableHead>
                  <TableHead className="font-semibold">Start Date (PO)</TableHead>
                  <TableHead className="font-semibold">Actual Start</TableHead>
                  <TableHead className="font-semibold">End Date (PO)</TableHead>
                  <TableHead className="font-semibold">Actual End</TableHead>
                  <TableHead className="font-semibold">Work Duration</TableHead>
                  <TableHead className="font-semibold">Work Value</TableHead>
                  <TableHead className="font-semibold">Work Value + GST</TableHead>
                  <TableHead className="font-semibold">Sub Contractor</TableHead>
                  <TableHead className="font-semibold">Work Status</TableHead>
                  <TableHead className="font-semibold">BG / SD Status</TableHead>
                  <TableHead className="font-semibold">Company</TableHead>
                  <TableHead className="text-right font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects?.map((project) => (
                  <TableRow key={project.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium font-mono text-blue-700">
                      {project.jan_no || '-'}
                    </TableCell>
                    <TableCell className="text-sm">{project.po_loa_no || '-'}</TableCell>
                    <TableCell className="text-sm font-mono">{project.work_order_no || '-'}</TableCell>
                    <TableCell className="max-w-[200px] truncate" title={project.work_name || ''}>
                      {project.work_name || '-'}
                    </TableCell>
                    <TableCell className="text-sm">{project.site_place || '-'}</TableCell>
                    <TableCell className="text-sm">{project.eic_aakar || '-'}</TableCell>
                    <TableCell className="font-medium">{project.client || project.client_name || '-'}</TableCell>
                    <TableCell className="text-sm">{project.eic_client || '-'}</TableCell>
                    <TableCell className="text-sm">
                      {project.start_date_po ? formatDate(project.start_date_po) : '-'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {project.actual_start_date ? formatDate(project.actual_start_date) : '-'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {project.end_date_po ? formatDate(project.end_date_po) : '-'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {project.actual_end_date ? formatDate(project.actual_end_date) : '-'}
                    </TableCell>
                    <TableCell className="text-sm font-mono text-blue-600">
                      {project.work_duration_days ? `${project.work_duration_days} days` : '-'}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {project.work_value 
                        ? formatCurrency(project.work_value)
                        : project.contract_value
                        ? formatCurrency(project.contract_value)
                        : '-'}
                    </TableCell>
                    <TableCell className="text-right font-mono text-green-700">
                      {project.work_value_including_gst 
                        ? formatCurrency(project.work_value_including_gst)
                        : '-'}
                    </TableCell>
                    <TableCell className="text-sm">{project.sub_contractor || '-'}</TableCell>
                    <TableCell>
                      <Badge variant={project.work_status === 'Running' ? 'default' : 'outline'}>
                        {project.work_status || project.status || '-'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{project.bg_sd_status || '-'}</TableCell>
                    <TableCell>
                      <Badge 
                        variant={project.aec_aiepl === 'AEC' ? 'default' : project.aec_aiepl === 'AIEPL' ? 'secondary' : 'outline'}
                      >
                        {project.aec_aiepl || 'N/A'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => window.location.href = `/project-summary?jan=${project.jan_no}`}
                          title="View Project Summary"
                        >
                          <FileText className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(project.id)}
                          title="Delete from Project Master"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {!projects?.length && (
                  <TableRow>
                    <TableCell colSpan={19} className="text-center text-gray-500 py-12">
                      No projects found in Project Master. Add your first Aakar project!
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add Project Dialog */}
      <AddProjectForm open={isAddDialogOpen} onClose={() => setIsAddDialogOpen(false)} />

      {/* Bulk Upload Dialog */}
      <BulkUploadProjects open={isBulkUploadOpen} onClose={() => setIsBulkUploadOpen(false)} />
    </div>
  )
}
