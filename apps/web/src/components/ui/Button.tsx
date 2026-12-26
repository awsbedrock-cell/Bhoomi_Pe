import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { buttonClass, type Size, type Variant } from './buttonClass'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; children: ReactNode }

export function Button({ variant = 'primary', size = 'md', className = '', type = 'button', children, ...rest }: Props) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </button>
  )
}

export function ButtonLink({ to, variant = 'primary', size = 'md', className = '', children, onClick }: { to: string; variant?: Variant; size?: Size; className?: string; children: ReactNode; onClick?: () => void }) {
  return (
    <Link to={to} className={buttonClass(variant, size, className)} onClick={onClick}>
      {children}
    </Link>
  )
}
