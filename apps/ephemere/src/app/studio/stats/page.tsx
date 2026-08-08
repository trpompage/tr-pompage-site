'use client'

import { PageHeader } from '@/components/shell/PageHeader'
import { Icon } from '@/components/ui/Icon'
import { Button } from '@/components/ui/Button'
import { Countdown } from '@/components/ui/Countdown'
import { MediaTile } from '@/components/media/MediaTile'
import { useStore } from '@/lib/store'
import { REVENUE } from '@/lib/mock'
import { compact, euros } from '@/lib/format'

/** Part de revenu retenue par un processeur de paiement adulte (ordre de grandeur). */
const PROCESSOR_FEE = 0.135

const SERIES = [
  { key: 'subsCents', label: 'Abonnements', color: 'var(--color-ember)' },
  { key: 'tipsCents', label: 'Pourboires', color: 'var(--color-gold)' },
  { key: 'ppvCents', label: 'À l’unité', color: 'var(--color-plum)' },
] as const

export default function StatsPage() {
  const store = useStore()
  if (store.persona !== 'creator') return <CreatorOnly />

  const totals = REVENUE.reduce(
    (acc, day) => ({
      subs: acc.subs + day.subsCents,
      tips: acc.tips + day.tipsCents,
      ppv: acc.ppv + day.ppvCents,
    }),
    { subs: 0, tips: 0, ppv: 0 },
  )
  const gross = totals.subs + totals.tips + totals.ppv
  const net = Math.round(gross * (1 - PROCESSOR_FEE))
  const dayTotals = REVENUE.map((d) => d.subsCents + d.tipsCents + d.ppvCents)
  const peak = Math.max(...dayTotals)

  const week = dayTotals.slice(-7).reduce((a, b) => a + b, 0)
  const prevWeek = dayTotals.slice(0, 7).reduce((a, b) => a + b, 0)
  const delta = prevWeek ? Math.round(((week - prevWeek) / prevWeek) * 100) : 0

  const views = store.drops.reduce((n, d) => n + d.views, 0)
  const reactions = store.drops.reduce((n, d) => n + d.reactions, 0)

  return (
    <>
      <PageHeader title="Studio" subtitle="14 derniers jours" back={false} />

      <div className="px-4 pb-12 pt-5">
        {/* Revenu */}
        <section>
          <p className="label text-faint">Encaissé (brut)</p>
          <p className="mt-1.5 font-display text-[3rem] leading-none tabular-nums">
            {euros(gross, { decimals: false })}
          </p>
          <p className="mt-2.5 flex flex-wrap items-center gap-2 text-[0.8125rem]">
            <span
              className={`label rounded-full px-2 py-1 ${
                delta >= 0 ? 'bg-live/15 text-live' : 'bg-ember/15 text-ember'
              }`}
            >
              {delta >= 0 ? '+' : ''}
              {delta} % vs 7 j préc.
            </span>
            <span className="text-muted">
              Net estimé <span className="text-bone">{euros(net, { decimals: false })}</span>
            </span>
          </p>
        </section>

        {/* Histogramme empile */}
        <section className="hairline mt-6 rounded-3xl bg-white/[0.025] p-4">
          <div className="flex h-36 items-end gap-[3px]" role="img" aria-label={`Revenus quotidiens sur 14 jours, de ${euros(Math.min(...dayTotals), { decimals: false })} à ${euros(peak, { decimals: false })}`}>
            {REVENUE.map((day, i) => {
              const total = dayTotals[i]
              return (
                <div key={i} className="flex h-full flex-1 flex-col justify-end gap-[2px]">
                  {SERIES.map((serie) => (
                    <span
                      key={serie.key}
                      className="w-full rounded-[2px]"
                      style={{
                        height: `${(day[serie.key] / peak) * 100}%`,
                        background: serie.color,
                        opacity: i >= REVENUE.length - 7 ? 1 : 0.42,
                      }}
                    />
                  ))}
                  <span className="label mt-1.5 text-center text-[0.5rem] text-faint">{day.label}</span>
                  <span className="sr-only">{euros(total, { decimals: false })}</span>
                </div>
              )
            })}
          </div>

          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
            {SERIES.map((serie) => (
              <li key={serie.key} className="label flex items-center gap-1.5 text-muted">
                <span className="size-2 rounded-[2px]" style={{ background: serie.color }} />
                {serie.label}
                <span className="text-faint">
                  {euros(
                    serie.key === 'subsCents' ? totals.subs : serie.key === 'tipsCents' ? totals.tips : totals.ppv,
                    { decimals: false },
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Indicateurs */}
        <section className="mt-5 grid grid-cols-2 gap-2.5">
          <Kpi label="Abonnés" value={compact(store.creator.subscribers)} icon="user" />
          <Kpi
            label="Panier moyen"
            value={euros(Math.round(totals.subs / 14 / store.creator.subscribers * 30))}
            icon="euro"
          />
          <Kpi label="Vues (24 h)" value={compact(views)} icon="eye" />
          <Kpi label="Réactions" value={compact(reactions)} icon="heart" />
        </section>

        <p className="mt-4 flex items-start gap-2 rounded-2xl bg-white/[0.03] px-4 py-3 text-[0.75rem] leading-relaxed text-muted">
          <span className="mt-0.5 shrink-0 text-faint">
            <Icon name="shield" size={14} />
          </span>
          Net estimé après commission du processeur adulte (≈ {Math.round(PROCESSOR_FEE * 100)} %).
          Les processeurs généralistes refusent ce secteur — la commission est structurellement
          plus élevée qu’un e-commerce classique.
        </p>

        {/* Drops en ligne */}
        <section className="mt-8">
          <p className="label text-bone/70">Drops en ligne</p>
          {store.drops.length === 0 ? (
            <p className="mt-3 text-[0.8125rem] text-muted">Tout est purgé. Publiez un nouveau drop.</p>
          ) : (
            <ul className="mt-3 divide-y divide-white/[0.05]">
              {store.drops.map((drop) => (
                <li key={drop.id} className="flex items-center gap-3 py-3">
                  <MediaTile
                    seed={drop.seed}
                    src={drop.previewSrc}
                    freshness={drop.freshness}
                    className="size-12 shrink-0 rounded-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.8125rem] font-medium">{drop.caption}</p>
                    <p className="label mt-1 flex items-center gap-2.5 text-faint">
                      <span className="flex items-center gap-1">
                        <Icon name="eye" size={10} />
                        {compact(drop.views)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Icon name="heart" size={10} />
                        {compact(drop.reactions)}
                      </span>
                    </p>
                  </div>
                  <Countdown to={drop.expiresAt} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}

function Kpi({ label, value, icon }: { label: string; value: string; icon: 'user' | 'euro' | 'eye' | 'heart' }) {
  return (
    <div className="hairline rounded-2xl bg-white/[0.03] p-4">
      <span className="text-faint">
        <Icon name={icon} size={15} />
      </span>
      <p className="mt-2 font-display text-[1.625rem] leading-none tabular-nums">{value}</p>
      <p className="label mt-1.5 text-faint">{label}</p>
    </div>
  )
}

function CreatorOnly() {
  const { setPersona } = useStore()
  return (
    <div className="grid h-full place-items-center px-8 text-center">
      <div>
        <div className="mx-auto grid size-14 place-items-center rounded-full border border-white/10 text-faint">
          <Icon name="chart" size={22} />
        </div>
        <p className="mt-6 font-display text-[1.75rem] leading-tight">Statistiques</p>
        <p className="mt-3 text-[0.875rem] leading-relaxed text-muted">
          Réservé au compte créateur.
        </p>
        <div className="mt-7">
          <Button variant="outline" onClick={() => setPersona('creator')}>
            Passer en mode créateur
          </Button>
        </div>
      </div>
    </div>
  )
}
