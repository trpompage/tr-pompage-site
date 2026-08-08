'use client'

import { MAX_CENTS, MIN_CENTS, SUGGESTED_TIERS } from '@/lib/mock'
import { euros } from '@/lib/format'

const TICKS = 44

/**
 * Selecteur de montant a prix libre.
 * Un <input type="range"> natif pilote un ruban de graduations : le drag et le
 * clavier fonctionnent sans code, et le lecteur d'ecran annonce la valeur en euros.
 */
export function AmountPicker({
  cents,
  onChange,
}: {
  cents: number
  onChange: (cents: number) => void
}) {
  const ratio = (cents - MIN_CENTS) / (MAX_CENTS - MIN_CENTS)

  return (
    <div>
      <div className="flex items-end justify-center gap-1.5">
        <span className="font-display text-[4.5rem] leading-[0.85] tabular-nums">
          {Math.floor(cents / 100)}
        </span>
        <span className="mb-2 font-display text-[1.75rem] leading-none text-muted">
          {cents % 100 ? `,${String(cents % 100).padStart(2, '0')} €` : '€'}
        </span>
      </div>
      <p className="label mt-2.5 text-center text-faint">par mois · sans engagement</p>

      {/* Ruban de graduations */}
      <div className="relative mt-7 h-14">
        <div aria-hidden className="absolute inset-0 flex items-center justify-between">
          {Array.from({ length: TICKS }, (_, i) => {
            const pos = i / (TICKS - 1)
            const major = i % 5 === 0
            const reached = pos <= ratio
            return (
              <span
                key={i}
                className="w-px rounded-full transition-colors duration-200"
                style={{
                  height: major ? 30 : 16,
                  background: reached
                    ? 'linear-gradient(180deg,var(--color-ember),var(--color-ember-2))'
                    : 'rgba(255,255,255,.14)',
                  opacity: reached ? 1 : 0.9,
                }}
              />
            )
          })}
        </div>

        <input
          type="range"
          min={MIN_CENTS}
          max={MAX_CENTS}
          step={100}
          value={cents}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Montant mensuel"
          aria-valuetext={`${euros(cents)} par mois`}
          className="range absolute inset-0 h-full w-full"
        />
      </div>

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {SUGGESTED_TIERS.map((tier) => {
          const active = cents === tier.cents
          return (
            <button
              key={tier.cents}
              onClick={() => onChange(tier.cents)}
              aria-pressed={active}
              className={`label rounded-full px-3.5 py-2 transition-colors ${
                active ? 'ember-bg text-white' : 'hairline text-muted hover:bg-white/[0.07]'
              }`}
            >
              {euros(tier.cents)}
            </button>
          )
        })}
      </div>
    </div>
  )
}
