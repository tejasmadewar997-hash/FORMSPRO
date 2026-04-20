import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardList, CheckCircle, Clock, Star, ArrowRight } from 'lucide-react'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
} from 'recharts'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../config/api'
import { PageSpinner } from '../../components/ui/Spinner'
import { formatDate, timeAgo } from '../../utils/helpers'
import { RatingBadge } from '../../components/ui/StarRating'
import Button from '../../components/ui/Button'

function StatCard({ icon: Icon, label, value, color, delay }) {
  const bg = {
    indigo: 'from-brand-500 to-brand-600',
    green:  'from-emerald-500 to-emerald-600',
    amber:  'from-amber-500 to-amber-600',
    purple: 'from-purple-500 to-purple-600',
  }[color]

  return (
    <motion.div
      className="stat-card"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <div className={`absolute top-0 right-0 w-16 h-16 bg-gradient-to-br ${bg} opacity-5 rounded-bl-[50px]`} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="text-3xl font-bold text-slate-800 mt-1">{value ?? '—'}</p>
        </div>
        <div className={`p-2.5 rounded-xl bg-gradient-to-br ${bg}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </motion.div>
  )
}

export default function EmployeeDashboard() {
  const { token } = useAuth()
  const navigate  = useNavigate()
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getDashboardData(token)
      .then(r => { if (r.success) setData(r.data) })
      .finally(() => setLoading(false))
  }, [token])

  if (loading) return <PageSpinner />
  if (!data)   return <p className="text-slate-500">Failed to load dashboard.</p>

  const radarData = (data.reviews || []).slice(-1)[0]?.ratings
    ? Object.entries((data.reviews || []).slice(-1)[0].ratings).map(([k, v]) => ({ subject: k, value: parseFloat(v) || 0 }))
    : []

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={ClipboardList} label="Total Submissions" value={data.totalSubmissions} color="indigo" delay={0}    />
        <StatCard icon={Clock}         label="Pending Review"    value={data.pendingReviews}   color="amber"  delay={0.05} />
        <StatCard icon={CheckCircle}   label="Reviewed"          value={data.completedReviews} color="green"  delay={0.1}  />
        <StatCard icon={Star}          label="Average Rating"    value={data.averageRating ? `${data.averageRating}/5` : '—'} color="purple" delay={0.15} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Available forms */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-800">Available Forms</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/employee/forms')}>
              View all <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>
          {(data.availableForms || []).length === 0 ? (
            <p className="text-slate-400 text-sm py-4 text-center">No forms assigned yet.</p>
          ) : (
            <div className="space-y-2">
              {(data.availableForms || []).slice(0, 5).map(f => (
                <div key={f.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center">
                      <ClipboardList className="w-4 h-4 text-brand-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700">{f.title}</p>
                      <p className="text-xs text-slate-400">{f.fields?.length || 0} questions</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => navigate(`/employee/forms/${f.id}`)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    Fill
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Radar chart */}
        <div className="card">
          <h3 className="text-base font-semibold text-slate-800 mb-4">Latest Review</h3>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#f1f5f9" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Radar dataKey="value" fill="#6366f1" fillOpacity={0.25} stroke="#6366f1" strokeWidth={2} dot />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-slate-300 text-sm">
              No reviews yet
            </div>
          )}
        </div>
      </div>

      {/* Recent submissions */}
      <div className="card">
        <h3 className="text-base font-semibold text-slate-800 mb-4">My Submissions</h3>
        {(data.submissions || []).length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-6">No submissions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-slate-100">
                  {['Form', 'Submitted', 'Status', 'Rating'].map(h => (
                    <th key={h} className="pb-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {(data.submissions || []).map(s => {
                  const review = (data.reviews || []).find(r => r.submissionId === s.id)
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 font-medium text-slate-700">{s.formTitle}</td>
                      <td className="py-3 text-slate-400 text-xs">{timeAgo(s.submittedAt)}</td>
                      <td className="py-3">
                        <span className={s.status === 'reviewed' ? 'badge-green' : 'badge-yellow'}>{s.status}</span>
                      </td>
                      <td className="py-3">
                        {review ? <RatingBadge value={review.overallRating} /> : <span className="text-slate-300 text-xs">—</span>}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
