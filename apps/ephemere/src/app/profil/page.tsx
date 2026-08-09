'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { PageHeader } from '@/components/shell/PageHeader'
import { Avatar } from '@/components/media/MediaTile'
import { Icon, type IconName } from '@/components/ui/Icon'
import { Button, ButtonLink } from '@/components/ui/Button'
import { DISCREET_IDENTITY, useStore } from '@/lib/store'
import { NotificationPreview } from '@/components/ui/NotificationPreview'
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
            ring={creator ? 'hot' : null}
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

        <Notifications />
        <Discreet />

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
      <div className="mt-6 rounded-tile bg-ink-2 p-5 text-center">
        <p className="title text-[1.5rem]">Pas encore abonné</p>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
          Les drops restent floutés tant que l’abonnement n’est pas actif.
        </p>
        <div className="mt-5">
          <ButtonLink href="/rejoindre" full size="lg">
            Choisir mon montant
          </ButtonLink>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-6 rounded-tile bg-ink-2 p-5">
      <p className="label text-sun">Abonnement actif</p>
      <p className="title mt-2 text-[2.25rem] tabular-nums">
        {euros(amountCents)}
        <span className="ml-1 text-[0.9375rem] font-semibold tracking-normal text-muted">/ mois</span>
      </p>
      <p className="mt-2.5 text-[0.875rem] leading-relaxed text-muted">
        Renouvellement automatique. Résiliable à tout moment, sans préavis ni justification.
      </p>
      <div className="mt-4">
        <ButtonLink href="/rejoindre" size="sm" variant="outline">
          Modifier le montant
        </ButtonLink>
      </div>
    </div>
  )
}

function CreatorAccount() {
  const { scheduled } = useStore()

  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-2.5">
        <ButtonLink href="/studio" icon="camera" full>
          Publier
        </ButtonLink>
        <ButtonLink href="/inviter" variant="outline" icon="link" full>
          Inviter
        </ButtonLink>
      </div>

      <Section label="Publication">
        <Row
          icon="clock"
          title="File d’attente"
          value={scheduled.length ? `${scheduled.length} programmé${scheduled.length > 1 ? 's' : ''}` : 'Vide'}
          href="/studio/file"
        />
        <Row icon="chart" title="Revenus" href="/studio/stats" />
        <Row icon="bolt" title="Durée de vie par défaut" value="24 h" />
      </Section>

      <Section label="Versements">
        <Row icon="euro" title="Prochain virement" value="Vendredi" />
        <Row icon="shield" title="Processeur" value="CCBill" />
        <Row icon="user" title="Pièce d’identité" value="Vérifiée" />
      </Section>
    </>
  )
}

/**
 * Notifications.
 *
 * On demande vraiment la permission au navigateur — c'est la seule facon de
 * verifier le parcours. Refusee ou indisponible (iframe, navigateur ancien),
 * l'ecran le dit au lieu de faire semblant.
 */
function Notifications() {
  const { notifications, setNotification, persona } = useStore()
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default')

  useEffect(() => {
    setPermission(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission)
  }, [])

  const ask = async () => {
    if (typeof Notification === 'undefined') return setPermission('unsupported')
    try {
      setPermission(await Notification.requestPermission())
    } catch {
      setPermission('denied')
    }
  }

  const ROWS: { key: keyof typeof notifications; title: string; creatorOnly?: boolean }[] = [
    { key: 'drops', title: 'Nouveau drop' },
    { key: 'messages', title: 'Message privé' },
    { key: 'requests', title: 'Demande d’accès', creatorOnly: true },
    { key: 'streak', title: 'Série en danger' },
  ]

  return (
    <section className="mt-7">
      <p className="label text-bone/70">Notifications</p>

      {permission !== 'granted' && (
        <div className="mt-3 rounded-2xl bg-ink-2 p-4">
          <p className="text-[0.875rem] leading-relaxed text-muted">
            {permission === 'denied'
              ? 'Les notifications sont bloquées pour ce site. Elles se réactivent dans les réglages du navigateur.'
              : permission === 'unsupported'
                ? 'Ce navigateur ne gère pas les notifications.'
                : 'Sans notification, un drop peut disparaître avant que vous ne l’ayez vu.'}
          </p>
          {permission === 'default' && (
            <div className="mt-3">
              <Button size="sm" icon="bell" onClick={ask}>
                Activer les notifications
              </Button>
            </div>
          )}
        </div>
      )}

      <div className="mt-3">
        <NotificationPreview
          title="LUNE a posté un drop"
          body="Il part dans 24 h."
        />
      </div>

      <div className="mt-3 divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-ink-2">
        {ROWS.filter((row) => !row.creatorOnly || persona === 'creator').map((row) => (
          <Row
            key={row.key}
            icon="bell"
            title={row.title}
            toggle={{
              on: notifications[row.key],
              onToggle: () => setNotification(row.key, !notifications[row.key]),
            }}
          />
        ))}
      </div>
    </section>
  )
}

/** Mode discret : ce que voit quelqu'un qui regarde l'ecran par-dessus l'epaule. */
function Discreet() {
  const { discreet, setDiscreet } = useStore()

  return (
    <section className="mt-7">
      <p className="label text-bone/70">Discrétion</p>
      <div className="mt-3 overflow-hidden rounded-2xl bg-ink-2">
        <Row
          icon="eye"
          title="Mode discret"
          toggle={{ on: discreet, onToggle: () => setDiscreet(!discreet) }}
        />
        <p className="border-t border-white/[0.06] px-4 py-3.5 text-[0.8125rem] leading-relaxed text-muted">
          {discreet ? (
            <>
              L’app s’appelle <span className="font-bold text-bone">{DISCREET_IDENTITY.name}</span> et
              porte l’icône {DISCREET_IDENTITY.icon} sur l’écran d’accueil. Les notifications
              n’affichent plus ni l’expéditeur ni le contenu.
            </>
          ) : (
            'Remplace le nom et l’icône par quelque chose de neutre, et masque le contenu des notifications.'
          )}
        </p>
      </div>
    </section>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="mt-7">
      <p className="label text-bone/70">{label}</p>
      <div className="mt-3 divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-ink-2">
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
  href,
  toggle,
}: {
  icon: IconName
  title: string
  value?: string
  chevron?: boolean
  href?: string
  toggle?: { on: boolean; onToggle: () => void }
}) {
  const arrow = chevron || href
  const content = (
    <>
      <span className="shrink-0 text-faint">
        <Icon name={icon} size={17} />
      </span>
      <span className="min-w-0 flex-1 truncate text-[0.9375rem] font-medium">{title}</span>
      {value && <span className="label shrink-0 text-muted">{value}</span>}
      {arrow && (
        <span className="shrink-0 rotate-180 text-faint">
          <Icon name="chevron" size={16} />
        </span>
      )}
      {toggle && (
        <span
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
            toggle.on ? 'hot-bg' : 'bg-white/15'
          }`}
        >
          <span
            className="absolute top-0.5 size-6 rounded-full bg-bone transition-[left] duration-200"
            style={{ left: toggle.on ? '1.375rem' : '0.125rem' }}
          />
        </span>
      )}
    </>
  )

  const ROW = 'flex w-full items-center gap-3.5 px-4 py-4 text-left active:bg-white/[0.04]'

  if (toggle) {
    return (
      <button onClick={toggle.onToggle} role="switch" aria-checked={toggle.on} className={ROW}>
        {content}
      </button>
    )
  }

  if (href) {
    return (
      <Link href={href} className={ROW}>
        {content}
      </Link>
    )
  }

  if (chevron) return <button className={ROW}>{content}</button>

  return <div className="flex items-center gap-3.5 px-4 py-4">{content}</div>
}
