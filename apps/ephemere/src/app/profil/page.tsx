'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PageHeader } from '@/components/shell/PageHeader'
import { Avatar } from '@/components/media/MediaTile'
import { Icon, type IconName } from '@/components/ui/Icon'
import { Button, ButtonLink } from '@/components/ui/Button'
import { useStore } from '@/lib/store'
import { compact, euros } from '@/lib/format'

export default function ProfilePage() {
  const store = useStore()
  const router = useRouter()
  const creator = store.persona === 'creator'

  return (
    <>
      <PageHeader title={creator ? 'Mon compte' : 'Profil'} back={false} />

      <div className="px-4 pb-12 pt-5">
        <div className="flex items-center gap-3.5">
          <Avatar
            seed={creator ? store.creator.seed : 'abonne-anonyme'}
            size={62}
            ring={creator ? 'ember' : null}
          />
          <div className="min-w-0">
            <p className="text-[1.0625rem] font-semibold leading-tight">
              {creator ? store.creator.displayName : 'Anonyme 8842'}
            </p>
            <p className="label mt-1 text-faint">
              {creator ? `${compact(store.creator.subscribers)} abonnés` : 'Compte abonné'}
            </p>
          </div>
        </div>

        {creator ? <CreatorAccount /> : <ViewerAccount />}

        {/* Sécurité et signalement — présent quel que soit le rôle */}
        <Section label="Sécurité">
          <Row icon="shield" title="Vérification d’âge" value="Validée" />
          <Row icon="noshot" title="Signaler un contenu" chevron />
          <Row icon="lock" title="Demander un retrait (droit à l’image)" chevron />
        </Section>

        <Section label="Légal">
          <Row icon="settings" title="Conditions générales" chevron />
          <Row icon="eye" title="Confidentialité et données" chevron />
        </Section>

        <div className="mt-8">
          <Button
            variant="ghost"
            size="sm"
            full
            onClick={() => {
              store.reset()
              router.push('/')
            }}
          >
            Réinitialiser la démonstration
          </Button>
        </div>

        <p className="mt-6 text-center text-[0.6875rem] leading-relaxed text-faint">
          Prototype — aucune donnée réelle, aucun paiement, aucun média stocké.
        </p>
      </div>
    </>
  )
}

function ViewerAccount() {
  const { persona, amountCents } = useStore()

  if (persona !== 'subscriber') {
    return (
      <div className="hairline mt-6 rounded-3xl bg-white/[0.03] p-5 text-center">
        <p className="font-display text-[1.5rem] leading-tight">Pas encore abonné</p>
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted">
          Les drops du jour restent floutés tant que l’abonnement n’est pas actif.
        </p>
        <div className="mt-5">
          <ButtonLink href="/rejoindre" full iconRight="arrow">
            Choisir mon montant
          </ButtonLink>
        </div>
      </div>
    )
  }

  return (
    <div className="relative mt-6 overflow-hidden rounded-3xl p-5">
      <div aria-hidden className="ember-bg absolute inset-0 opacity-[0.14]" />
      <div className="hairline absolute inset-0 rounded-3xl" />
      <div className="relative">
        <p className="label text-gold">Abonnement actif</p>
        <p className="mt-2 font-display text-[2.25rem] leading-none tabular-nums">
          {euros(amountCents)}
          <span className="ml-1 font-sans text-[0.875rem] font-medium text-muted">/ mois</span>
        </p>
        <p className="mt-2.5 text-[0.8125rem] leading-relaxed text-muted">
          Renouvellement automatique. Résiliable à tout moment, sans préavis ni justification.
        </p>
        <div className="mt-4 flex gap-2">
          <ButtonLink href="/rejoindre" size="sm" variant="outline">
            Modifier le montant
          </ButtonLink>
        </div>
      </div>
    </div>
  )
}

function CreatorAccount() {
  const [notifs, setNotifs] = useState(true)

  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-2.5">
        <ButtonLink href="/studio" icon="camera" full>
          Publier
        </ButtonLink>
        <ButtonLink href="/studio/stats" variant="outline" icon="chart" full>
          Statistiques
        </ButtonLink>
      </div>

      <Section label="Versements">
        <Row icon="euro" title="Prochain virement" value="Vendredi" />
        <Row icon="shield" title="Processeur" value="CCBill" />
        <Row icon="user" title="Pièce d’identité" value="Vérifiée" />
      </Section>

      <Section label="Publication">
        <Row
          icon="bolt"
          title="Notifier les abonnés"
          toggle={{ on: notifs, onToggle: () => setNotifs((v) => !v) }}
        />
        <Row icon="clock" title="Durée de vie par défaut" value="24 h" />
      </Section>
    </>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="mt-7">
      <p className="label text-bone/70">{label}</p>
      <div className="hairline mt-3 divide-y divide-white/[0.05] overflow-hidden rounded-2xl bg-white/[0.02]">
        {children}
      </div>
    </section>
  )
}

function Row({
  icon,
  title,
  value,
  chevron,
  toggle,
}: {
  icon: IconName
  title: string
  value?: string
  chevron?: boolean
  toggle?: { on: boolean; onToggle: () => void }
}) {
  const content = (
    <>
      <span className="shrink-0 text-faint">
        <Icon name={icon} size={16} />
      </span>
      <span className="min-w-0 flex-1 truncate text-[0.875rem]">{title}</span>
      {value && <span className="label shrink-0 text-muted">{value}</span>}
      {chevron && (
        <span className="shrink-0 rotate-180 text-faint">
          <Icon name="chevron" size={15} />
        </span>
      )}
      {toggle && (
        <span
          className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${
            toggle.on ? 'ember-bg' : 'bg-white/15'
          }`}
        >
          <span
            className="absolute top-0.5 size-5 rounded-full bg-bone transition-[left] duration-200"
            style={{ left: toggle.on ? '1.125rem' : '0.125rem' }}
          />
        </span>
      )}
    </>
  )

  if (toggle) {
    return (
      <button
        onClick={toggle.onToggle}
        role="switch"
        aria-checked={toggle.on}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.03]"
      >
        {content}
      </button>
    )
  }

  if (chevron) {
    return (
      <button className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.03]">
        {content}
      </button>
    )
  }

  return <div className="flex items-center gap-3 px-4 py-3.5">{content}</div>
}
