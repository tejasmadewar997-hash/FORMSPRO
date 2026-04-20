import { useEffect, useState } from 'react'
import { CheckCircle, ChevronRight, Star, MessageSquare, Send, ArrowLeft } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../config/api'
import Button from '../../components/ui/Button'
import Textarea from '../../components/ui/Textarea'
import { PageSpinner } from '../../components/ui/Spinner'
import { StarRating, RatingBadge } from '../../components/ui/StarRating'
import Avatar from '../../components/ui/Avatar'
import { timeAgo, formatDateTime, ratingLabel } from '../../utils/helpers'

// ── Submission detail / review form ─────────────────────────
function ReviewPanel({ submission, existingReview, forms, onDone }) {
  const { token } = useAuth()
  const form = forms.find(f => f.id === submission.formId)
  const formData = submission.data || {}

  const [ratings,  setRatings]  = useState({})
  const [overall,  setOverall]  = useState(existingReview ? parseFloat(existingReview.overallRating) : 0)
  const [comments, setComments] = useState(existingReview?.comments || '')
  const [saving,   setSaving]   = useState(false)

  const isReviewed = !!existingReview

  const handleSubmit = async () => {
    if (overall === 0) { toast.error('Please give an overall rating'); return }
    setSaving(true)
    const res = await api.createReview(token, {
      submissionId:  submission.id,
      employeeId:    submission.employeeId,
      ratings,
      overallRating: overall,
      comments,
    })
    if (!res.success) { toast.error(res.error); setSaving(false); return }
    toast.success('Review submitted!')
    onDone()
  }

  return (
    <motion.div className="max-w-2xl animate-slide-up">
      <button onClick={onDone} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-5 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to reviews
      </button>

      {/* Employee info */}
      <div className="card mb-4">
        <div className="flex items-center gap-4">
          <Avatar name={submission.employeeName} size="lg" />
          <div>
            <h2 className="text-lg font-bold text-slate-800">{submission.employeeName}</h2>
            <p className="text-slate-500 text-sm">{submission.employeeEmail}</p>
            <p className="text-xs text-slate-400 mt-0.5">Submitted {timeAgo(submission.submittedAt)}</p>
          </div>
          <div className="ml-auto">
            <span className={submission.status === 'reviewed' ? 'badge-green' : 'badge-yellow'}>
              {submission.status}
            </span>
          </div>
        </div>
      </div>

      {/* Submitted answers */}
      <div className="card mb-4">
        <h3 className="text-base font-semibold text-slate-800 mb-4">
          {submission.formTitle} — Submission
        </h3>
        <div className="space-y-4">
          {form?.fields?.map((field, i) => (
            <div key={i} className="grid grid-cols-2 gap-3 py-3 border-b border-slate-50 last:border-0">
              <p className="text-sm font-medium text-slate-600">{field.label}</p>
              <p className="text-sm text-slate-800">
                {formData[field.label] !== undefined && formData[field.label] !== ''
                  ? String(formData[field.label])
                  : <span className="text-slate-300">—</span>
                }
              </p>
            </div>
          ))}
          {!form?.fields?.length && (
            Object.entries(formData).map(([k, v]) => (
              <div key={k} className="grid grid-cols-2 gap-3 py-3 border-b border-slate-50 last:border-0">
                <p className="text-sm font-medium text-slate-600">{k}</p>
                <p className="text-sm text-slate-800">{String(v)}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Review form */}
      {isReviewed ? (
        <div className="card bg-emerald-50 border-emerald-100">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-5 h-5 text-emerald-500" />
            <h3 className="text-base font-semibold text-emerald-800">Review Submitted</h3>
          </div>
          <div className="flex items-center gap-3 mb-3">
            <p className="text-sm text-slate-600">Overall Rating:</p>
            <RatingBadge value={existingReview.overallRating} />
            <span className="text-sm font-medium text-slate-600">{ratingLabel(existingReview.overallRating)}</span>
          </div>
          {existingReview.comments && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Comments</p>
              <p className="text-sm text-slate-700 bg-white rounded-xl p-3">{existingReview.comments}</p>
            </div>
          )}
          <p className="text-xs text-slate-400 mt-3">Reviewed {formatDateTime(existingReview.reviewedAt)}</p>
        </div>
      ) : (
        <div className="card">
          <div className="flex items-center gap-2 mb-5">
            <Star className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-semibold text-slate-800">Rate this Submission</h3>
          </div>

          {/* Per-field ratings (for rating type fields) */}
          {form?.fields?.filter(f => f.type === 'rating').map(field => (
            <div key={field.id} className="flex items-center justify-between py-3 border-b border-slate-50">
              <p className="text-sm text-slate-600">{field.label}</p>
              <StarRating
                value={ratings[field.label] || 0}
                onChange={v => setRatings(r => ({ ...r, [field.label]: v }))}
              />
            </div>
          ))}

          {/* Overall rating */}
          <div className="py-4">
            <p className="text-sm font-semibold text-slate-700 mb-2">Overall Rating *</p>
            <div className="flex items-center gap-3">
              <StarRating value={overall} onChange={setOverall} size="lg" />
              {overall > 0 && (
                <span className="text-sm text-slate-500">{ratingLabel(overall)}</span>
              )}
            </div>
          </div>

          {/* Comments */}
          <div className="py-3 border-t border-slate-50">
            <Textarea
              label="Feedback / Comments"
              value={comments}
              onChange={e => setComments(e.target.value)}
              placeholder="Share specific feedback for the employee…"
              rows={4}
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button loading={saving} icon={Send} onClick={handleSubmit}>
              Submit Review
            </Button>
          </div>
        </div>
      )}
    </motion.div>
  )
}

// ── Submissions list ─────────────────────────────────────────
export default function ReviewSubmissions() {
  const { token } = useAuth()
  const [submissions, setSubmissions] = useState([])
  const [reviews,     setReviews]     = useState([])
  const [forms,       setForms]       = useState([])
  const [filter,      setFilter]      = useState('pending') // pending | reviewed | all
  const [selected,    setSelected]    = useState(null)
  const [loading,     setLoading]     = useState(true)

  const load = () =>
    Promise.all([api.getSubmissions(token), api.getReviews(token), api.getForms(token)])
      .then(([sr, rr, fr]) => {
        if (sr.success) setSubmissions(sr.submissions)
        if (rr.success) setReviews(rr.reviews)
        if (fr.success) setForms(fr.forms)
      })
      .finally(() => setLoading(false))

  useEffect(() => { load() }, []) // eslint-disable-line

  if (loading) return <PageSpinner />

  if (selected) {
    const review = reviews.find(r => r.submissionId === selected.id)
    return (
      <ReviewPanel
        submission={selected}
        existingReview={review || null}
        forms={forms}
        onDone={() => { setSelected(null); load() }}
      />
    )
  }

  const filtered = submissions.filter(s => {
    if (filter === 'pending')  return s.status === 'pending'
    if (filter === 'reviewed') return s.status === 'reviewed'
    return true
  })

  const pendingCount  = submissions.filter(s => s.status === 'pending').length
  const reviewedCount = submissions.filter(s => s.status === 'reviewed').length

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Filter tabs */}
      <div className="flex gap-1 bg-white rounded-xl p-1 border border-slate-200 w-fit">
        {[
          { key: 'pending',  label: 'Pending',  count: pendingCount  },
          { key: 'reviewed', label: 'Reviewed', count: reviewedCount },
          { key: 'all',      label: 'All',      count: submissions.length },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5
              ${filter === t.key
                ? 'bg-brand-500 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
              }`}
          >
            {t.label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${filter === t.key ? 'bg-white/20' : 'bg-slate-100'}`}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card text-center py-16">
          <CheckCircle className="w-10 h-10 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-400 text-sm">
            {filter === 'pending' ? "No pending reviews — all caught up!" : "No submissions found."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(s => {
            const review = reviews.find(r => r.submissionId === s.id)
            return (
              <motion.div
                key={s.id}
                className="card hover:shadow-card-hover transition-shadow cursor-pointer group"
                onClick={() => setSelected(s)}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="flex items-center gap-4">
                  <Avatar name={s.employeeName} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-slate-800">{s.employeeName}</p>
                      <span className={s.status === 'reviewed' ? 'badge-green' : 'badge-yellow'}>
                        {s.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 mt-0.5">{s.formTitle}</p>
                    <p className="text-xs text-slate-400">{timeAgo(s.submittedAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {review && <RatingBadge value={review.overallRating} />}
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-brand-400 transition-colors" />
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
