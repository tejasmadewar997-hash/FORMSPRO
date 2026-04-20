import { useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Bell } from 'lucide-react'
import Badge from '../ui/Badge'

const titleMap = {
  '/admin':            'Dashboard',
  '/admin/users':      'User Management',
  '/admin/forms':      'Form Builder',
  '/admin/config':     'Notification Settings',
  '/manager':          'Dashboard',
  '/manager/reviews':  'Pending Reviews',
  '/employee':         'Dashboard',
  '/employee/forms':   'My Forms',
  '/employee/ratings': 'My Ratings',
}

const roleLabel = { admin: 'Admin', manager: 'Manager', employee: 'Employee' }
const roleBadgeVariant = { admin: 'purple', manager: 'blue', employee: 'green' }

export default function Header() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const title = titleMap[pathname] || 'FormPro'

  return (
    <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 shrink-0">
      <div>
        <h1 className="text-lg font-semibold text-slate-800 leading-tight">{title}</h1>
        <p className="text-xs text-slate-400">
          Welcome back, <span className="font-medium text-slate-600">{user?.name}</span>
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Badge variant={roleBadgeVariant[user?.role] || 'blue'}>
          {roleLabel[user?.role] || user?.role}
        </Badge>
        <button className="relative p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
          <Bell className="w-5 h-5" />
        </button>
      </div>
    </header>
  )
}
