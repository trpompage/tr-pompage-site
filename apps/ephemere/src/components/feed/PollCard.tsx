'use client'

import { useStore } from '@/lib/store'
import { Icon } from '../ui/Icon'
import { compact, short } from '@/lib/format'
import { MINUTE } from '@/lib/format'

/**
 * Sondage aux abonnes.
 * Une question fermee, trois reponses, un seul geste — et le resultat s'affiche
 * immediatement, ce qui donne envie de voter.
 */
export function PollCard() {
  const { poll, vote, castVote, persona } = useStore()
  if (persona === 'visitor') return null

  const total = poll.options.reduce((n, o) => n + o.votes, 0)
  const answered = vote !== null

  return (
    <section className="mt-6 rounded-tile bg-ink-2 p-5">
      <p className="label flex items-center gap-1.5 text-faint">
        <Icon name="users" size={13} />
        {compact(total)} votes · reste {short(poll.endsInMinutes * MINUTE)}
      </p>
      <p className="title mt-2 text-[1.25rem]">{poll.question}</p>

      <ul className="mt-4 grid gap-2">
        {poll.options.map((option) => {
          const share = total ? Math.round((option.votes / total) * 100) : 0
          const mine = vote === option.id

          return (
            <li key={option.id}>
              <button
                onClick={() => castVote(option.id)}
                aria-pressed={mine}
                className="relative w-full overflow-hidden rounded-2xl bg-white/[0.05] px-4 py-3.5 text-left transition-transform active:scale-[0.99]"
              >
                {answered && (
                  <span
                    aria-hidden
                    className={`absolute inset-y-0 left-0 transition-[width] duration-500 ${
                      mine ? 'bg-hot/35' : 'bg-white/[0.07]'
                    }`}
                    style={{ width: `${share}%` }}
                  />
                )}
                <span className="relative flex items-center gap-2">
                  <span className="flex-1 text-[0.9375rem] font-semibold">{option.label}</span>
                  {mine && <Icon name="check" size={16} className="text-hot" />}
                  {answered && <span className="label tabular-nums text-muted">{share} %</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      {!answered && (
        <p className="mt-3 text-[0.8125rem] text-faint">
          Votre voix décide du drop de demain.
        </p>
      )}
    </section>
  )
}
