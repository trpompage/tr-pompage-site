'use client'

import Link from 'next/link'
import { PageHeader } from '@/components/shell/PageHeader'
import { Avatar } from '@/components/media/MediaTile'
import { useStore, type LiveMessage } from '@/lib/store'
import { ago, euros } from '@/lib/format'

/**
 * Etat d'un fil, resume par un carre de couleur.
 * C'est le repere que le public connait par coeur : plein = il y a quelque chose
 * a ouvrir, vide = c'est deja consomme. La couleur dit s'il s'agit d'un media
 * ou d'un simple message.
 */
function status(last: LiveMessage | undefined, unread: number) {
  if (last?.media && !last.media.opened) {
    return { color: 'var(--color-hot)', filled: true, text: 'Média — 1 lecture' }
  }
  if (last?.media) return { color: 'var(--color-hot)', filled: false, text: 'Média ouvert' }
  if (unread > 0) return { color: 'var(--color-sky)', filled: true, text: last?.body ?? 'Nouveau message' }
  return { color: 'var(--color-sky)', filled: false, text: last?.body ?? '' }
}

export default function MessagesPage() {
  const { threads, now, persona } = useStore()

  return (
    <>
      <PageHeader title="Messages" subtitle="Les médias ne s’ouvrent qu’une fois" back={false} />

      <ul>
        {threads.map((thread) => {
          const last = thread.messages[thread.messages.length - 1]
          const unread = thread.messages.filter((m) => m.from === 'them' && !m.read).length
          const state = status(last, unread)

          return (
            <li key={thread.id}>
              <Link
                href={`/messages/${thread.id}`}
                className="flex items-center gap-3.5 px-4 py-3.5 transition-colors active:bg-white/[0.05]"
              >
                <Avatar seed={thread.seed} size={54} ring={thread.online ? 'live' : null} />

                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-[1.0625rem] font-bold leading-tight">
                    <span className="truncate">{thread.displayName}</span>
                    {persona === 'creator' && thread.tippedCents > 0 && (
                      <span className="label shrink-0 rounded-full bg-sun/20 px-2 py-0.5 text-sun">
                        {euros(thread.tippedCents, { decimals: false })}
                      </span>
                    )}
                  </p>
                  <p className="mt-1 flex items-center gap-2">
                    <span
                      aria-hidden
                      className="size-3 shrink-0 rounded-[3px]"
                      style={{
                        background: state.filled ? state.color : 'transparent',
                        border: state.filled ? 'none' : `2px solid ${state.color}`,
                      }}
                    />
                    <span
                      className={`truncate text-[0.875rem] ${state.filled ? 'font-semibold text-bone' : 'text-muted'}`}
                    >
                      {state.text}
                    </span>
                  </p>
                </div>

                <span className="label shrink-0 text-faint">{last ? ago(now - last.sentAt) : ''}</span>
              </Link>
            </li>
          )
        })}
      </ul>

      <p className="px-8 py-8 text-center text-[0.8125rem] leading-relaxed text-faint">
        Les conversations ne sont pas conservées au-delà de 30 jours.
      </p>
    </>
  )
}
