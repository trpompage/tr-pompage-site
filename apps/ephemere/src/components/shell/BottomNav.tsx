'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useStore } from '@/lib/store'
import { Icon, type IconName } from '../ui/Icon'

interface Tab {
  href: string
  label: string
  icon: IconName
  /** Bouton central saillant : la capture, comme sur l'app dont vient le public. */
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
  { href: '/demandes', label: 'Demandes', icon: 'users' },
  { href: '/studio/stats', label: 'Revenus', icon: 'chart' },
]

export function BottomNav() {
  const pathname = usePathname()
  const { persona, threads, requests } = useStore()
  const creator = persona === 'creator'
  const tabs = creator ? CREATOR_TABS : VIEWER_TABS

  const unread = threads.reduce(
    (n, t) => n + t.messages.filter((m) => m.from === 'them' && !m.read).length,
    0,
  )
  const pending = requests.filter((r) => r.status === 'pending').length

  const badgeFor = (href: string) => {
    if (href === '/messages') return unread
    if (href === '/demandes') return pending
    return 0
  }

  // Une conversation et le viseur prennent tout l'ecran : la barre s'efface.
  // Sur le viseur elle recouvrirait le declencheur.
  if (pathname.startsWith('/messages/') || pathname === '/studio') return null

  return (
    <nav className="bar relative z-30 shrink-0 border-t border-white/[0.08] safe-b" aria-label="Navigation">
      <ul className="flex items-stretch justify-around px-1 pb-1 pt-1.5">
        {tabs.map((tab) => {
          const active = tab.href === '/' ? pathname === '/' : pathname.startsWith(tab.href)
          const badge = badgeFor(tab.href)

          if (tab.raised) {
            return (
              <li key={tab.href} className="flex items-center px-1">
                <Link
                  href={tab.href}
                  aria-label={tab.label}
                  aria-current={active ? 'page' : undefined}
                  className="hot-bg -mt-6 grid size-16 place-items-center rounded-full text-white ring-4 ring-ink transition-transform duration-150 active:scale-95"
                >
                  <Icon name={tab.icon} size={26} />
                </Link>
              </li>
            )
          }

          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className={`flex h-14 flex-col items-center justify-center gap-1 rounded-2xl transition-colors ${
                  active ? 'text-bone' : 'text-faint'
                }`}
              >
                <span className="relative">
                  <Icon name={tab.icon} size={25} strokeWidth={active ? 2.2 : 1.6} />
                  {badge > 0 && (
                    <span className="hot-bg absolute -right-2.5 -top-1.5 grid min-w-[18px] place-items-center rounded-full px-1 text-[0.625rem] font-extrabold leading-[18px] text-white">
                      {badge}
                    </span>
                  )}
                </span>
                <span className="text-[0.625rem] font-semibold">{tab.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
