'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useStore } from '@/lib/store'
import { Icon, type IconName } from '../ui/Icon'

interface Tab {
  href: string
  label: string
  icon: IconName
  /** Onglet central saillant (capture). */
  raised?: boolean
}

const VIEWER_TABS: Tab[] = [
  { href: '/', label: 'Drops', icon: 'flame' },
  { href: '/messages', label: 'Messages', icon: 'message' },
  { href: '/profil', label: 'Profil', icon: 'user' },
]

const CREATOR_TABS: Tab[] = [
  { href: '/', label: 'Drops', icon: 'flame' },
  { href: '/messages', label: 'Messages', icon: 'message' },
  { href: '/studio', label: 'Publier', icon: 'camera', raised: true },
  { href: '/studio/stats', label: 'Studio', icon: 'chart' },
  { href: '/profil', label: 'Profil', icon: 'user' },
]

export function BottomNav() {
  const pathname = usePathname()
  const { persona, threads } = useStore()
  const tabs = persona === 'creator' ? CREATOR_TABS : VIEWER_TABS

  const unread = threads.reduce(
    (n, t) => n + t.messages.filter((m) => m.from === 'them' && !m.read).length,
    0,
  )

  // Le viewer immersif prend tout l'ecran : la nav s'efface.
  const hidden = pathname.startsWith('/messages/')
  if (hidden) return null

  return (
    <nav
      className="glass relative z-30 shrink-0 border-t border-white/[0.07] safe-b"
      aria-label="Navigation principale"
    >
      <ul className="flex items-stretch justify-around px-2 pt-2 pb-1.5">
        {tabs.map((tab) => {
          const active = tab.href === '/' ? pathname === '/' : pathname.startsWith(tab.href)
          const badge = tab.href === '/messages' && unread > 0 ? unread : 0

          if (tab.raised) {
            return (
              <li key={tab.href} className="flex items-center">
                <Link
                  href={tab.href}
                  aria-label={tab.label}
                  aria-current={active ? 'page' : undefined}
                  className="ember-bg ember-glow -mt-5 grid size-13 place-items-center rounded-2xl text-white transition-transform duration-200 active:scale-95"
                  style={{ width: '3.25rem', height: '3.25rem' }}
                >
                  <Icon name={tab.icon} size={22} />
                </Link>
              </li>
            )
          }

          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className={`group flex flex-col items-center gap-1 rounded-xl py-1.5 transition-colors duration-200 ${
                  active ? 'text-bone' : 'text-faint hover:text-muted'
                }`}
              >
                <span className="relative">
                  <Icon name={tab.icon} size={21} filled={active && tab.icon === 'flame'} />
                  {badge > 0 && (
                    <span className="ember-bg absolute -right-2 -top-1.5 grid min-w-4 place-items-center rounded-full px-1 text-[0.5625rem] font-bold leading-4 text-white">
                      {badge}
                    </span>
                  )}
                </span>
                <span className="label text-[0.5625rem]">{tab.label}</span>
                <span
                  className={`h-0.5 w-5 rounded-full transition-all duration-300 ${
                    active ? 'ember-bg opacity-100' : 'opacity-0'
                  }`}
                />
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
