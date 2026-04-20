import clsx from 'clsx'
import { initials, avatarBg } from '../../utils/helpers'

export default function Avatar({ name = '', size = 'md', className = '' }) {
  const sz = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-12 h-12 text-base',
  }[size]

  return (
    <div className={clsx('rounded-full flex items-center justify-center font-semibold text-white shrink-0', avatarBg(name), sz, className)}>
      {initials(name)}
    </div>
  )
}
