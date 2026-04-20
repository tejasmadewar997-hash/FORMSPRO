import { useEffect, useState } from 'react'
import { Users, FileText, CheckSquare, Clock, TrendingUp, Star } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../config/api'
import { PageSpinner } from '../../components/ui/Spinner'
import { formatDate, timeAgo, ratingColor } from '../../utils/helpers'

const COLORS = ['#ef4444','#f59e0b','#6366f1','#10b981','#8b5cf6']

function StatCard({ icon: Icon, label, value, sub, color, delay = 0 }) {
  const bg = {
    indigo:  'from-brand-500 to-brand-600',
    purple:  'from-purple-500 to-purple-600',
    green:   'from-emerald-500 to-emerald-600',
    amber:   'from-amber-500 to-amber-600',
    sky:     'from-sky-500 to-sky-600',
  }[color] || 'from-brand-500 to-brand-600'

  return (
    <motion.div
      className="stat-card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${bg} opacity-5 rounded-bl-[60px]`} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 font-medium">{label}</p>
          <p className="text-3xl font-bold text-slate-800 mt-1">{value ?? '—'}</p>
          {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
        </div>
        <div className={`p-2.5 rounded-xl bg-gradient-to-br ${bg} shadow-sm`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </motion.div>
  )
}

export default function AdminDashboard() {
  const { token } = useAuth()
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getDashboardData(token)
      .then(res => { if (res.success) setData(res.data) })
      .finally(() => setLoading(false))
  }, [token])

  if (loading) return <PageSpinner message="Loading dashboard…" />
  if (!data)   return <p className="text-slate-500">Failed to load dashboard data.</p>

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard icon={Users}       label="Employees"         value={data.totalEmployees}   color="indigo" delay={0}    />
        <StatCard icon={Users}       label="Managers"          value={data.totalManagers}    color="purple" delay={0.05} />
        <StatCard icon={FileText}    label="Submissions"       value={data.totalSubmissions} color="sky"    delay={0.1}  />
        <StatCard icon={Clock}       label="Pending Reviews"   value={data.pendingReviews}   color="amber"  delay={0.15} />
        <StatCard icon={CheckSquare} label="Completed Reviews" value={data.completedReviews} color="green"  delay={0.2}  />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Bar chart — rating distribution */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-semibold text-slate-800">Rating Distribution</h3>
            <div className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className={`font-bold text-sm ${ratingColor(data.averageRating)}`}>
                {data.averageRating?.toFixed(1)} avg
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={data.ratingDistribution} barSize={36}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="rating" tick={{ fontSize: 12, fill: '#94a3b8' }}
                tickFormatter={v => ['','★','★★','★★★','★★★★','★★★★★'][v] || v} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} allowDecimals={false} />
              <Tooltip
                formatter={(v) => [v, 'Reviews']}
                labelFormatter={v => `${v} Star${v > 1 ? 's' : ''}`}
                contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,.12)' }}
              />
              <Bar dataKey="count" fill="#6366f1" radius={[6,6,0,0]}>
                {data.ratingDistribution.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart — review status */}
        <div className="card">
          <h3 className="text-base font-semibold text-slate-800 mb-5">Review Status</h3>
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Pending',   value: data.pendingReviews   },
                  { name: 'Completed', value: data.completedReviews },
                ]}
                cx="50%" cy="50%"
                innerRadius={55} outerRadius={80}
                dataKey="value"
                paddingAngle={4}
              >
                <Cell fill="#f59e0b" />
                <Cell fill="#10b981" />
              </Pie>
              <Legend iconType="circle" iconSize={8} />
              <Tooltip contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,.12)' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent submissions */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-slate-800">Recent Submissions</h3>
          <TrendingUp className="w-4 h-4 text-slate-400" />
        </div>
        {data.recentSubmissions?.length === 0 ? (
          <p className="text-slate-400 text-sm py-4 text-center">No submissions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left">
                  {['Employee','Form','Manager','Submitted','Status'].map(h => (
                    <th key={h} className="pb-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {data.recentSubmissions.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 font-medium text-slate-700">{s.employeeName}</td>
                    <td className="py-3 text-slate-600">{s.formTitle}</td>
                    <td className="py-3 text-slate-500">{s.managerEmail || '—'}</td>
                    <td className="py-3 text-slate-400 text-xs">{timeAgo(s.submittedAt)}</td>
                    <td className="py-3">
                      <span className={s.status === 'reviewed' ? 'badge-green' : 'badge-yellow'}>
                        {s.status}
                      </span>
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
