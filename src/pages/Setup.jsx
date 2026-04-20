import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ClipboardList, Sparkles, CheckCircle, Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../config/api'
import Button from '../components/ui/Button'

const STEPS = ['Initialize', 'Create Admin', 'Done']

export default function Setup() {
  const navigate = useNavigate()
  const [step, setStep]       = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [form, setForm]       = useState({ name: '', email: '', password: '', confirmPassword: '' })

  const handleInit = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.checkSetup()
      if (res.success && !res.needsSetup) {
        toast.success('System already set up — redirecting to login')
        navigate('/login', { replace: true })
        return
      }
      const initRes = await api.init()
      if (initRes.success) {
        toast.success('Sheets initialized!')
        setStep(1)
      } else {
        setError(initRes.error || 'Initialization failed')
      }
    } catch (err) {
      setError(err.message || 'Could not reach the API. Check your .env URL.')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAdmin = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError('All fields are required')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)
    try {
      const res = await api.setup({
        name:     form.name.trim(),
        email:    form.email.trim().toLowerCase(),
        password: form.password,
      })
      if (res.success) {
        toast.success('Admin account created!')
        setStep(2)
      } else {
        setError(res.error || 'Failed to create admin')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <motion.div
        className="w-full max-w-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center shadow-lg shadow-brand-500/25">
            <ClipboardList className="w-5.5 h-5.5 text-white" />
          </div>
          <span className="text-2xl font-bold text-slate-800 tracking-tight">FormPro</span>
        </div>

        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                i < step  ? 'bg-emerald-500 text-white' :
                i === step ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30' :
                             'bg-slate-200 text-slate-400'
              }`}>
                {i < step ? <CheckCircle className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-xs font-medium hidden sm:inline ${i === step ? 'text-brand-600' : 'text-slate-400'}`}>
                {s}
              </span>
              {i < STEPS.length - 1 && <div className={`w-8 h-0.5 ${i < step ? 'bg-emerald-400' : 'bg-slate-200'}`} />}
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">

          {/* Step 0: Initialize */}
          {step === 0 && (
            <div className="p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-brand-50 flex items-center justify-center mx-auto mb-5">
                <Sparkles className="w-8 h-8 text-brand-500" />
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">Welcome to FormPro</h2>
              <p className="text-slate-500 text-sm mb-6 max-w-sm mx-auto">
                Let's set up your performance review system. This will create the required
                database sheets and prepare everything for use.
              </p>
              {error && (
                <div className="flex items-center gap-2 bg-red-50 text-red-600 text-sm rounded-xl p-3 mb-4">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}
              <Button onClick={handleInit} loading={loading} className="w-full justify-center py-3">
                {loading ? 'Initializing…' : 'Initialize System'}
              </Button>
              <button
                onClick={() => navigate('/login')}
                className="text-xs text-slate-400 hover:text-slate-600 mt-4 transition-colors"
              >
                Already set up? Go to login →
              </button>
            </div>
          )}

          {/* Step 1: Create Admin */}
          {step === 1 && (
            <div className="p-8">
              <h2 className="text-xl font-bold text-slate-800 mb-1">Create Admin Account</h2>
              <p className="text-slate-500 text-sm mb-6">
                This will be the first admin user who can manage forms, users, and settings.
              </p>
              {error && (
                <div className="flex items-center gap-2 bg-red-50 text-red-600 text-sm rounded-xl p-3 mb-4">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}
              <form onSubmit={handleCreateAdmin} className="space-y-4">
                <div>
                  <label className="label">Full Name</label>
                  <input
                    className="input-base"
                    placeholder="Admin User"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="label">Email Address</label>
                  <input
                    type="email"
                    className="input-base"
                    placeholder="admin@company.com"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="label">Password</label>
                  <div className="relative">
                    <input
                      type={showPwd ? 'text' : 'password'}
                      className="input-base pr-11"
                      placeholder="Minimum 6 characters"
                      value={form.password}
                      onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="label">Confirm Password</label>
                  <input
                    type="password"
                    className="input-base"
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
                  />
                </div>
                <Button type="submit" loading={loading} className="w-full justify-center py-3">
                  {loading ? 'Creating…' : 'Create Admin Account'}
                </Button>
              </form>
            </div>
          )}

          {/* Step 2: Done */}
          {step === 2 && (
            <div className="p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-5">
                <CheckCircle className="w-8 h-8 text-emerald-500" />
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">All Set!</h2>
              <p className="text-slate-500 text-sm mb-6 max-w-sm mx-auto">
                FormPro is ready to use. Log in with your admin credentials to start
                creating forms, adding users, and managing reviews.
              </p>
              <Button onClick={() => navigate('/login', { replace: true })} className="w-full justify-center py-3">
                Go to Login
              </Button>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          FormPro — Employee Performance Review System
        </p>
      </motion.div>
    </div>
  )
}
