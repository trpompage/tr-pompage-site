'use client'

import { HOUR, clock } from '@/lib/format'
import { useStore } from '@/lib/store'
import { Icon } from './Icon'

/** Compte a rebours avant purge. Vire a la braise dans la derniere heure. */
export function Countdown({
  to,
  className = '',
  withIcon = true,
}: {
  to: number
  className?: string
  withIcon?: boolean
}) {
  const { now } = useStore()
  const remaining = to - now
  const critical = remaining < HOUR

  return (
    <span
      className={`label inline-flex items-center gap-1 tabular-nums ${critical ? 'text-ember' : 'text-bone/70'} ${className}`}
      title="Temps restant avant effacement définitif"
    >
      {withIcon && <Icon name="clock" size={11} />}
      {clock(remaining)}
    </span>
  )
}

/**
 * Anneau de vie autour d'une vignette : plein a la publication, vide a la purge.
 * Purement decoratif — la valeur chiffree est toujours donnee a cote.
 */
export function DecayRing({
  freshness,
  size = 68,
  stroke = 2.5,
  children,
}: {
  freshness: number
  size?: number
  stroke?: number
  children?: React.ReactNode
}) {
  const r = (size - stroke) / 2
  const circumference = 2 * Math.PI * r
  const critical = freshness < 1 / 24

  return (
    <span className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg
        className="absolute inset-0 -rotate-90"
        width={size}
        height={size}
        aria-hidden="true"
        focusable="false"
      >
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={critical ? 'var(--color-ember)' : 'url(#decay-grad)'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - freshness)}
          className="transition-[stroke-dashoffset] duration-1000 ease-linear"
        />
        <defs>
          <linearGradient id="decay-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--color-ember)" />
            <stop offset="100%" stopColor="var(--color-ember-2)" />
          </linearGradient>
        </defs>
      </svg>
      {children}
    </span>
  )
}
