'use client'

import Link from 'next/link'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from './Icon'

type Variant = 'primary' | 'outline' | 'ghost' | 'white'
type Size = 'sm' | 'md' | 'lg'

// Boutons pleins, pastilles, sans degrade ni halo : c'est la forme que le
// public reconnait, et elle reste lisible posee sur une photo.
const VARIANTS: Record<Variant, string> = {
  primary: 'hot-bg text-white',
  outline: 'border-2 border-white/20 text-bone active:bg-white/10',
  ghost: 'text-muted active:bg-white/10',
  white: 'bg-bone text-ink',
}

const SIZES: Record<Size, string> = {
  sm: 'h-10 px-4 text-[0.875rem] gap-1.5',
  md: 'h-12 px-6 text-[0.9375rem] gap-2',
  lg: 'h-14 px-7 text-[1.0625rem] gap-2',
}

const BASE =
  'inline-flex items-center justify-center rounded-full font-bold tracking-[-0.01em] select-none ' +
  'transition-transform duration-150 active:scale-[0.97] ' +
  'disabled:opacity-35 disabled:pointer-events-none'

interface Common {
  variant?: Variant
  size?: Size
  icon?: IconName
  iconRight?: IconName
  full?: boolean
  children?: ReactNode
  className?: string
}

const iconSize = (size: Size) => (size === 'sm' ? 16 : size === 'md' ? 18 : 19)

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
      {icon && <Icon name={icon} size={iconSize(size)} />}
      {children}
      {iconRight && <Icon name={iconRight} size={iconSize(size)} />}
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
      {icon && <Icon name={icon} size={iconSize(size)} />}
      {children}
      {iconRight && <Icon name={iconRight} size={iconSize(size)} />}
    </Link>
  )
}
