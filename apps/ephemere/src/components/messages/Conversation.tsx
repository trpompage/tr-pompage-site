'use client'

import { useEffect, useRef, useState } from 'react'
import { notFound } from 'next/navigation'
import { PageHeader } from '../shell/PageHeader'
import { Avatar, MediaTile } from '../media/MediaTile'
import { Icon } from '../ui/Icon'
import { useStore, type LiveMessage } from '@/lib/store'
import { ago, clock } from '@/lib/format'

/** Duree d'ouverture d'un media ephemere, en millisecondes. */
const PEEK_MS = 8000

export function Conversation({ threadId }: { threadId: string }) {
  const store = useStore()
  const thread = store.threads.find((t) => t.id === threadId)
  const [draft, setDraft] = useState('')
  const [peek, setPeek] = useState<LiveMessage | null>(null)
  const bottom = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end' })
  }, [thread?.messages.length])

  if (!thread) notFound()

  const send = () => {
    const body = draft.trim()
    if (!body) return
    store.sendMessage(thread.id, body)
    setDraft('')
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageHeader
        title={thread.displayName}
        subtitle={thread.online ? 'En ligne' : `Vu ${ago(store.now - thread.messages[thread.messages.length - 1].sentAt)}`}
        action={<Avatar seed={thread.seed} size={34} ring={thread.online ? 'live' : null} />}
      />

      {/* Rappel de comportement — cote web la detection de capture n'existe pas,
          la mention reste informative (voir README, section Limites). */}
      <p className="label flex items-center justify-center gap-1.5 bg-white/[0.03] py-2 text-faint">
        <Icon name="noshot" size={12} />
        Les médias ne s’ouvrent qu’une fois
      </p>

      <div className="no-bar min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {thread.messages.map((message) => (
          <Bubble
            key={message.id}
            message={message}
            onOpenMedia={() => {
              setPeek(message)
              store.openThreadMedia(thread.id, message.id)
            }}
          />
        ))}
        <div ref={bottom} />
      </div>

      <div className="glass shrink-0 border-t border-white/[0.06] px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom,0px))]">
        <div className="flex items-center gap-2">
          <button
            aria-label="Joindre un média éphémère"
            className="hairline grid size-10 shrink-0 place-items-center rounded-full text-bone/70 transition-colors hover:bg-white/[0.07]"
          >
            <Icon name="camera" size={18} />
          </button>
          <div className="hairline flex flex-1 items-center gap-1 rounded-full bg-white/[0.04] pl-4 pr-1.5">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Écrire un message…"
              className="h-10 min-w-0 flex-1 bg-transparent text-[0.875rem] outline-none placeholder:text-bone/35"
            />
            <button
              onClick={send}
              disabled={!draft.trim()}
              aria-label="Envoyer"
              className="ember-bg grid size-8 place-items-center rounded-full text-white disabled:opacity-30"
            >
              <Icon name="send" size={14} />
            </button>
          </div>
        </div>
      </div>

      {peek && <Peek message={peek} onClose={() => setPeek(null)} />}
    </div>
  )
}

function Bubble({ message, onOpenMedia }: { message: LiveMessage; onOpenMedia: () => void }) {
  const { now } = useStore()
  const mine = message.from === 'me'

  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[78%] ${mine ? 'items-end' : 'items-start'} grid gap-1`}>
        {message.media && (
          <button
            onClick={message.media.opened ? undefined : onOpenMedia}
            disabled={message.media.opened}
            className={`hairline relative w-40 overflow-hidden rounded-2xl ${
              message.media.opened ? 'cursor-default' : 'transition-transform active:scale-[0.97]'
            }`}
          >
            {message.media.opened ? (
              <div className="grid aspect-[4/5] place-items-center bg-white/[0.03] text-center">
                <div>
                  <span className="grid place-items-center text-faint">
                    <Icon name="noshot" size={20} />
                  </span>
                  <p className="label mt-2 text-faint">Ouvert · supprimé</p>
                </div>
              </div>
            ) : (
              <MediaTile
                seed={message.media.seed}
                kind={message.media.kind}
                durationSec={message.media.durationSec}
                locked
                lockBlur={15}
                className="aspect-[4/5] w-full"
              >
                <span className="label absolute inset-x-0 bottom-3 text-center text-bone/80">
                  Appuyer pour ouvrir
                </span>
              </MediaTile>
            )}
          </button>
        )}

        {message.body && (
          <p
            className={`rounded-2xl px-3.5 py-2.5 text-[0.875rem] leading-snug ${
              mine ? 'ember-bg text-white' : 'hairline bg-white/[0.05] text-bone'
            }`}
          >
            {message.body}
          </p>
        )}

        <span className="label px-1 text-faint">
          {ago(now - message.sentAt)}
          {mine && message.read && ' · vu'}
        </span>
      </div>
    </div>
  )
}

/** Lecture unique : le media s'affiche plein ecran puis se detruit. */
function Peek({ message, onClose }: { message: LiveMessage; onClose: () => void }) {
  const [left, setLeft] = useState(PEEK_MS)

  useEffect(() => {
    const started = Date.now()
    const id = window.setInterval(() => {
      const remaining = PEEK_MS - (Date.now() - started)
      if (remaining <= 0) {
        window.clearInterval(id)
        onClose()
      } else {
        setLeft(remaining)
      }
    }, 100)
    return () => window.clearInterval(id)
  }, [onClose])

  if (!message.media) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Média à lecture unique"
      className="absolute inset-0 z-40 bg-void"
    >
      <MediaTile
        seed={message.media.seed}
        kind={message.media.kind}
        durationSec={message.media.durationSec}
        className="absolute inset-0 h-full w-full"
      />

      <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-void/80 to-transparent px-4 pb-10 pt-[calc(1rem+env(safe-area-inset-top,0px))]">
        <div className="flex items-center justify-between">
          <span className="label tabular-nums text-bone">{clock(left)}</span>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="grid size-9 place-items-center rounded-full text-bone/80 transition-colors hover:bg-white/10"
          >
            <Icon name="close" size={19} />
          </button>
        </div>
        <div className="mt-3 h-0.5 overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-bone transition-[width] duration-100 ease-linear"
            style={{ width: `${(left / PEEK_MS) * 100}%` }}
          />
        </div>
      </div>

      {message.body && (
        <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-void/90 to-transparent px-5 pt-16 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] text-[0.9375rem] font-medium">
          {message.body}
        </p>
      )}
    </div>
  )
}
