import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, FileText, Settings, LogOut,
  ClipboardList, CheckSquare, Star, Bell, ChevronRight,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Avatar from '../ui/Avatar'
import clsx from 'clsx'
import toast from 'react-hot-toast'

const adminNav = [
  { to: '/admin',           label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/admin/users',     label: 'Users',        icon: Users           },
  { to: '/admin/forms',     label: 'Form Builder', icon: FileText        },
  { to: '/admin/config',    label: 'Notifications',icon: Bell            },
]

const managerNav = [
  { to: '/manager',         label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/manager/reviews', label: 'Reviews',      icon: CheckSquare     },
]

const employeeNav = [
  { to: '/employee',        label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/employee/forms',  label: 'My Forms',     icon: ClipboardList   },
  { to: '/employee/ratings',label: 'My Ratings',   icon: Star            },
]

const navMap = { admin: adminNav, manager: managerNav, employee: employeeNav }

function NavItem({ to, icon: Icon, label }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        clsx(
          'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group',
          isActive
            ? 'bg-brand-500/20 text-brand-300 shadow-inner'
            : 'text-slate-400 hover:text-white hover:bg-white/8'
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon className={clsx('w-4 h-4 shrink-0', isActive ? 'text-brand-400' : 'text-slate-500 group-hover:text-slate-300')} />
          <span className="flex-1">{label}</span>
          {isActive && <ChevronRight className="w-3.5 h-3.5 text-brand-400" />}
        </>
      )}
    </NavLink>
  )
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const items = navMap[user?.role] || []

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  return (
    <aside className="w-60 min-h-screen bg-gradient-to-b from-slate-900 via-slate-900 to-sidebar flex flex-col shrink-0">
      {/* Logo */}
      <div className="px-5 pt-6 pb-4 border-b border-white/8">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center shadow-glow">
            <ClipboardList className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-base leading-none">FormPro</p>
            <p className="text-slate-500 text-[10px] mt-0.5 uppercase tracking-widest">Performance</p>
          </div>
        </div>
      </div>

      {/* Role label */}
      <div className="px-5 pt-5 pb-2">
        <p className="text-slate-600 text-[10px] uppercase tracking-widest font-semibold mb-2">
          {user?.role === 'admin' ? 'Administration' : user?.role === 'manager' ? 'Management' : 'My Workspace'}
        </p>
        <nav className="flex flex-col gap-1">
          {items.map(item => <NavItem key={item.to} {...item} />)}
        </nav>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* User profile */}
      <div className="px-4 py-4 border-t border-white/8">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors">
          <Avatar name={user?.name} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate leading-none">{user?.name}</p>
            <p className="text-slate-500 text-xs mt-0.5 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            title="Logout"
            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
