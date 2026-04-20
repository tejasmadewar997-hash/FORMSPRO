import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/layout/Layout'
import { PageSpinner } from './components/ui/Spinner'

// Pages
import Login from './pages/Login'
import Setup from './pages/Setup'

import AdminDashboard    from './pages/admin/AdminDashboard'
import UserManagement    from './pages/admin/UserManagement'
import FormBuilder       from './pages/admin/FormBuilder'
import NotificationConfig from './pages/admin/NotificationConfig'

import EmployeeDashboard from './pages/employee/EmployeeDashboard'
import FillForm          from './pages/employee/FillForm'
import MyRatings         from './pages/employee/MyRatings'

import ManagerDashboard  from './pages/manager/ManagerDashboard'
import ReviewSubmissions from './pages/manager/ReviewSubmissions'

// ── Route guards ─────────────────────────────────────────────

function RequireAuth({ children, roles }) {
  const { user, loading } = useAuth()
  if (loading) return <PageSpinner />
  if (!user)   return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to={`/${user.role}`} replace />
  return children
}

function RedirectByRole() {
  const { user, loading } = useAuth()
  if (loading) return <PageSpinner />
  if (!user)   return <Navigate to="/login" replace />
  return <Navigate to={`/${user.role}`} replace />
}

// ── App shell ─────────────────────────────────────────────────

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/setup" element={<Setup />} />

      {/* Root redirect */}
      <Route path="/" element={<RedirectByRole />} />

      {/* Admin */}
      <Route path="/admin" element={
        <RequireAuth roles={['admin']}>
          <Layout><AdminDashboard /></Layout>
        </RequireAuth>
      } />
      <Route path="/admin/users" element={
        <RequireAuth roles={['admin']}>
          <Layout><UserManagement /></Layout>
        </RequireAuth>
      } />
      <Route path="/admin/forms" element={
        <RequireAuth roles={['admin']}>
          <Layout><FormBuilder /></Layout>
        </RequireAuth>
      } />
      <Route path="/admin/config" element={
        <RequireAuth roles={['admin']}>
          <Layout><NotificationConfig /></Layout>
        </RequireAuth>
      } />

      {/* Manager */}
      <Route path="/manager" element={
        <RequireAuth roles={['manager']}>
          <Layout><ManagerDashboard /></Layout>
        </RequireAuth>
      } />
      <Route path="/manager/reviews" element={
        <RequireAuth roles={['manager']}>
          <Layout><ReviewSubmissions /></Layout>
        </RequireAuth>
      } />

      {/* Employee */}
      <Route path="/employee" element={
        <RequireAuth roles={['employee']}>
          <Layout><EmployeeDashboard /></Layout>
        </RequireAuth>
      } />
      <Route path="/employee/forms" element={
        <RequireAuth roles={['employee']}>
          <Layout><FillForm /></Layout>
        </RequireAuth>
      } />
      <Route path="/employee/forms/:formId" element={
        <RequireAuth roles={['employee']}>
          <Layout><FillForm /></Layout>
        </RequireAuth>
      } />
      <Route path="/employee/ratings" element={
        <RequireAuth roles={['employee']}>
          <Layout><MyRatings /></Layout>
        </RequireAuth>
      } />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
