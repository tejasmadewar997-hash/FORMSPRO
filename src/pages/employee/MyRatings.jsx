import { useEffect, useState } from 'react'
import { Star, TrendingUp, Award } from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../config/api'
import { PageSpinner } from '../../components/ui/Spinner'
import { StarRating, RatingBadge } from '../../components/ui/StarRating'
import Avatar from '../../components/ui/Avatar'
import { formatDate, ratingLabel } from '../../utils/helpers'

export default function MyRatings() {
  const { token } = useAuth()
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.getReviews(token), api.getSubmissions(token)])
      .then(([rr, sr]) => {
        if (rr.success && sr.success) {
          setData({ reviews: rr.reviews, submissions: sr.submissions })
        }
      })
      .finally(() => setLoading(false))
  }, [token])

  if (loading) return <PageSpinner />
  if (!data)   return <p className="text-slate-500">Failed to load.</p>

  const { reviews, submissions } = data
  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + (parseFloat(r.overallRating) || 0), 0) / reviews.length).toFixed(1)
    : null

  const trend = reviews
    .slice()
    .sort((a, b) => new Date(a.reviewedAt) - new Date(b.reviewedAt))
    .map((r, i) => ({
      index: i + 1,
      rating: parseFloat(r.overallRating) || 0,
      label: formatDate(r.reviewedAt),
    }))

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card text-center">
          <Award className="w-8 h-8 text-amber-400 mx-auto mb-2" />
          <p className="text-4xl font-bold text-slate-800">{avg ?? '—'}</p>
          <p className="text-sm text-slate-500 mt-1">Average Rating</p>
          {avg && <p className="text-xs text-brand-600 font-medium mt-1">{ratingLabel(Math.round(avg))}</p>}
        </div>
        <div className="stat-card text-center">
          <TrendingUp className="w-8 h-8 text-brand-400 mx-auto mb-2" />
          <p className="text-4xl font-bold text-slate-800">{reviews.length}</p>
          <p className="text-sm text-slate-500 mt-1">Total Reviews</p>
        </div>
        <div className="stat-card text-center">
          <Star className="w-8 h-8 text-purple-400 mx-auto mb-2" />
          <p className="text-4xl font-bold text-slate-800">{submissions.length}</p>
          <p className="text-sm text-slate-500 mt-1">Total Submissions</p>
        </div>
      </div>

      {/* Trend */}
      {trend.length > 1 && (
        <div className="card">
          <h3 className="text-base font-semibold text-slate-800 mb-5">Rating Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis domain={[0, 5]} ticks={[1,2,3,4,5]} tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,.12)' }}
              />
              <Line
                type="monotone"
                dataKey="rating"
                stroke="#6366f1"
                strokeWidth={2.5}
                dot={{ fill: '#6366f1', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Review cards */}
      <div className="space-y-4">
        <h3 className="text-base font-semibold text-slate-700">All Reviews</h3>
        {reviews.length === 0 ? (
          <div className="card text-center py-14">
            <Star className="w-10 h-10 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">No reviews yet. Submit a form to get started.</p>
          </div>
        ) : (
          reviews
            .slice()
            .sort((a, b) => new Date(b.reviewedAt) - new Date(a.reviewedAt))
            .map((r, i) => {
              const sub = submissions.find(s => s.id === r.submissionId)
              return (
                <motion.div
                  key={r.id}
                  className="card"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-slate-800">{sub?.formTitle || 'Review'}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{formatDate(r.reviewedAt)}</p>
                    </div>
                    <RatingBadge value={r.overallRating} />
                  </div>
                  <StarRating value={Math.round(parseFloat(r.overallRating))} readOnly size="sm" />
                  <p className="text-xs font-medium text-slate-500 mt-0.5">{ratingLabel(Math.round(parseFloat(r.overallRating)))}</p>
                  {r.comments && (
                    <div className="mt-3 p-3 bg-slate-50 rounded-xl">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                        Manager Feedback
                      </p>
                      <p className="text-sm text-slate-700">{r.comments}</p>
                    </div>
                  )}
                  {Object.keys(r.ratings || {}).length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-50 grid grid-cols-2 gap-2">
                      {Object.entries(r.ratings).map(([k, v]) => (
                        <div key={k} className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">{k}</span>
                          <StarRating value={parseInt(v)} readOnly size="sm" />
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )
            })
        )}
      </div>
    </div>
  )
}
