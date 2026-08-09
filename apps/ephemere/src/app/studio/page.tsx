'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { PageHeader } from '@/components/shell/PageHeader'
import { MediaTile } from '@/components/media/MediaTile'
import { Icon } from '@/components/ui/Icon'
import { Button } from '@/components/ui/Button'
import { useStore } from '@/lib/store'
import { compact, euros } from '@/lib/format'
import type { Access } from '@/lib/types'

type CamState = 'idle' | 'on' | 'denied' | 'unsupported'

const ACCESS_OPTIONS: { id: Access; label: string; hint: string }[] = [
  { id: 'public', label: 'Libre', hint: 'Visible par tous, sert d’aperçu' },
  { id: 'subscribers', label: 'Abonnés', hint: 'Inclus dans l’abonnement' },
  { id: 'ppv', label: 'À l’unité', hint: 'Déblocage payant, hors abonnement' },
]

const LIFESPANS = [6, 12, 24, 48]
const PPV_PRICES = [300, 500, 900, 1500]

/** Minutes avant la prochaine occurrence de `hour`:00. */
function minutesUntil(now: number, hour: number): number {
  const target = new Date(now)
  target.setHours(hour, 0, 0, 0)
  if (target.getTime() <= now) target.setDate(target.getDate() + 1)
  return Math.round((target.getTime() - now) / 60000)
}

export default function StudioPage() {
  const store = useStore()
  const router = useRouter()

  const [step, setStep] = useState<'capture' | 'compose'>('capture')
  const [shot, setShot] = useState<string | null>(null)
  const [camState, setCamState] = useState<CamState>('idle')
  const [caption, setCaption] = useState('')
  const [access, setAccess] = useState<Access>('subscribers')
  const [priceCents, setPriceCents] = useState(900)
  const [lifespan, setLifespan] = useState(24)
  const [delay, setDelay] = useState(0)

  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const stopCam = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
  }, [])

  useEffect(() => stopCam, [stopCam])

  const startCam = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return setCamState('unsupported')
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1080 }, height: { ideal: 1350 } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setCamState('on')
    } catch {
      setCamState('denied')
    }
  }

  /** Fige l'image courante en data-URL, recadree en 4/5 facon "cover". */
  const capture = () => {
    const video = videoRef.current
    if (camState !== 'on' || !video || !video.videoWidth) {
      // Sans camera on retombe sur le generateur : le parcours reste demontrable.
      setShot(null)
      setStep('compose')
      return
    }
    const W = 864
    const H = 1080
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')
    if (!ctx) return setStep('compose')

    const scale = Math.max(W / video.videoWidth, H / video.videoHeight)
    const dw = video.videoWidth * scale
    const dh = video.videoHeight * scale
    ctx.translate(W, 0)
    ctx.scale(-1, 1) // miroir, comme un selfie
    ctx.drawImage(video, (W - dw) / 2, (H - dh) / 2, dw, dh)

    setShot(canvas.toDataURL('image/jpeg', 0.82))
    setStep('compose')
  }

  const publish = () => {
    stopCam()
    store.publish({
      kind: 'photo',
      caption: caption.trim() || 'Sans légende',
      access,
      priceCents: access === 'ppv' ? priceCents : undefined,
      lifespanHours: lifespan,
      previewSrc: shot ?? undefined,
      delayMinutes: delay,
    })
    // Un drop programmé n'a rien à montrer dans le feed : on va le voir en file.
    router.push(delay > 0 ? '/studio/file' : '/')
  }

  if (store.persona !== 'creator') return <CreatorOnly />

  if (step === 'capture') {
    return (
      <div className="relative flex h-full min-h-0 flex-col bg-ink-2">
        <PageHeader title="Nouveau drop" subtitle="Il vivra 24 h par défaut" />

        <div className="relative min-h-0 flex-1 overflow-hidden">
          <video
            ref={videoRef}
            playsInline
            muted
            aria-hidden
            className="absolute inset-0 h-full w-full -scale-x-100 object-cover"
            style={{ opacity: camState === 'on' ? 1 : 0 }}
          />

          {camState !== 'on' && (
            <>
              <MediaTile seed="studio-viseur" className="absolute inset-0 h-full w-full" />
              <div className="absolute inset-0 grid place-items-center px-8 text-center">
                <div>
                  <div className="mx-auto grid size-14 place-items-center rounded-full border border-white/20 bg-ink/50 backdrop-blur-md">
                    <Icon name="camera" size={22} />
                  </div>
                  {camState === 'idle' && (
                    <>
                      <p className="mt-5 text-[0.875rem] leading-relaxed text-bone/80">
                        Activez la caméra pour un aperçu réel, ou publiez directement avec un visuel
                        de démonstration.
                      </p>
                      <div className="mt-5">
                        <Button size="sm" variant="outline" onClick={startCam}>
                          Activer la caméra
                        </Button>
                      </div>
                    </>
                  )}
                  {camState === 'denied' && (
                    <p className="mt-5 text-[0.8125rem] leading-relaxed text-bone/70">
                      Caméra refusée. Le drop utilisera un visuel de démonstration.
                    </p>
                  )}
                  {camState === 'unsupported' && (
                    <p className="mt-5 text-[0.8125rem] leading-relaxed text-bone/70">
                      Caméra indisponible sur cet appareil. Le drop utilisera un visuel de
                      démonstration.
                    </p>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Cadre de composition 4/5 */}
          <div aria-hidden className="pointer-events-none absolute inset-5 rounded-3xl border border-white/15" />
        </div>

        <div className="shrink-0 px-6 pt-5 pb-[calc(1.75rem+env(safe-area-inset-bottom,0px))]">
          <div className="flex items-center justify-center gap-8">
            <span className="label w-16 text-right text-faint">Photo</span>
            <button
              onClick={capture}
              aria-label="Capturer"
              className="grid size-[74px] place-items-center rounded-full border-[3px] border-white/80 transition-transform duration-150 active:scale-90"
            >
              <span className="hot-bg size-[58px] rounded-full" />
            </button>
            <span className="label w-16 text-faint">Vidéo</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <PageHeader
        title="Réglages du drop"
        subtitle={`Expire dans ${lifespan} h`}
        action={
          <Button size="sm" onClick={publish}>
            Publier
          </Button>
        }
      />

      <div className="px-4 pb-12 pt-4">
        <div className="flex gap-3.5">
          <MediaTile
            seed={shot ? 'studio-shot' : 'studio-demo-preview'}
            src={shot ?? undefined}
            className="aspect-[4/5] w-28 shrink-0 rounded-2xl"
          />
          <div className="flex-1">
            <label htmlFor="caption" className="label text-faint">
              Légende
            </label>
            <textarea
              id="caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={4}
              maxLength={140}
              placeholder="Ce que vous voulez dire en une phrase…"
              className="hairline mt-2 w-full resize-none rounded-2xl bg-white/[0.04] p-3 text-[0.875rem] leading-snug outline-none placeholder:text-bone/30 focus:bg-white/[0.06]"
            />
            <p className="label mt-1 text-right text-faint">{caption.length}/140</p>
          </div>
        </div>

        <Field label="Qui peut le voir">
          <div className="grid gap-2">
            {ACCESS_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setAccess(opt.id)}
                aria-pressed={access === opt.id}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left transition-colors ${
                  access === opt.id ? 'hairline bg-white/[0.07]' : 'hover:bg-white/[0.04]'
                }`}
              >
                <span
                  className={`grid size-5 shrink-0 place-items-center rounded-full border ${
                    access === opt.id ? 'hot-bg border-transparent text-white' : 'border-white/25'
                  }`}
                >
                  {access === opt.id && <Icon name="check" size={12} />}
                </span>
                <span className="min-w-0">
                  <span className="block text-[0.875rem] font-semibold">{opt.label}</span>
                  <span className="block text-[0.75rem] text-faint">{opt.hint}</span>
                </span>
              </button>
            ))}
          </div>
        </Field>

        {access === 'ppv' && (
          <Field label="Prix de déblocage">
            <div className="flex gap-2">
              {PPV_PRICES.map((cents) => (
                <button
                  key={cents}
                  onClick={() => setPriceCents(cents)}
                  aria-pressed={priceCents === cents}
                  className={`label flex-1 rounded-xl py-2.5 transition-colors ${
                    priceCents === cents ? 'bg-sun text-ink' : 'hairline text-muted hover:bg-white/[0.06]'
                  }`}
                >
                  {euros(cents, { decimals: false })}
                </button>
              ))}
            </div>
          </Field>
        )}

        <Field label="Durée de vie">
          <div className="flex gap-2">
            {LIFESPANS.map((hours) => (
              <button
                key={hours}
                onClick={() => setLifespan(hours)}
                aria-pressed={lifespan === hours}
                className={`label flex-1 rounded-xl py-3 transition-colors ${
                  lifespan === hours ? 'hot-bg text-white' : 'bg-ink-2 text-muted'
                }`}
              >
                {hours} h
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-[0.8125rem] leading-relaxed text-faint">
            Passé ce délai, le fichier est supprimé du stockage. Aucune sauvegarde.
          </p>
        </Field>

        <Field label="Quand">
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Maintenant', minutes: 0 },
              { label: 'Dans 2 h', minutes: 120 },
              { label: 'Ce soir, 21 h', minutes: minutesUntil(store.now, 21) },
              { label: 'Demain, 9 h', minutes: minutesUntil(store.now, 9) },
            ].map((slot) => (
              <button
                key={slot.label}
                onClick={() => setDelay(slot.minutes)}
                aria-pressed={delay === slot.minutes}
                className={`rounded-xl py-3 text-[0.875rem] font-bold transition-colors ${
                  delay === slot.minutes ? 'hot-bg text-white' : 'bg-ink-2 text-muted'
                }`}
              >
                {slot.label}
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-[0.8125rem] leading-relaxed text-faint">
            {delay === 0
              ? `${compact(store.creator.subscribers)} abonnés seront prévenus tout de suite.`
              : 'Le drop n’existe pour personne avant son heure — et son compte à rebours ne démarre qu’à ce moment-là.'}
          </p>
        </Field>

        <div className="mt-8 grid gap-2.5">
          <Button size="lg" full icon={delay === 0 ? 'bolt' : 'clock'} onClick={publish}>
            {delay === 0 ? 'Publier maintenant' : 'Programmer'}
          </Button>
          <Button variant="ghost" full onClick={() => setStep('capture')}>
            Reprendre la photo
          </Button>
        </div>
      </div>
    </>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="mt-7">
      <p className="label text-bone/70">{label}</p>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function CreatorOnly() {
  const { setPersona } = useStore()
  return (
    <div className="grid h-full place-items-center px-8 text-center">
      <div>
        <div className="mx-auto grid size-14 place-items-center rounded-full border border-white/10 text-faint">
          <Icon name="camera" size={22} />
        </div>
        <p className="mt-6 title text-[1.75rem] leading-tight">Espace créateur</p>
        <p className="mt-3 text-[0.875rem] leading-relaxed text-muted">
          Cette zone est réservée au compte qui publie.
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
