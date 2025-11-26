/**
 * Bulk Upload Projects - Upload multiple projects at once
 * VBA: BulkUploadProjects from modProjects.bas
 */
import { useState, useRef } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Upload, Download, FileSpreadsheet, CheckCircle2, XCircle } from 'lucide-react'
import api from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'

interface BulkUploadProjectsProps {
  open: boolean
  onClose: () => void
}

interface UploadResult {
  jan_no: string
  status: 'success' | 'error'
  message: string
}

export default function BulkUploadProjects({ open, onClose }: BulkUploadProjectsProps) {
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadResults, setUploadResults] = useState<UploadResult[]>([])
  const [progress, setProgress] = useState(0)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      // Check file type
      const validTypes = [
        'text/csv',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ]
      
      if (validTypes.includes(selectedFile.type) || selectedFile.name.endsWith('.csv')) {
        setFile(selectedFile)
        setUploadResults([])
      } else {
        toast.error('Please select a CSV or Excel file')
      }
    }
  }

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file first')
      return
    }

    setUploading(true)
    setProgress(0)
    setUploadResults([])

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await api.post('/projects/bulk-upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / (progressEvent.total || 100)
          )
          setProgress(percentCompleted)
        },
      })

      const results = response.data.results || []
      setUploadResults(results)

      const successCount = results.filter((r: UploadResult) => r.status === 'success').length
      const errorCount = results.filter((r: UploadResult) => r.status === 'error').length

      if (successCount > 0) {
        queryClient.invalidateQueries({ queryKey: ['projects'] })
        toast.success(`✅ ${successCount} projects uploaded successfully!`)
      }

      if (errorCount > 0) {
        toast.warning(`⚠️ ${errorCount} projects failed to upload`)
      }
    } catch (error: any) {
      console.error('Bulk upload error:', error)
      toast.error(error.response?.data?.detail || 'Bulk upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleDownloadTemplate = () => {
    // Create CSV template
    const template = [
      [
        'jan_no',
        'po_loa_no',
        'work_order_no',
        'work_name',
        'site_place',
        'eic_aakar',
        'client',
        'eic_client',
        'start_date_po',
        'actual_start_date',
        'end_date_po',
        'actual_end_date',
        'client_billing_address',
        'work_value',
        'sub_contractor',
        'sub_contractor_contact',
        'work_status',
        'bg_sd_status',
        'remark',
      ],
      [
        '10137',
        'NR-III/CSM/2025/5002003962/LOA/25-101188/01',
        '03-10137-12520012',
        'Site Package A2 (Civil Works) for Extension of 765 kV Orai substation (Shifting & conversion of 765kV fixed line reactor to bus reactor)',
        'Orai UP',
        'Iram',
        'PGCIL',
        'Rajnikant Aggarwal (DGM)',
        '2025-01-28',
        '2025-04-14',
        '2025-01-29',
        '2025-01-31',
        'The DGM, Power Grid Corporation of India Limited 765/400 kV Orai Substation Distt. Jalaun',
        '1305308900',
        '',
        '',
        'Running',
        'NA',
        '',
      ],
    ]

    const csvContent = template.map((row) => row.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'aakar_projects_template.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
    toast.success('Template downloaded! Fill it and upload.')
  }

  const handleClose = () => {
    setFile(null)
    setUploadResults([])
    setProgress(0)
    onClose()
  }

  const successCount = uploadResults.filter((r) => r.status === 'success').length
  const errorCount = uploadResults.filter((r) => r.status === 'error').length

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="bg-gradient-to-r from-indigo-600 to-indigo-700 -mx-6 -mt-6 px-6 py-4 text-white rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <Upload className="h-6 w-6" />
            </div>
            <DialogTitle className="text-2xl">Bulk Upload Projects</DialogTitle>
          </div>
        </DialogHeader>

        <div className="mt-6 space-y-6">
          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">📋 Instructions:</h4>
            <ol className="text-sm text-blue-800 space-y-1 ml-4 list-decimal">
              <li>Download the CSV template below</li>
              <li>Fill in your project data (one project per row)</li>
              <li>
                <strong>JAN No is mandatory</strong> and must be unique
              </li>
              <li>Company will be auto-detected (10/100=AEC, 20/200=AIEPL)</li>
              <li>Save the file and upload it here</li>
            </ol>
          </div>

          {/* Download Template */}
          <Button onClick={handleDownloadTemplate} variant="outline" className="w-full" size="lg">
            <Download className="h-5 w-5 mr-2" />
            Download CSV Template
          </Button>

          {/* File Upload */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-500 transition-colors">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileChange}
              className="hidden"
            />

            {!file ? (
              <div>
                <FileSpreadsheet className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">
                  Click to select CSV or Excel file
                </p>
                <Button onClick={() => fileInputRef.current?.click()} variant="outline">
                  Select File
                </Button>
              </div>
            ) : (
              <div>
                <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <p className="text-gray-900 font-semibold mb-1">{file.name}</p>
                <p className="text-sm text-gray-500 mb-4">
                  {(file.size / 1024).toFixed(2)} KB
                </p>
                <Button onClick={() => fileInputRef.current?.click()} variant="outline" size="sm">
                  Change File
                </Button>
              </div>
            )}
          </div>

          {/* Upload Progress */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          {/* Results */}
          {uploadResults.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-gray-50 px-4 py-3 rounded-lg">
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <span className="font-semibold text-green-700">
                      {successCount} Success
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <XCircle className="h-5 w-5 text-red-600" />
                    <span className="font-semibold text-red-700">{errorCount} Failed</span>
                  </div>
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto border rounded-lg">
                {uploadResults.map((result, index) => (
                  <div
                    key={index}
                    className={`flex items-start gap-3 px-4 py-3 border-b last:border-b-0 ${
                      result.status === 'success' ? 'bg-green-50' : 'bg-red-50'
                    }`}
                  >
                    {result.status === 'success' ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-mono font-semibold text-sm">{result.jan_no}</p>
                      <p
                        className={`text-sm ${
                          result.status === 'success' ? 'text-green-700' : 'text-red-700'
                        }`}
                      >
                        {result.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end pt-4 border-t">
            <Button type="button" variant="outline" onClick={handleClose} size="lg">
              Close
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!file || uploading}
              size="lg"
              className="min-w-32"
            >
              {uploading ? 'Uploading...' : 'Upload Projects'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

