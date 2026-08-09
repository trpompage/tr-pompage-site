'use client'

import { useState } from 'react'
import { PageHeader } from '@/components/shell/PageHeader'
import { QrCode } from '@/components/invite/QrCode'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { useStore } from '@/lib/store'
import { APP_ORIGIN, CHANNELS, INVITE_HANDLE } from '@/lib/mock'
import { compact } from '@/lib/format'

const BASE_LINK = `${APP_ORIGIN}/${INVITE_HANDLE}`

/**
 * Lien d'invitation et provenance.
 *
 * Chaque canal a son propre suffixe : c'est la seule facon de savoir lequel
 * amene des abonnes et lequel amene juste des curieux. Le taux affiche est
 * celui qui compte — clics convertis en abonnements, pas en demandes.
 */
export default function InvitePage() {
  const store = useStore()
  const [channel, setChannel] = useState(CHANNELS[0].id)
  const [copied, setCopied] = useState(false)

  if (store.persona !== 'creator') return <CreatorOnly />

  const active = CHANNELS.find((c) => c.id === channel) ?? CHANNELS[0]
  const link = `${BASE_LINK}?de=${active.tag}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
    } catch {
      // Presse-papiers refusé (iframe, permission) : le lien reste sélectionnable.
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  const share = async () => {
    if (!navigator.share) return copy()
    try {
      await navigator.share({ title: 'ÉPHÉMÈRE', url: link })
    } catch {
      // Partage annulé : rien à faire.
    }
  }

  return (
    <>
      <PageHeader title="Inviter" subtitle="Collez ce lien dans votre story" back={false} />

      <div className="px-4 pb-12 pt-5">
        <div className="grid place-items-center rounded-tile bg-ink-2 p-6">
          <QrCode value={link} size={196} />
          <p className="mt-4 break-all text-center text-[0.875rem] font-semibold">{link}</p>
          <p className="label mt-1.5 text-faint">{active.label}</p>

          <div className="mt-5 grid w-full grid-cols-2 gap-2.5">
            <Button variant="outline" icon="link" onClick={copy}>
              {copied ? 'Copié' : 'Copier'}
            </Button>
            <Button icon="send" onClick={share}>
              Partager
            </Button>
          </div>
        </div>

        <p className="mt-7 text-[0.9375rem] font-bold">Un lien par canal</p>
        <p className="mt-1.5 text-[0.875rem] leading-relaxed text-muted">
          Choisissez le canal avant de copier : le suffixe change, et vous saurez d’où viennent
          vos abonnés.
        </p>

        <div className="mt-4 grid gap-2">
          {CHANNELS.map((c) => {
            const rate = c.clicks ? Math.round((c.subscribers / c.clicks) * 100) : 0
            const on = c.id === channel
            return (
              <button
                key={c.id}
                onClick={() => setChannel(c.id)}
                aria-pressed={on}
                className={`rounded-2xl p-4 text-left transition-colors ${
                  on ? 'bg-ink-3 ring-2 ring-hot' : 'bg-ink-2'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="flex-1 text-[0.9375rem] font-bold">{c.label}</span>
                  <span className={`label ${rate >= 20 ? 'text-mint' : 'text-faint'}`}>
                    {rate} % d’abonnés
                  </span>
                </div>

                {/* Entonnoir. Les barres sont imbriquees, pas juxtaposees : un abonne
                    est deja compte dans les demandes, les additionner serait faux. */}
                <div className="relative mt-3 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                  <span
                    className="absolute inset-y-0 left-0 bg-sky/70"
                    style={{ width: `${(c.requests / c.clicks) * 100}%` }}
                  />
                  <span
                    className="absolute inset-y-0 left-0 bg-hot"
                    style={{ width: `${(c.subscribers / c.clicks) * 100}%` }}
                  />
                </div>

                <p className="label mt-2 flex gap-3 text-faint">
                  <span>{compact(c.clicks)} clics</span>
                  <span className="text-sky">{compact(c.requests)} demandes</span>
                  <span className="text-hot">{compact(c.subscribers)} abonnés</span>
                </p>
              </button>
            )
          })}
        </div>

        <p className="mt-7 flex items-start gap-2.5 rounded-2xl bg-ink-2 px-4 py-3.5 text-[0.8125rem] leading-relaxed text-muted">
          <span className="mt-0.5 shrink-0 text-faint">
            <Icon name="shield" size={15} />
          </span>
          Le QR ne contient que le lien — aucune donnée personnelle. Il peut être imprimé,
          photographié ou collé en story sans risque.
        </p>
      </div>
    </>
  )
}

function CreatorOnly() {
  const { setPersona } = useStore()
  return (
    <div className="grid h-full place-items-center px-8 text-center">
      <div>
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-ink-2 text-faint">
          <Icon name="link" size={26} />
        </div>
        <p className="title mt-6 text-[1.75rem]">Lien d’invitation</p>
        <p className="mt-3 text-[0.9375rem] text-muted">Réservé au compte qui publie.</p>
        <div className="mt-7">
          <Button variant="outline" size="lg" onClick={() => setPersona('creator')}>
            Passer en mode créateur
          </Button>
        </div>
      </div>
    </div>
  )
}
