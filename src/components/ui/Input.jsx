import { forwardRef } from 'react'
import clsx from 'clsx'

const Input = forwardRef(function Input(
  { label, error, helper, className = '', ...props },
  ref
) {
  return (
    <div className="w-full">
      {label && <label className="label">{label}</label>}
      <input ref={ref} className={clsx('input-base', error && 'border-red-400 focus:border-red-400 focus:ring-red-100', className)} {...props} />
      {error  && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {helper && !error && <p className="mt-1 text-xs text-slate-400">{helper}</p>}
    </div>
  )
})

export default Input
