import { useEffect, useState } from 'react'
import { Star, Clock, CheckCircle, Users, TrendingUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../config/api'
import { PageSpinner } from '../../components/ui/Spinner'
import { timeAgo, ratingColor } from '../../utils/helpers'
import { RatingBadge } from '../../components/ui/StarRating'
import Avatar from '../../components/ui/Avatar'

const COLORS = ['#ef4444','#f59e0b','#6366f1','#10b981','#8b5cf6']

function StatCard({ icon: Icon, label, value, color, delay }) {
  const bg = {
    indigo: 'from-brand-500 to-brand-600',
    green:  'from-emerald-500 to-emerald-600',
    amber:  'from-amber-500 to-amber-600',
    teal:   'from-teal-500 to-teal-600',
  }[color]

  return (
    <motion.div className="stat-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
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

export default function ManagerDashboard() {
  const { token } = useAuth()
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getDashboardData(token)
      .then(r => { if (r.success) setData(r.data) })
      .finally(() => setLoading(false))
  }, [token])

  if (loading) return <PageSpinner />
  if (!data)   return <p className="text-slate-500">Failed to load dashboard.</p>

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users}       label="My Employees"      value={data.totalEmployees}   color="teal"   delay={0}    />
        <StatCard icon={Clock}       label="Pending Reviews"   value={data.pendingReviews}   color="amber"  delay={0.05} />
        <StatCard icon={CheckCircle} label="Completed Reviews" value={data.completedReviews} color="green"  delay={0.1}  />
        <StatCard icon={Star}        label="Avg. Rating Given" value={data.averageRating ? `${data.averageRating}/5` : '—'} color="indigo" delay={0.15} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Rating dist */}
        <div className="card lg:col-span-2">
          <h3 className="text-base font-semibold text-slate-800 mb-5">Ratings Given</h3>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={data.ratingDistribution} barSize={38}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="rating" tick={{ fontSize: 12, fill: '#94a3b8' }}
                tickFormatter={v => ['','★','★★','★★★','★★★★','★★★★★'][v] || v} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} allowDecimals={false} />
              <Tooltip
                formatter={v => [v, 'Reviews']}
                labelFormatter={v => `${v} Star${v > 1 ? 's' : ''}`}
                contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,.12)' }}
              />
              <Bar dataKey="count" radius={[6,6,0,0]}>
                {data.ratingDistribution.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Employee list */}
        <div className="card">
          <h3 className="text-base font-semibold text-slate-800 mb-4">My Team</h3>
          {(data.employees || []).length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-6">No employees assigned.</p>
          ) : (
            <div className="space-y-3">
              {(data.employees || []).map(e => {
                const empReviews = (data.reviews || []).filter(r => r.employeeId === e.id)
                const avg = empReviews.length
                  ? (empReviews.reduce((s, r) => s + (parseFloat(r.overallRating) || 0), 0) / empReviews.length).toFixed(1)
                  : null
                return (
                  <div key={e.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                    <Avatar name={e.name} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">{e.name}</p>
                      <p className="text-xs text-slate-400 truncate">{e.email}</p>
                    </div>
                    {avg ? <RatingBadge value={avg} /> : <span className="text-xs text-slate-300">—</span>}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent submissions */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-slate-800">Recent Submissions</h3>
          <TrendingUp className="w-4 h-4 text-slate-400" />
        </div>
        {(data.recentSubmissions || []).length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-6">No submissions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-slate-100">
                  {['Employee','Form','Submitted','Status'].map(h => (
                    <th key={h} className="pb-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {(data.recentSubmissions || []).map(s => (
                  <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <Avatar name={s.employeeName} size="sm" />
                        <span className="font-medium text-slate-700">{s.employeeName}</span>
                      </div>
                    </td>
                    <td className="py-3 text-slate-600">{s.formTitle}</td>
                    <td className="py-3 text-slate-400 text-xs">{timeAgo(s.submittedAt)}</td>
                    <td className="py-3">
                      <span className={s.status === 'reviewed' ? 'badge-green' : 'badge-yellow'}>{s.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
