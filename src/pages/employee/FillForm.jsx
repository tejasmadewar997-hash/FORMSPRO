import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ClipboardList, CheckCircle, ArrowLeft, Send } from 'lucide-react'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../config/api'
import Button from '../../components/ui/Button'
import { PageSpinner } from '../../components/ui/Spinner'
import { formatDate } from '../../utils/helpers'

// ── Field renderer ───────────────────────────────────────────
function FormField({ field, value, onChange }) {
  const required = field.required

  if (field.type === 'text') {
    return (
      <div>
        <label className="label">
          {field.label} {required && <span className="text-red-500">*</span>}
        </label>
        <input
          className="input-base"
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          placeholder="Your answer…"
          required={required}
        />
      </div>
    )
  }

  if (field.type === 'textarea') {
    return (
      <div>
        <label className="label">
          {field.label} {required && <span className="text-red-500">*</span>}
        </label>
        <textarea
          className="input-base resize-none"
          rows={4}
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          placeholder="Your answer…"
          required={required}
        />
      </div>
    )
  }

  if (field.type === 'date') {
    return (
      <div>
        <label className="label">
          {field.label} {required && <span className="text-red-500">*</span>}
        </label>
        <input
          type="date"
          className="input-base"
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          required={required}
        />
      </div>
    )
  }

  if (field.type === 'rating') {
    return (
      <div>
        <label className="label">
          {field.label} {required && <span className="text-red-500">*</span>}
        </label>
        <div className="flex items-center gap-2 mt-1">
          {[1, 2, 3, 4, 5].map(n => (
            <button
              key={n}
              type="button"
              onClick={() => onChange(n)}
              className={`w-10 h-10 rounded-full border-2 font-semibold text-sm transition-all
                ${value === n
                  ? 'border-brand-500 bg-brand-500 text-white scale-110 shadow-glow'
                  : 'border-slate-200 text-slate-400 hover:border-brand-300 hover:text-brand-500'
                }`}
            >
              {n}
            </button>
          ))}
          {value && (
            <span className="text-xs text-slate-400 ml-2">
              {['', 'Poor', 'Below Average', 'Average', 'Good', 'Excellent'][value]}
            </span>
          )}
        </div>
      </div>
    )
  }

  if (field.type === 'number') {
    return (
      <div>
        <label className="label">
          {field.label} {required && <span className="text-red-500">*</span>}
        </label>
        <input
          type="number"
          className="input-base"
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          placeholder="Enter a number…"
          required={required}
        />
      </div>
    )
  }

  if (field.type === 'email') {
    return (
      <div>
        <label className="label">
          {field.label} {required && <span className="text-red-500">*</span>}
        </label>
        <input
          type="email"
          className="input-base"
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          placeholder="user@example.com"
          required={required}
        />
      </div>
    )
  }

  if (field.type === 'select') {
    return (
      <div>
        <label className="label">
          {field.label} {required && <span className="text-red-500">*</span>}
        </label>
        <select
          className="input-base"
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          required={required}
        >
          <option value="">Select an option…</option>
          {(field.options || []).map((o, i) => <option key={i} value={o}>{o}</option>)}
        </select>
      </div>
    )
  }

  if (field.type === 'radio') {
    return (
      <div>
        <label className="label">
          {field.label} {required && <span className="text-red-500">*</span>}
        </label>
        <div className="space-y-2 mt-1">
          {(field.options || []).map((o, i) => (
            <label key={i} className="flex items-center gap-2.5 cursor-pointer group">
              <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors
                ${value === o ? 'border-brand-500 bg-brand-500' : 'border-slate-300 group-hover:border-brand-300'}`}>
                {value === o && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
              </span>
              <input type="radio" className="sr-only" value={o} checked={value === o} onChange={() => onChange(o)} />
              <span className="text-sm text-slate-700">{o}</span>
            </label>
          ))}
        </div>
      </div>
    )
  }

  if (field.type === 'checkbox') {
    const selected = Array.isArray(value) ? value : []
    const toggle = (opt) => {
      const next = selected.includes(opt)
        ? selected.filter(v => v !== opt)
        : [...selected, opt]
      onChange(next)
    }
    return (
      <div>
        <label className="label">
          {field.label} {required && <span className="text-red-500">*</span>}
        </label>
        <div className="space-y-2 mt-1">
          {(field.options || []).map((o, i) => (
            <label key={i} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={selected.includes(o)}
                onChange={() => toggle(o)}
                className="w-4 h-4 rounded accent-brand-500 border-slate-300"
              />
              <span className="text-sm text-slate-700">{o}</span>
            </label>
          ))}
        </div>
      </div>
    )
  }

  return null
}

// ── Form list view ───────────────────────────────────────────
function FormList({ forms, submissions, onSelect }) {
  const hasSubmitted = (formId) => submissions.some(s => s.formId === formId)

  return (
    <div className="space-y-4 animate-fade-in">
      <h2 className="text-base font-semibold text-slate-700">Select a form to complete</h2>
      {forms.length === 0 && (
        <div className="card text-center py-16">
          <ClipboardList className="w-10 h-10 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-400 text-sm">No active forms available at the moment.</p>
        </div>
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {forms.map(f => {
          const submitted = hasSubmitted(f.id)
          return (
            <div key={f.id} className="card hover:shadow-card-hover transition-shadow">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center shrink-0">
                  <ClipboardList className="w-4.5 h-4.5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-slate-800 leading-tight">{f.title}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">{f.fields?.length || 0} questions</p>
                </div>
              </div>
              {f.description && <p className="text-xs text-slate-500 mb-3 line-clamp-2">{f.description}</p>}
              <div className="flex items-center justify-between">
                {submitted
                  ? <span className="badge-green"><CheckCircle className="w-3 h-3" /> Submitted</span>
                  : <span className="badge-blue">Open</span>
                }
                <Button size="sm" onClick={() => onSelect(f)} variant={submitted ? 'secondary' : 'primary'}>
                  {submitted ? 'View' : 'Fill Form'}
                </Button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Fill form view ───────────────────────────────────────────
export default function FillForm() {
  const { token, user } = useAuth()
  const navigate = useNavigate()
  const { formId } = useParams()  // optional — if coming via deep link

  const [forms,       setForms]       = useState([])
  const [submissions, setSubmissions] = useState([])
  const [selected,    setSelected]    = useState(null)
  const [answers,     setAnswers]     = useState({})
  const [submitted,   setSubmitted]   = useState(false)
  const [submitting,  setSubmitting]  = useState(false)
  const [loading,     setLoading]     = useState(true)

  useEffect(() => {
    Promise.all([api.getForms(token), api.getSubmissions(token)])
      .then(([fr, sr]) => {
        if (fr.success) setForms(fr.forms.filter(f => f.status === 'active'))
        if (sr.success) setSubmissions(sr.submissions)
      })
      .finally(() => setLoading(false))
  }, [token])

  // Auto-select if formId provided via URL
  useEffect(() => {
    if (formId && forms.length) {
      const f = forms.find(f => f.id === formId)
      if (f) setSelected(f)
    }
  }, [formId, forms])

  const handleAnswer = (fieldLabel, val) =>
    setAnswers(a => ({ ...a, [fieldLabel]: val }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    // Validate required fields
    const missing = selected.fields.filter(f => f.required && !answers[f.label])
    if (missing.length) {
      toast.error(`Please answer: ${missing.map(f => f.label).join(', ')}`)
      return
    }
    setSubmitting(true)
    const res = await api.createSubmission(token, {
      formId:    selected.id,
      formTitle: selected.title,
      formData:  answers,
    })
    if (!res.success) { toast.error(res.error); setSubmitting(false); return }
    setSubmitted(true)
    setSubmitting(false)
  }

  if (loading) return <PageSpinner />

  if (submitted) {
    return (
      <motion.div
        className="max-w-md mx-auto text-center pt-20"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-10 h-10 text-emerald-500" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Submitted!</h2>
        <p className="text-slate-500 text-sm mb-6">
          Your review for <strong>{selected.title}</strong> has been sent to your manager.
        </p>
        <div className="flex justify-center gap-3">
          <Button variant="secondary" onClick={() => { setSelected(null); setSubmitted(false); setAnswers({}) }}>
            Back to Forms
          </Button>
          <Button onClick={() => navigate('/employee')}>Go to Dashboard</Button>
        </div>
      </motion.div>
    )
  }

  if (selected) {
    return (
      <motion.div
        className="max-w-2xl animate-slide-up"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {/* Back */}
        <button
          onClick={() => { setSelected(null); setAnswers({}) }}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to forms
        </button>

        <div className="card">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-800">{selected.title}</h2>
            {selected.description && (
              <p className="text-slate-500 text-sm mt-1">{selected.description}</p>
            )}
            <div className="flex items-center gap-2 mt-3">
              <span className="text-xs text-slate-400">{selected.fields.length} questions</span>
              <span className="w-1 h-1 rounded-full bg-slate-300" />
              <span className="text-xs text-red-400">* required</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {selected.fields.map((field, i) => (
              <motion.div key={field.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <FormField
                  field={field}
                  value={answers[field.label]}
                  onChange={val => handleAnswer(field.label, val)}
                />
              </motion.div>
            ))}

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <Button type="submit" loading={submitting} icon={Send}>
                Submit Review
              </Button>
            </div>
          </form>
        </div>
      </motion.div>
    )
  }

  return <FormList forms={forms} submissions={submissions} onSelect={setSelected} />
}
