'use client'

import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { Icon } from '../ui/Icon'

/** Entete de page secondaire : retour, titre, action optionnelle a droite. */
export function PageHeader({
  title,
  subtitle,
  action,
  back = true,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
  back?: boolean
}) {
  const router = useRouter()

  return (
    <header className="glass sticky top-0 z-20 flex items-center gap-3 border-b border-white/[0.06] px-3 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top,0px))]">
      {back && (
        <button
          onClick={() => router.back()}
          aria-label="Retour"
          className="grid size-9 shrink-0 place-items-center rounded-full text-bone/80 transition-colors hover:bg-white/10"
        >
          <Icon name="chevron" size={19} />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-[0.9375rem] font-semibold leading-tight">{title}</h1>
        {subtitle && <p className="label mt-0.5 truncate text-faint">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}
