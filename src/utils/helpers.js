import { format, formatDistanceToNow, parseISO } from 'date-fns'

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  try { return format(parseISO(dateStr), 'MMM d, yyyy') } catch { return dateStr }
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—'
  try { return format(parseISO(dateStr), 'MMM d, yyyy · h:mm a') } catch { return dateStr }
}

export function timeAgo(dateStr) {
  if (!dateStr) return '—'
  try { return formatDistanceToNow(parseISO(dateStr), { addSuffix: true }) } catch { return dateStr }
}

export function getRoleBadgeClass(role) {
  return { admin: 'badge-purple', manager: 'badge-blue', employee: 'badge-green' }[role] || 'badge-blue'
}

export function getStatusBadgeClass(status) {
  return { pending: 'badge-yellow', reviewed: 'badge-green', active: 'badge-green', inactive: 'badge-red' }[status] || 'badge-blue'
}

export function capitalize(str) {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export function ratingColor(rating) {
  if (rating >= 4.5) return 'text-emerald-600'
  if (rating >= 3.5) return 'text-brand-600'
  if (rating >= 2.5) return 'text-amber-600'
  return 'text-red-600'
}

export function ratingLabel(rating) {
  const r = Math.round(rating)
  return ['', 'Poor', 'Below Average', 'Average', 'Good', 'Excellent'][r] || '—'
}

export function initials(name = '') {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

export function avatarBg(name = '') {
  const colors = [
    'bg-brand-500', 'bg-purple-500', 'bg-pink-500',
    'bg-teal-500',  'bg-orange-500', 'bg-sky-500',
  ]
  const idx = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length
  return colors[idx]
}
