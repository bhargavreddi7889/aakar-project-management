/**
 * Project Summary View Page
 * Displays project summary matching Excel format (VBA: modSummary.bas)
 */
import { useState } from 'react'
import { FileText, Download, Printer, FileSpreadsheet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import ProjectSummary from '@/components/ProjectSummary'

export default function ProjectSummaryView() {
  const [janNo, setJanNo] = useState('')
  const [showSummary, setShowSummary] = useState(false)

  const handleViewSummary = () => {
    if (janNo.trim()) {
      setShowSummary(true)
    }
  }

  const handleReset = () => {
    setShowSummary(false)
    setJanNo('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Project Summary Report
          </h1>
          <p className="text-lg text-gray-600">
            Comprehensive project details with RA Bills breakdown
          </p>
          <p className="text-sm text-gray-500 mt-1">
            <span className="font-semibold">Aakar Engineers & Contractors</span> | <span className="font-semibold">Aakar Infra Engineers Pvt Ltd</span>
          </p>
        </div>

        {!showSummary ? (
          <div className="max-w-2xl mx-auto">
            <Card className="shadow-xl border-2 border-blue-100">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-white/20 rounded-lg backdrop-blur-sm">
                    <FileText className="h-8 w-8" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl">Generate Project Summary</CardTitle>
                    <CardDescription className="text-blue-100 mt-1">
                      Enter JAN No to view complete project details and billing information
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8">
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="jan-no" className="text-lg font-semibold">
                      JAN Number *
                    </Label>
                    <Input
                      id="jan-no"
                      type="text"
                      placeholder="e.g., 10137, 20245"
                      value={janNo}
                      onChange={(e) => setJanNo(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleViewSummary()
                        }
                      }}
                      className="mt-2 text-lg h-12"
                      autoFocus
                    />
                    <p className="text-sm text-gray-500 mt-2">
                      JAN starting with <span className="font-mono font-semibold">10/100</span> = AEC | 
                      <span className="font-mono font-semibold"> 20/200</span> = AIEPL
                    </p>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-semibold text-blue-900 mb-2">What you'll get:</h4>
                    <ul className="space-y-1 text-sm text-blue-800">
                      <li>✓ Complete project details and timeline</li>
                      <li>✓ Client and billing information</li>
                      <li>✓ All RA Bills with amounts and deductions</li>
                      <li>✓ Financial totals and summary</li>
                      <li>✓ Print and export options (PDF/Excel)</li>
                    </ul>
                  </div>

                  <Button 
                    onClick={handleViewSummary}
                    className="w-full h-12 text-lg"
                    disabled={!janNo.trim()}
                    size="lg"
                  >
                    <FileText className="h-5 w-5 mr-2" />
                    Generate Summary Report
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer border border-green-200">
                <CardContent className="p-4 text-center">
                  <FileSpreadsheet className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-gray-900">GST Summary</p>
                  <p className="text-xs text-gray-500 mt-1">Coming Soon</p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow cursor-pointer border border-purple-200">
                <CardContent className="p-4 text-center">
                  <Download className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-gray-900">Bulk Export</p>
                  <p className="text-xs text-gray-500 mt-1">Coming Soon</p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow cursor-pointer border border-orange-200">
                <CardContent className="p-4 text-center">
                  <Printer className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-gray-900">Print All</p>
                  <p className="text-xs text-gray-500 mt-1">Coming Soon</p>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-6 flex gap-3">
              <Button 
                onClick={handleReset}
                variant="outline"
                size="lg"
              >
                ← Back to Search
              </Button>
              <Button 
                onClick={() => window.location.href = `/projects`}
                variant="outline"
                size="lg"
              >
                View All Projects
              </Button>
            </div>
            
            <ProjectSummary janNo={janNo} />
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 pt-6 border-t border-gray-200 text-center">
          <p className="text-sm text-gray-600">
            <span className="font-bold text-blue-600">Aakar Group</span> - Commercial Project Management System
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Powered by modern web technology | Replaces Excel VBA with FastAPI + React
          </p>
        </div>
      </div>
    </div>
  )
}

