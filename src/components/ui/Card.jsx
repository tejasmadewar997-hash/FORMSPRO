import clsx from 'clsx'

export default function Card({ children, className = '', ...props }) {
  return (
    <div className={clsx('card', className)} {...props}>
      {children}
    </div>
  )
}

export function CardHeader({ children, className = '' }) {
  return <div className={clsx('flex items-center justify-between mb-5', className)}>{children}</div>
}

export function CardTitle({ children, className = '' }) {
  return <h3 className={clsx('text-base font-semibold text-slate-800', className)}>{children}</h3>
}
