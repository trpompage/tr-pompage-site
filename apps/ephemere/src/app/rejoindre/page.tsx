'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PageHeader } from '@/components/shell/PageHeader'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Icon, type IconName } from '@/components/ui/Icon'
import { useStore } from '@/lib/store'
import { AMOUNTS, MAX_CENTS, MIN_CENTS, PAY_METHODS } from '@/lib/mock'
import { clamp, euros } from '@/lib/format'

const ICONS: Record<string, IconName> = { apple: 'apple', card: 'card', ticket: 'ticket', coin: 'coin' }

/**
 * Passage en caisse.
 *
 * Deux gestes : un montant, un moyen de paiement. Tout est visible sur un seul
 * ecran, sans etape intermediaire — chaque ecran supplementaire coute des
 * abonnes, et le prix libre n'a d'interet que s'il se choisit vite.
 */
export default function JoinPage() {
  const store = useStore()
  const router = useRouter()

  const [cents, setCents] = useState(store.amountCents)
  const [custom, setCustom] = useState(!AMOUNTS.includes(store.amountCents))
  const [method, setMethod] = useState(store.payMethod)
  const [done, setDone] = useState(false)

  const already = store.persona === 'subscriber'
  const chosen = PAY_METHODS.find((m) => m.id === method) ?? PAY_METHODS[0]

  if (done) return <Done cents={cents} instant={chosen.instant} />

  return (
    <>
      <PageHeader title={already ? 'Changer de montant' : 'Choisir mon montant'} />

      <div className="px-5 pb-12 pt-6">
        <h2 className="title text-[1.875rem]">Vous payez ce que vous voulez.</h2>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
          Le même accès pour tout le monde, quel que soit le montant. Sans engagement.
        </p>

        {/* 1 — Montant */}
        <div className="mt-7 grid grid-cols-2 gap-3">
          {AMOUNTS.map((value) => {
            const active = !custom && cents === value
            return (
              <button
                key={value}
                onClick={() => {
                  setCustom(false)
                  setCents(value)
                }}
                aria-pressed={active}
                className={`h-20 rounded-2xl text-left transition-transform active:scale-[0.98] ${
                  active ? 'hot-bg text-white' : 'bg-ink-2'
                }`}
              >
                <span className="title block px-4 pt-3 text-[1.75rem]">
                  {euros(value, { decimals: false })}
                </span>
                <span className={`label block px-4 pb-3 ${active ? 'text-white/80' : 'text-faint'}`}>
                  par mois
                </span>
              </button>
            )
          })}
        </div>

        <button
          onClick={() => setCustom(true)}
          aria-pressed={custom}
          className={`mt-3 flex h-14 w-full items-center gap-3 rounded-2xl px-4 transition-colors ${
            custom ? 'bg-ink-3' : 'bg-ink-2'
          }`}
        >
          <span className="label shrink-0 text-faint">Autre montant</span>
          {custom ? (
            <span className="ml-auto flex items-center gap-1">
              <input
                type="number"
                inputMode="numeric"
                autoFocus
                value={Math.round(cents / 100)}
                min={Math.round(MIN_CENTS / 100)}
                max={Math.round(MAX_CENTS / 100)}
                onChange={(e) =>
                  setCents(clamp(Number(e.target.value || 0) * 100, MIN_CENTS, MAX_CENTS))
                }
                aria-label="Montant libre en euros"
                className="title w-24 bg-transparent text-right text-[1.75rem] outline-none"
              />
              <span className="title text-[1.75rem]">€</span>
            </span>
          ) : (
            <span className="ml-auto text-faint">
              <Icon name="arrow" size={18} />
            </span>
          )}
        </button>

        {/* 2 — Moyen de paiement */}
        <p className="mt-8 text-[0.9375rem] font-bold">Comment souhaitez-vous payer&nbsp;?</p>
        <div className="mt-3 grid gap-2">
          {PAY_METHODS.map((pay) => {
            const active = method === pay.id
            return (
              <button
                key={pay.id}
                onClick={() => setMethod(pay.id)}
                aria-pressed={active}
                className={`flex items-center gap-3.5 rounded-2xl p-4 text-left transition-colors ${
                  active ? 'bg-ink-3 ring-2 ring-hot' : 'bg-ink-2'
                }`}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10">
                  <Icon name={ICONS[pay.icon]} size={20} filled={pay.icon === 'apple'} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9375rem] font-bold">{pay.label}</span>
                  <span className="block text-[0.8125rem] text-muted">{pay.note}</span>
                </span>
                {active && (
                  <span className="hot-bg grid size-6 shrink-0 place-items-center rounded-full text-white">
                    <Icon name="check" size={14} />
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <div className="mt-7">
          <Button
            size="lg"
            full
            onClick={() => {
              store.setPayMethod(method)
              store.subscribe(cents)
              setDone(true)
            }}
          >
            Payer {euros(cents)} / mois
          </Button>
          {already && (
            <Button
              variant="ghost"
              size="sm"
              full
              className="mt-2"
              onClick={() => {
                store.unsubscribe()
                router.push('/')
              }}
            >
              Arrêter mon abonnement
            </Button>
          )}
        </div>

        <p className="mt-5 text-center text-[0.8125rem] leading-relaxed text-faint">
          Résiliable en un geste. Maquette&nbsp;: aucun paiement n’est réellement effectué.
        </p>
      </div>
    </>
  )
}

function Done({ cents, instant }: { cents: number; instant: boolean }) {
  const { creator } = useStore()

  return (
    <div className="grid h-full place-items-center px-8 text-center">
      <div className="anim-pop">
        <div className="hot-bg mx-auto grid size-20 place-items-center rounded-full text-white">
          <Icon name="check" size={34} />
        </div>
        <p className="title mt-7 text-[2rem]">C’est bon.</p>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
          {instant ? (
            <>
              Tous les drops de {creator.displayName} sont déverrouillés, pour{' '}
              <span className="font-bold text-bone">{euros(cents)} par mois</span>.
            </>
          ) : (
            <>
              Paiement en cours de confirmation. L’accès s’ouvre dès la première validation,
              en général sous dix minutes.
            </>
          )}
        </p>
        <div className="mt-8">
          <ButtonLink href="/" size="lg">
            Voir les drops
          </ButtonLink>
        </div>
      </div>
    </div>
  )
}
