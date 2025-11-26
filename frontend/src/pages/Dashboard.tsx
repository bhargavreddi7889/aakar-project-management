import { useQuery } from '@tanstack/react-query'
import { 
  FolderKanban, 
  FileText, 
  DollarSign, 
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Calendar,
  CheckCircle2,
  Clock,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react'
import api from '@/lib/api'
import { DashboardStats } from '@/types'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const response = await api.get('/reports/dashboard')
      return response.data
    },
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary mx-auto"></div>
          <p className="mt-6 text-gray-600 text-lg">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  const totalBilled = stats?.total_billed || 0
  const totalPaid = stats?.total_paid || 0
  const collectionRate = totalBilled > 0 ? ((totalPaid / totalBilled) * 100) : 0

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-8 text-white shadow-2xl">
        <div className="relative z-10">
          <h1 className="text-4xl font-bold mb-2">Aakar Group Dashboard</h1>
          <p className="text-blue-100 text-lg">Here's what's happening with your projects today</p>
        </div>
        <div className="absolute top-0 right-0 -mt-4 -mr-4 h-40 w-40 rounded-full bg-white/10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-4 -ml-4 h-32 w-32 rounded-full bg-white/10 blur-2xl"></div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Projects Card */}
        <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-full -mr-16 -mt-16"></div>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="p-3 bg-blue-100 rounded-xl">
                <FolderKanban className="h-6 w-6 text-blue-600" />
              </div>
              <span className="text-2xl">📁</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-600">Total Projects</p>
              <p className="text-3xl font-bold text-gray-900">{stats?.total_projects || 0}</p>
              <p className="text-xs text-green-600 flex items-center">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                {stats?.active_projects || 0} Active
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Total Bills Card */}
        <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-full -mr-16 -mt-16"></div>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="p-3 bg-purple-100 rounded-xl">
                <FileText className="h-6 w-6 text-purple-600" />
              </div>
              <span className="text-2xl">📄</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-600">Total RA Bills</p>
              <p className="text-3xl font-bold text-gray-900">{stats?.total_bills || 0}</p>
              <p className="text-xs text-orange-600 flex items-center">
                <Clock className="h-3 w-3 mr-1" />
                {stats?.pending_bills_count || 0} Pending
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Total Billed Card */}
        <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-500/20 to-green-600/20 rounded-full -mr-16 -mt-16"></div>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="p-3 bg-green-100 rounded-xl">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <span className="text-2xl">💰</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-600">Total Billed</p>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(totalBilled)}</p>
              <p className="text-xs text-green-600 flex items-center">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                Revenue Generated
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Outstanding Card */}
        <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/20 to-orange-600/20 rounded-full -mr-16 -mt-16"></div>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="p-3 bg-orange-100 rounded-xl">
                <AlertCircle className="h-6 w-6 text-orange-600" />
              </div>
              <span className="text-2xl">⚠️</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-600">Outstanding</p>
              <p className="text-3xl font-bold text-gray-900">
                {formatCurrency(stats?.total_outstanding || 0)}
              </p>
              <p className="text-xs text-orange-600 flex items-center">
                <ArrowDownRight className="h-3 w-3 mr-1" />
                Pending Collection
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Collection Progress */}
        <Card className="lg:col-span-2 border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              Financial Overview
            </CardTitle>
            <CardDescription>Payment collection and billing status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Progress Bars */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Total Paid</span>
                  <span className="text-sm font-bold text-green-600">{formatCurrency(totalPaid)}</span>
                </div>
                <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-full transition-all duration-500"
                    style={{ width: `${collectionRate}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Outstanding</span>
                  <span className="text-sm font-bold text-orange-600">
                    {formatCurrency(stats?.total_outstanding || 0)}
                  </span>
                </div>
                <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-orange-500 to-orange-600 rounded-full transition-all duration-500"
                    style={{ width: `${100 - collectionRate}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Collection Rate Badge */}
            <div className="flex items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-100">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">Collection Rate</p>
                <p className="text-4xl font-bold text-blue-600">{collectionRate.toFixed(1)}%</p>
                <p className="text-xs text-gray-500 mt-1">of total billed amount collected</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-purple-600" />
              Quick Stats
            </CardTitle>
            <CardDescription>At a glance metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-blue-700 font-medium">Active Projects</p>
                  <p className="text-2xl font-bold text-blue-900">{stats?.active_projects || 0}</p>
                </div>
                <div className="p-3 bg-blue-200 rounded-lg">
                  <FolderKanban className="h-6 w-6 text-blue-700" />
                </div>
              </div>
            </div>

            <div className="p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-purple-700 font-medium">Pending Bills</p>
                  <p className="text-2xl font-bold text-purple-900">{stats?.pending_bills_count || 0}</p>
                </div>
                <div className="p-3 bg-purple-200 rounded-lg">
                  <Clock className="h-6 w-6 text-purple-700" />
                </div>
              </div>
            </div>

            <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-green-700 font-medium">Avg. Collection</p>
                  <p className="text-2xl font-bold text-green-900">{collectionRate.toFixed(0)}%</p>
                </div>
                <div className="p-3 bg-green-200 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-green-700" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-gray-50 to-white">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks and shortcuts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a 
              href="/projects" 
              className="group p-6 bg-white hover:bg-blue-50 rounded-xl border-2 border-gray-200 hover:border-blue-300 transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 group-hover:bg-blue-200 rounded-lg transition-colors">
                  <FolderKanban className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                    New Project
                  </h3>
                  <p className="text-sm text-gray-600">Create a new project</p>
                </div>
              </div>
            </a>

            <a 
              href="/ra-bills" 
              className="group p-6 bg-white hover:bg-purple-50 rounded-xl border-2 border-gray-200 hover:border-purple-300 transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 group-hover:bg-purple-200 rounded-lg transition-colors">
                  <FileText className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-purple-600 transition-colors">
                    Create RA Bill
                  </h3>
                  <p className="text-sm text-gray-600">Generate new bill</p>
                </div>
              </div>
            </a>

            <a 
              href="/reports" 
              className="group p-6 bg-white hover:bg-green-50 rounded-xl border-2 border-gray-200 hover:border-green-300 transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 group-hover:bg-green-200 rounded-lg transition-colors">
                  <BarChart3 className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-green-600 transition-colors">
                    View Reports
                  </h3>
                  <p className="text-sm text-gray-600">Analytics & insights</p>
                </div>
              </div>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
