'use client'

import { HOUR, MINUTE, clock, short } from '@/lib/format'
import { useStore } from '@/lib/store'

/**
 * Temps restant avant effacement.
 *
 * Lecture courte par defaut ("23 h", "45 min") : tant qu'il reste des heures,
 * la seconde pres n'apporte rien. Le chronometre complet n'apparait que dans la
 * derniere minute, la ou il cree vraiment de l'urgence.
 */
export function Countdown({ to, className = '' }: { to: number; className?: string }) {
  const { now } = useStore()
  const remaining = to - now
  const urgent = remaining < HOUR

  return (
    <span
      className={`label tabular-nums ${urgent ? 'text-hot' : 'text-bone/60'} ${className}`}
      title="Temps restant avant effacement définitif"
    >
      {remaining < MINUTE ? clock(remaining) : short(remaining)}
    </span>
  )
}

/**
 * Anneau de progression autour d'une vignette — le repere de story que le public
 * connait deja. Plein a la publication, vide a l'instant de la purge.
 */
export function DecayRing({
  freshness,
  size = 68,
  stroke = 2.5,
  dim = false,
  children,
}: {
  freshness: number
  size?: number
  stroke?: number
  /** Drop deja vu : anneau grise, comme une story consultee. */
  dim?: boolean
  children?: React.ReactNode
}) {
  const r = (size - stroke) / 2
  const circumference = 2 * Math.PI * r
  const urgent = freshness < 1 / 24

  return (
    <span className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg
        className="absolute inset-0 -rotate-90"
        width={size}
        height={size}
        aria-hidden="true"
        focusable="false"
      >
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={dim ? 'rgba(255,255,255,.28)' : urgent ? 'var(--color-hot)' : 'var(--color-hot)'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - freshness)}
          className="transition-[stroke-dashoffset] duration-1000 ease-linear"
        />
      </svg>
      {children}
    </span>
  )
}
