import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { Eye, EyeOff, ClipboardList, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [showPwd, setShowPwd] = useState(false)

  const {
    register, handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm()

  const onSubmit = async ({ email, password }) => {
    try {
      const user = await login(email, password)
      toast.success(`Welcome back, ${user.name}!`)
      navigate(`/${user.role}`, { replace: true })
    } catch (err) {
      toast.error(err.message || 'Login failed')
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left — branding panel */}
      <motion.div
        className="hidden lg:flex flex-col justify-between w-[55%] bg-gradient-to-br from-brand-900 via-brand-800 to-purple-900 p-12 relative overflow-hidden"
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Background blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -left-20 w-80 h-80 bg-brand-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10  w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/3   w-60 h-60 bg-pink-500/10  rounded-full blur-3xl" />
        </div>

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-white" />
          </div>
          <span className="text-white text-xl font-bold tracking-tight">FormPro</span>
        </div>

        {/* Hero text */}
        <div className="relative space-y-6">
          <div className="flex items-center gap-2 text-brand-300 text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            <span>Performance Review System</span>
          </div>
          <h2 className="text-4xl font-bold text-white leading-tight">
            Empower teams.<br />
            Drive growth.<br />
            <span className="text-brand-300">Track excellence.</span>
          </h2>
          <p className="text-slate-300 text-base max-w-sm leading-relaxed">
            A streamlined review platform where employees submit performance forms and managers
            provide structured, meaningful feedback — all powered by Google Sheets.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2 pt-2">
            {['Role-based Access', 'Customizable Forms', 'Email Alerts', 'Live Dashboard'].map(f => (
              <span key={f} className="px-3 py-1.5 bg-white/10 backdrop-blur rounded-full text-white text-xs font-medium border border-white/15">
                {f}
              </span>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="relative grid grid-cols-3 gap-4">
          {[
            { val: '3', label: 'Role Types' },
            { val: '∞', label: 'Custom Forms' },
            { val: '100%', label: 'Lightweight' },
          ].map(s => (
            <div key={s.label} className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/10">
              <p className="text-2xl font-bold text-white">{s.val}</p>
              <p className="text-slate-400 text-xs mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Right — login form */}
      <motion.div
        className="flex-1 flex items-center justify-center p-8 bg-slate-50"
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
              <ClipboardList className="w-4 h-4 text-white" />
            </div>
            <span className="text-slate-800 font-bold text-lg">FormPro</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-800">Sign in</h1>
            <p className="text-slate-500 text-sm mt-1">Enter your credentials to continue</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email */}
            <div>
              <label className="label">Email address</label>
              <input
                type="email"
                placeholder="you@company.com"
                autoComplete="email"
                className={`input-base ${errors.email ? 'border-red-400 focus:ring-red-100' : ''}`}
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /\S+@\S+\.\S+/, message: 'Enter a valid email' },
                })}
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className={`input-base pr-11 ${errors.password ? 'border-red-400 focus:ring-red-100' : ''}`}
                  {...register('password', { required: 'Password is required' })}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
            </div>

            <Button type="submit" loading={isSubmitting} className="w-full justify-center py-3 text-base">
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p className="text-center text-xs text-slate-400 mt-8">
            Account access is managed by your administrator.
          </p>
          <p className="text-center mt-3">
            <Link to="/setup" className="text-xs text-brand-500 hover:text-brand-600 font-medium transition-colors">
              First time? Run setup →
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
