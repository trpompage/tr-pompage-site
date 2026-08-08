'use client'

import Link from 'next/link'
import { PageHeader } from '@/components/shell/PageHeader'
import { Avatar } from '@/components/media/MediaTile'
import { Icon } from '@/components/ui/Icon'
import { useStore } from '@/lib/store'
import { ago, euros } from '@/lib/format'

export default function MessagesPage() {
  const { threads, now, persona } = useStore()

  return (
    <>
      <PageHeader
        title="Messages"
        subtitle="Les médias envoyés ici ne s’ouvrent qu’une fois"
        back={false}
      />

      <ul className="divide-y divide-white/[0.05]">
        {threads.map((thread) => {
          const last = thread.messages[thread.messages.length - 1]
          const unread = thread.messages.filter((m) => m.from === 'them' && !m.read).length

          return (
            <li key={thread.id}>
              <Link
                href={`/messages/${thread.id}`}
                className="flex items-center gap-3 px-4 py-3.5 transition-colors active:bg-white/[0.04]"
              >
                <Avatar seed={thread.seed} size={50} ring={thread.online ? 'live' : null} />

                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-[0.9375rem] font-semibold leading-tight">
                    <span className="truncate">{thread.displayName}</span>
                    {persona === 'creator' && thread.tippedCents > 0 && (
                      <span className="label shrink-0 rounded-full bg-gold/15 px-1.5 py-0.5 text-gold">
                        {euros(thread.tippedCents, { decimals: false })}
                      </span>
                    )}
                  </p>
                  <p
                    className={`mt-1 truncate text-[0.8125rem] ${unread ? 'text-bone' : 'text-muted'}`}
                  >
                    {last?.media ? (
                      <span className="flex items-center gap-1.5">
                        <Icon name={last.media.kind === 'video' ? 'film' : 'camera'} size={13} />
                        {last.media.opened ? 'Média ouvert' : 'Média — 1 lecture'}
                      </span>
                    ) : (
                      last?.body
                    )}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className="label text-faint">{last ? ago(now - last.sentAt) : ''}</span>
                  {unread > 0 && <span className="ember-bg size-2 rounded-full" />}
                </div>
              </Link>
            </li>
          )
        })}
      </ul>

      <p className="px-6 py-8 text-center text-[0.75rem] leading-relaxed text-faint">
        Les conversations ne sont pas archivées côté serveur au-delà de 30 jours.
      </p>
    </>
  )
}
