'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { MediaTile, Avatar } from '../media/MediaTile'
import { Icon } from '../ui/Icon'
import { Button } from '../ui/Button'
import { Countdown } from '../ui/Countdown'
import { useStore, type LiveDrop } from '@/lib/store'
import { ago, clamp, compact, euros } from '@/lib/format'

const PHOTO_MS = 5000
const VIDEO_MS = 12000
const TIP_PRESETS = [200, 500, 1000, 2000]

/** Duree d'affichage d'un drop dans le viewer. */
function slideDuration(drop: LiveDrop) {
  return drop.kind === 'video' ? VIDEO_MS : PHOTO_MS
}

export function StoryViewer({
  drops,
  startIndex,
  onClose,
}: {
  drops: LiveDrop[]
  startIndex: number
  onClose: () => void
}) {
  const store = useStore()
  const [index, setIndex] = useState(startIndex)
  const [progress, setProgress] = useState(0)
  const [held, setHeld] = useState(false)
  const [dragY, setDragY] = useState(0)
  const [tipOpen, setTipOpen] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)
  const [reply, setReply] = useState('')

  const drop = drops[index]
  const visible = drop ? store.canView(drop) : false
  // Un drop verrouille ne defile pas : il attend une decision.
  const paused = held || !visible || tipOpen

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => {
        const next = i + delta
        if (next < 0) return 0
        if (next >= drops.length) {
          onClose()
          return i
        }
        return next
      })
      setProgress(0)
    },
    [drops.length, onClose],
  )

  useEffect(() => {
    if (drop) store.markSeen(drop.id)
    // markSeen est stable via useMemo du store ; on ne resuit que le drop courant.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drop?.id])

  // Defilement automatique.
  useEffect(() => {
    if (paused || !drop) return
    const step = 50
    const total = slideDuration(drop)
    const id = window.setInterval(() => {
      setProgress((p) => {
        const next = p + step / total
        if (next >= 1) {
          go(1)
          return 0
        }
        return next
      })
    }, step)
    return () => window.clearInterval(id)
  }, [paused, drop, go])

  // Confirmation ephemere (envoi, pourboire).
  useEffect(() => {
    if (!flash) return
    const id = window.setTimeout(() => setFlash(null), 1800)
    return () => window.clearTimeout(id)
  }, [flash])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, onClose])

  // Glisser vers le bas pour fermer.
  const drag = useRef<{ y: number; t: number } | null>(null)
  const holdTimer = useRef<number | null>(null)

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { y: e.clientY, t: Date.now() }
    holdTimer.current = window.setTimeout(() => setHeld(true), 220)
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    const dy = e.clientY - drag.current.y
    if (dy > 6) {
      if (holdTimer.current) window.clearTimeout(holdTimer.current)
      setHeld(true)
      setDragY(clamp(dy, 0, 400))
    }
  }

  const endDrag = (zone: 'prev' | 'next') => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current)
    const wasHeld = held
    const dy = dragY
    setHeld(false)
    setDragY(0)
    drag.current = null

    if (dy > 110) return onClose()
    // Un appui bref navigue ; un maintien ne fait que mettre en pause.
    if (!wasHeld) go(zone === 'prev' ? -1 : 1)
  }

  if (!drop) return null

  const reacted = store.reacted.includes(drop.id)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Drop : ${drop.caption}`}
      className="absolute inset-0 z-40 overflow-hidden bg-void"
    >
      <div
        className="relative h-full origin-top"
        style={{
          transform: dragY ? `translateY(${dragY}px) scale(${1 - dragY / 2600})` : undefined,
          transition: dragY ? 'none' : 'transform .32s var(--ease-out-quint)',
          borderRadius: dragY ? 28 : 0,
          overflow: 'hidden',
        }}
      >
        <MediaTile
          seed={drop.seed}
          src={drop.previewSrc}
          kind={drop.kind}
          durationSec={drop.durationSec}
          pieces={drop.pieces}
          showBadges={false}
          locked={!visible}
          freshness={drop.freshness}
          className="absolute inset-0 h-full w-full"
        />

        {/* Zones tactiles — sous l'entete et le pied en ordre d'empilement */}
        <div className="absolute inset-0 flex">
          <button
            aria-label="Drop précédent"
            className="w-1/3 cursor-default"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={() => endDrag('prev')}
            onPointerCancel={() => endDrag('prev')}
          />
          <button
            aria-label="Drop suivant"
            className="flex-1 cursor-default"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={() => endDrag('next')}
            onPointerCancel={() => endDrag('next')}
          />
        </div>

        {/* Entete */}
        <div
          className="absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-void/85 to-transparent px-3.5 pb-10 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] transition-opacity duration-200"
          style={{ opacity: held ? 0 : 1 }}
        >
          <div className="flex gap-1" aria-hidden>
            {drops.map((d, i) => (
              <span key={d.id} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/25">
                <span
                  className="block h-full rounded-full bg-bone"
                  style={{
                    width: i < index ? '100%' : i === index ? `${progress * 100}%` : '0%',
                    transition: i === index ? 'width 50ms linear' : 'none',
                  }}
                />
              </span>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-2.5">
            <Avatar seed={store.creator.seed} size={34} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.8125rem] font-semibold leading-tight">
                {store.creator.displayName}
              </p>
              <p className="label mt-0.5 flex items-center gap-2 text-bone/55">
                {ago(store.now - drop.publishedAt)}
                <span className="text-bone/25">·</span>
                <Countdown to={drop.expiresAt} withIcon={false} />
              </p>
            </div>
            <button
              onClick={onClose}
              aria-label="Fermer"
              className="grid size-9 place-items-center rounded-full text-bone/80 transition-colors hover:bg-white/10"
            >
              <Icon name="close" size={19} />
            </button>
          </div>
        </div>

        {/* Pied */}
        <div
          className="absolute inset-x-0 bottom-0 z-10 px-4 pt-16 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] transition-opacity duration-200"
          style={{
            opacity: held ? 0 : 1,
            background: 'linear-gradient(to top, rgba(8,7,10,.92), rgba(8,7,10,.55) 45%, transparent)',
          }}
        >
          {visible ? (
            <>
              <p className="text-[0.9375rem] font-medium leading-snug">{drop.caption}</p>
              <p className="label mt-2 flex items-center gap-3 text-bone/45">
                <span className="flex items-center gap-1">
                  <Icon name="eye" size={11} /> {compact(drop.views)}
                </span>
                <span className="flex items-center gap-1">
                  <Icon name="heart" size={11} /> {compact(drop.reactions + (reacted ? 1 : 0))}
                </span>
              </p>

              {tipOpen && (
                <div className="anim-pop mt-3 rounded-2xl border border-white/10 bg-surface/90 p-3 backdrop-blur-xl">
                  <p className="label text-faint">Pourboire</p>
                  <div className="mt-2 flex gap-1.5">
                    {TIP_PRESETS.map((cents) => (
                      <button
                        key={cents}
                        onClick={() => {
                          setTipOpen(false)
                          setFlash(`Pourboire de ${euros(cents)} envoyé`)
                        }}
                        className="hairline flex-1 rounded-xl py-2 text-[0.8125rem] font-semibold transition-colors hover:bg-white/[0.08]"
                      >
                        {euros(cents)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-3 flex items-center gap-2">
                <div className="hairline flex flex-1 items-center gap-2 rounded-full bg-void/50 pl-4 pr-1.5 backdrop-blur-md">
                  <input
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    onFocus={() => setHeld(false)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && reply.trim()) {
                        store.sendMessage('t_1', reply.trim())
                        setReply('')
                        setFlash('Message envoyé')
                      }
                    }}
                    placeholder="Répondre en privé…"
                    className="h-11 min-w-0 flex-1 bg-transparent text-[0.875rem] outline-none placeholder:text-bone/35"
                  />
                  <button
                    aria-label="Envoyer"
                    disabled={!reply.trim()}
                    onClick={() => {
                      store.sendMessage('t_1', reply.trim())
                      setReply('')
                      setFlash('Message envoyé')
                    }}
                    className="ember-bg grid size-8 place-items-center rounded-full text-white disabled:opacity-30"
                  >
                    <Icon name="send" size={14} />
                  </button>
                </div>

                <button
                  onClick={() => store.toggleReaction(drop.id)}
                  aria-pressed={reacted}
                  aria-label="Réagir"
                  className={`hairline grid size-11 place-items-center rounded-full backdrop-blur-md transition-colors ${
                    reacted ? 'bg-ember/20 text-ember' : 'bg-void/50 text-bone/80'
                  }`}
                >
                  <Icon name="heart" size={18} filled={reacted} />
                </button>

                <button
                  onClick={() => setTipOpen((v) => !v)}
                  aria-label="Envoyer un pourboire"
                  className="hairline grid size-11 place-items-center rounded-full bg-void/50 text-gold backdrop-blur-md"
                >
                  <Icon name="gift" size={18} />
                </button>
              </div>
            </>
          ) : (
            <LockPanel drop={drop} />
          )}
        </div>

        {flash && (
          <div className="anim-pop pointer-events-none absolute inset-x-0 top-1/2 z-20 grid place-items-center">
            <span className="label rounded-full bg-void/85 px-4 py-2.5 text-bone backdrop-blur-md">
              {flash}
            </span>
          </div>
        )}

        {held && !dragY && (
          <span className="label pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 text-bone/40">
            En pause
          </span>
        )}
      </div>
    </div>
  )
}

/** Panneau de deblocage affiche a la place du pied quand le drop est verrouille. */
function LockPanel({ drop }: { drop: LiveDrop }) {
  const store = useStore()
  const ppv = drop.access === 'ppv'

  return (
    <div className="anim-rise rounded-3xl border border-white/10 bg-surface/85 p-5 backdrop-blur-xl">
      <p className="label flex items-center gap-1.5 text-gold">
        <Icon name="lock" size={12} />
        {ppv ? 'Déblocage à l’unité' : 'Réservé aux abonnés'}
      </p>
      <p className="mt-2.5 text-[0.9375rem] font-semibold leading-snug">{drop.caption}</p>
      <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted">
        {ppv
          ? 'Ce drop se débloque seul, sans abonnement. Il disparaît quand même à l’échéance.'
          : 'Tous les drops du jour sont inclus dans l’abonnement, au montant que vous choisissez.'}
      </p>

      <div className="mt-4">
        {ppv ? (
          <Button full size="lg" icon="bolt" onClick={() => store.unlock(drop.id)}>
            Débloquer pour {euros(drop.priceCents ?? 0)}
          </Button>
        ) : (
          <a
            href="/rejoindre"
            className="ember-bg ember-glow flex h-14 w-full items-center justify-center gap-2 rounded-2xl text-[0.9375rem] font-semibold text-white"
          >
            Choisir mon montant
            <Icon name="arrow" size={17} />
          </a>
        )}
      </div>
    </div>
  )
}
