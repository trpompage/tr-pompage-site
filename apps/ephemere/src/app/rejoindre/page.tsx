'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PageHeader } from '@/components/shell/PageHeader'
import { AmountPicker } from '@/components/join/AmountPicker'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Avatar } from '@/components/media/MediaTile'
import { useStore } from '@/lib/store'
import { SUGGESTED_TIERS } from '@/lib/mock'
import { compact, euros } from '@/lib/format'

export default function JoinPage() {
  const store = useStore()
  const router = useRouter()
  const [cents, setCents] = useState(store.amountCents)
  const [done, setDone] = useState(false)

  const unlockedTiers = SUGGESTED_TIERS.filter((t) => cents >= t.cents)
  const nextTier = SUGGESTED_TIERS.find((t) => cents < t.cents)
  const already = store.persona === 'subscriber'

  if (done) return <JoinDone cents={cents} />

  return (
    <>
      <PageHeader title={already ? 'Modifier mon montant' : 'Rejoindre'} />

      <div className="px-5 pb-12 pt-6">
        <div className="flex items-center gap-3">
          <Avatar seed={store.creator.seed} size={44} ring="ember" />
          <div>
            <p className="text-[0.9375rem] font-semibold leading-tight">{store.creator.displayName}</p>
            <p className="label mt-0.5 text-faint">{compact(store.creator.subscribers)} abonnés</p>
          </div>
        </div>

        <h2 className="mt-6 font-display text-[2rem] leading-[1.05]">
          Vous fixez le prix.
        </h2>
        <p className="mt-2.5 text-[0.875rem] leading-relaxed text-muted">
          Pas de palier imposé. Choisissez ce que vous voulez donner chaque mois — l’accès aux drops
          est le même dès le premier euro.
        </p>

        <div className="mt-8">
          <AmountPicker cents={cents} onChange={setCents} />
        </div>

        {/* Ce qui est inclus */}
        <div className="hairline mt-8 rounded-3xl bg-white/[0.025] p-5">
          <p className="label text-bone/70">Inclus dès le premier euro</p>
          <ul className="mt-3 grid gap-2.5">
            {[
              'Tous les drops du jour, pendant leurs 24 h',
              'Messages privés avec réponse',
              'Aucune publicité, aucune revente de données',
              'Résiliation en un geste, sans justification',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[0.8125rem] leading-relaxed">
                <span className="mt-0.5 shrink-0 text-live">
                  <Icon name="check" size={14} />
                </span>
                {item}
              </li>
            ))}
          </ul>

          {unlockedTiers.length > 0 && (
            <>
              <div className="my-4 h-px bg-white/[0.07]" />
              <p className="label text-gold">Débloqué à votre montant</p>
              <ul className="mt-3 grid gap-2.5">
                {unlockedTiers.map((tier) => (
                  <li key={tier.cents} className="flex items-start gap-2.5 text-[0.8125rem] leading-relaxed">
                    <span className="mt-0.5 shrink-0 text-gold">
                      <Icon name="spark" size={14} />
                    </span>
                    <span>
                      <span className="font-semibold">{tier.label}</span>
                      <span className="text-muted"> — {tier.note}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {nextTier && (
            <p className="label mt-4 text-faint">
              +{euros(nextTier.cents - cents)} pour «&nbsp;{nextTier.label}&nbsp;»
            </p>
          )}
        </div>

        {/* Realites du paiement adulte — a garder visible pour le client */}
        <div className="mt-6 grid gap-2.5">
          <Note icon="shield">
            Prélèvement mensuel via un processeur spécialisé (CCBill / Segpay).
            <span className="text-faint"> Stripe et PayPal interdisent contractuellement ce type de contenu.</span>
          </Note>
          <Note icon="eye">
            Libellé discret sur le relevé bancaire, sans mention du service.
          </Note>
        </div>

        <div className="mt-7 grid gap-2.5">
          <Button
            size="lg"
            full
            iconRight="arrow"
            onClick={() => {
              store.subscribe(cents)
              setDone(true)
            }}
          >
            {already ? `Passer à ${euros(cents)}/mois` : `Rejoindre pour ${euros(cents)}/mois`}
          </Button>

          {already && (
            <Button
              variant="ghost"
              size="sm"
              full
              onClick={() => {
                store.unsubscribe()
                router.push('/')
              }}
            >
              Résilier mon abonnement
            </Button>
          )}
        </div>

        <p className="mt-6 text-center text-[0.6875rem] leading-relaxed text-faint">
          Maquette — aucun paiement n’est réellement effectué.
        </p>
      </div>
    </>
  )
}

function Note({ icon, children }: { icon: 'shield' | 'eye'; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-2xl bg-white/[0.03] px-4 py-3">
      <span className="mt-0.5 shrink-0 text-muted">
        <Icon name={icon} size={15} />
      </span>
      <p className="text-[0.75rem] leading-relaxed text-muted">{children}</p>
    </div>
  )
}

function JoinDone({ cents }: { cents: number }) {
  const { creator } = useStore()

  return (
    <div className="relative grid h-full place-items-center px-8 text-center">
      <div
        aria-hidden
        className="anim-breathe pointer-events-none absolute left-1/2 top-1/3 size-[440px] -translate-x-1/2 -translate-y-1/2"
        style={{ background: 'radial-gradient(closest-side, rgba(255,61,110,.45), transparent 70%)' }}
      />
      <div className="anim-pop relative">
        <div className="ember-bg ember-glow mx-auto grid size-16 place-items-center rounded-full text-white">
          <Icon name="check" size={28} />
        </div>
        <p className="mt-7 font-display text-[2rem] leading-tight">C’est fait.</p>
        <p className="mt-3 text-[0.875rem] leading-relaxed text-muted">
          Vous soutenez {creator.displayName} à hauteur de{' '}
          <span className="text-bone">{euros(cents)} par mois</span>. Tous les drops du jour sont
          déverrouillés.
        </p>
        <div className="mt-8">
          <ButtonLink href="/" size="lg" iconRight="arrow">
            Voir les drops
          </ButtonLink>
        </div>
      </div>
    </div>
  )
}
