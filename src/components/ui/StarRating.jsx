import { Star } from 'lucide-react'
import { useState } from 'react'
import clsx from 'clsx'

export function StarRating({ value = 0, onChange, size = 'md', readOnly = false }) {
  const [hovered, setHovered] = useState(0)

  const sz = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' }[size]

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          onClick={() => !readOnly && onChange && onChange(n)}
          onMouseEnter={() => !readOnly && setHovered(n)}
          onMouseLeave={() => !readOnly && setHovered(0)}
          className={clsx('transition-transform', !readOnly && 'hover:scale-110 cursor-pointer', readOnly && 'cursor-default')}
        >
          <Star
            className={clsx(sz, 'transition-colors', (hovered || value) >= n ? 'fill-amber-400 text-amber-400' : 'text-slate-300')}
          />
        </button>
      ))}
    </div>
  )
}

export function RatingBadge({ value }) {
  const v = parseFloat(value) || 0
  const colorClass =
    v >= 4.5 ? 'bg-emerald-50 text-emerald-700' :
    v >= 3.5 ? 'bg-brand-50 text-brand-700'     :
    v >= 2.5 ? 'bg-amber-50 text-amber-700'      :
               'bg-red-50 text-red-700'

  return (
    <span className={clsx('inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold', colorClass)}>
      <Star className="w-3 h-3 fill-current" />
      {v.toFixed(1)}
    </span>
  )
}
