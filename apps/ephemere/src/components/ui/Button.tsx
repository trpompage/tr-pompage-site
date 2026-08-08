'use client'

import Link from 'next/link'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from './Icon'

type Variant = 'primary' | 'outline' | 'ghost' | 'gold'
type Size = 'sm' | 'md' | 'lg'

const VARIANTS: Record<Variant, string> = {
  primary: 'ember-bg text-white ember-glow',
  outline: 'hairline bg-white/[0.03] text-bone hover:bg-white/[0.07]',
  ghost: 'text-muted hover:text-bone hover:bg-white/[0.05]',
  gold: 'bg-gold text-void shadow-[0_12px_34px_-14px_rgba(233,201,141,.7)]',
}

const SIZES: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-[0.8125rem] gap-1.5 rounded-xl',
  md: 'h-11 px-5 text-[0.875rem] gap-2 rounded-2xl',
  lg: 'h-14 px-7 text-[0.9375rem] gap-2.5 rounded-2xl',
}

const BASE =
  'inline-flex items-center justify-center font-semibold tracking-[-0.01em] select-none ' +
  'transition-[transform,background-color,opacity] duration-200 active:scale-[0.975] ' +
  'disabled:opacity-40 disabled:pointer-events-none'

interface Common {
  variant?: Variant
  size?: Size
  icon?: IconName
  iconRight?: IconName
  full?: boolean
  children?: ReactNode
  className?: string
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  full,
  className = '',
  children,
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${full ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 15 : 17} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === 'sm' ? 15 : 17} />}
    </button>
  )
}

export function ButtonLink({
  href,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  full,
  className = '',
  children,
}: Common & { href: string }) {
  return (
    <Link
      href={href}
      className={`${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${full ? 'w-full' : ''} ${className}`}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 15 : 17} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === 'sm' ? 15 : 17} />}
    </Link>
  )
}
