import clsx from 'clsx'

export default function Badge({ children, variant = 'blue', className = '' }) {
  const cls = {
    blue:   'badge-blue',
    green:  'badge-green',
    yellow: 'badge-yellow',
    red:    'badge-red',
    purple: 'badge-purple',
  }[variant] || 'badge-blue'

  return <span className={clsx(cls, className)}>{children}</span>
}
