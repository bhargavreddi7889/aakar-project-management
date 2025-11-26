import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderKanban,
  FileText,
  Receipt,
  BarChart3,
  FileSpreadsheet,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
  { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { name: 'Project Master', to: '/projects', icon: FolderKanban },
  { name: 'RA Bills', to: '/ra-bills', icon: FileText },
  { name: 'GST Entries', to: '/gst-entries', icon: Receipt },
  { name: 'Project Summary', to: '/project-summary', icon: FileSpreadsheet },
  { name: 'Reports', to: '/reports', icon: BarChart3 },
]

export default function Sidebar() {
  return (
    <div className="w-64 bg-white border-r border-gray-200">
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="flex flex-col items-center justify-center h-24 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3">
          <img 
            src="/logo.png" 
            alt="Aakar Logo" 
            className="h-12 w-12 object-contain mb-2"
          />
          <h1 className="text-sm font-bold text-white text-center">Aakar Project Management</h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors',
                  isActive
                    ? 'bg-primary text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                )
              }
            >
              <item.icon className="mr-3 h-5 w-5" />
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <p className="text-xs text-center text-gray-600 font-semibold">
            AEC | AIEPL
          </p>
          <p className="text-xs text-center text-gray-500 mt-1">
            v1.0 - Excel VBA Modernized
          </p>
        </div>
      </div>
    </div>
  )
}

