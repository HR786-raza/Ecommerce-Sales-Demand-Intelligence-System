import React from 'react'
import { LucideIcon, Loader2 } from 'lucide-react'
import { clsx } from 'clsx'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  icon?: LucideIcon
  iconPosition?: 'left' | 'right'
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon: Icon,
  iconPosition = 'left',
  children,
  className,
  disabled,
  ...props
}) => {
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-4 py-2 text-sm rounded-xl gap-2',
    lg: 'px-6 py-2.5 text-base rounded-xl gap-2.5',
  }[size]

  const variantClasses = {
    primary:
      'bg-accent-primary text-white font-medium hover:opacity-90 shadow-sm transition-all duration-200 focus:ring-2 focus:ring-accent-primary/40',
    secondary:
      'bg-surface-2 hover:bg-surface-3 text-tx-primary border border-border-default transition-all duration-200',
    ghost:
      'border border-accent-primary/40 text-accent-primary hover:bg-accent-primary/10 transition-all duration-200',
    danger:
      'bg-accent-danger text-white font-medium hover:opacity-90 transition-all duration-200 focus:ring-2 focus:ring-accent-danger/40',
  }[variant]

  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center select-none font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none active:scale-[0.98]',
        sizeClasses,
        variantClasses,
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : (
        Icon && iconPosition === 'left' && <Icon className="w-4 h-4 flex-shrink-0" />
      )}
      {children}
      {!loading && Icon && iconPosition === 'right' && (
        <Icon className="w-4 h-4 flex-shrink-0" />
      )}
    </button>
  )
}
