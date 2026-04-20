import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Plus, Pencil, Trash2, Search, UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../config/api'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Modal from '../../components/ui/Modal'
import Avatar from '../../components/ui/Avatar'
import { PageSpinner } from '../../components/ui/Spinner'
import { formatDate, getRoleBadgeClass, capitalize } from '../../utils/helpers'

const ROLE_OPTS = [
  { value: 'employee', label: 'Employee' },
  { value: 'manager',  label: 'Manager'  },
  { value: 'admin',    label: 'Admin'    },
]

function UserForm({ onSubmit, defaultValues, managers, isEdit = false }) {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({ defaultValues })
  const role = watch('role')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Full Name"
        placeholder="Jane Smith"
        error={errors.name?.message}
        {...register('name', { required: 'Name is required' })}
      />
      <Input
        label="Email Address"
        type="email"
        placeholder="jane@company.com"
        error={errors.email?.message}
        {...register('email', {
          required: 'Email is required',
          pattern: { value: /\S+@\S+\.\S+/, message: 'Enter a valid email' },
        })}
      />
      <Input
        label={isEdit ? 'New Password (leave blank to keep)' : 'Password'}
        type="password"
        placeholder="••••••••"
        error={errors.password?.message}
        {...register('password', {
          required: !isEdit && 'Password is required',
          minLength: { value: 6, message: 'Minimum 6 characters' },
        })}
      />
      <Select
        label="Role"
        options={ROLE_OPTS}
        placeholder="Select role"
        error={errors.role?.message}
        {...register('role', { required: 'Role is required' })}
      />
      {role === 'employee' && (
        <Select
          label="Assigned Manager"
          options={managers.map(m => ({ value: m.id, label: m.name }))}
          placeholder="Select manager"
          {...register('managerId')}
        />
      )}
      <div className="pt-2 flex justify-end gap-3">
        <Button type="submit" loading={isSubmitting}>
          {isEdit ? 'Save Changes' : 'Create User'}
        </Button>
      </div>
    </form>
  )
}

export default function UserManagement() {
  const { token } = useAuth()
  const [users,    setUsers]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [modal,    setModal]    = useState(null) // null | 'create' | { user }
  const [deleting, setDeleting] = useState(null)

  const load = () =>
    api.getUsers(token)
      .then(r => { if (r.success) setUsers(r.users) })
      .finally(() => setLoading(false))

  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const managers = users.filter(u => u.role === 'manager')

  const filtered = users.filter(u => {
    const q = search.toLowerCase()
    const matchSearch = !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)
    const matchRole   = !roleFilter || u.role === roleFilter
    return matchSearch && matchRole
  })

  const handleCreate = async (data) => {
    const res = await api.createUser(token, data)
    if (!res.success) { toast.error(res.error); return }
    toast.success('User created')
    setModal(null)
    load()
  }

  const handleEdit = async (data) => {
    const payload = { ...data, id: modal.user.id }
    if (!payload.password) delete payload.password
    const res = await api.updateUser(token, payload)
    if (!res.success) { toast.error(res.error); return }
    toast.success('User updated')
    setModal(null)
    load()
  }

  const handleDelete = async (id) => {
    setDeleting(id)
    const res = await api.deleteUser(token, id)
    if (!res.success) { toast.error(res.error) } else { toast.success('User deleted'); load() }
    setDeleting(null)
  }

  if (loading) return <PageSpinner />

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            className="input-base pl-9"
            placeholder="Search by name or email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-base w-40"
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value)}
        >
          <option value="">All roles</option>
          {ROLE_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <Button icon={UserPlus} onClick={() => setModal('create')}>New User</Button>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              {['User', 'Role', 'Manager', 'Status', 'Created', ''].map(h => (
                <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400 text-sm">
                  No users found.
                </td>
              </tr>
            ) : filtered.map(u => {
              const mgr = managers.find(m => m.id === u.managerId)
              return (
                <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar name={u.name} size="sm" />
                      <div>
                        <p className="font-medium text-slate-800">{u.name}</p>
                        <p className="text-xs text-slate-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={getRoleBadgeClass(u.role)}>{capitalize(u.role)}</span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-500 text-xs">{mgr?.name || '—'}</td>
                  <td className="px-5 py-3.5">
                    <span className={u.status === 'active' ? 'badge-green' : 'badge-red'}>
                      {capitalize(u.status)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-400 text-xs">{formatDate(u.createdAt)}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1 justify-end">
                      <button
                        onClick={() => setModal({ user: u })}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(u.id)}
                        disabled={deleting === u.id}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      <Modal open={modal === 'create'} onClose={() => setModal(null)} title="Create New User">
        <UserForm onSubmit={handleCreate} managers={managers} />
      </Modal>

      <Modal open={!!modal?.user} onClose={() => setModal(null)} title="Edit User">
        {modal?.user && (
          <UserForm
            onSubmit={handleEdit}
            managers={managers}
            isEdit
            defaultValues={{
              name:      modal.user.name,
              email:     modal.user.email,
              role:      modal.user.role,
              managerId: modal.user.managerId,
              status:    modal.user.status,
            }}
          />
        )}
      </Modal>
    </div>
  )
}
