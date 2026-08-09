'use client'

import { DISCREET_IDENTITY, useStore } from '@/lib/store'

/**
 * Aperçu d'une notification telle qu'elle apparaitra sur l'ecran verrouille.
 *
 * C'est la seule facon honnete de montrer ce que le mode discret change : en
 * mode discret l'expediteur devient neutre et le contenu disparait, il ne reste
 * qu'une ligne qui ne trahit rien pour qui regarde par-dessus l'epaule.
 */
export function NotificationPreview({ title, body }: { title: string; body: string }) {
  const { discreet } = useStore()

  return (
    <div className="rounded-2xl bg-white/[0.07] p-3.5 backdrop-blur">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-white/15 text-[1.125rem]">
          {discreet ? DISCREET_IDENTITY.icon : '🌒'}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-baseline justify-between gap-2">
            <span className="truncate text-[0.8125rem] font-bold">
              {discreet ? DISCREET_IDENTITY.name : 'ÉPHÉMÈRE'}
            </span>
            <span className="label shrink-0 text-faint">maintenant</span>
          </p>
          <p className="mt-0.5 truncate text-[0.8125rem] text-muted">
            {discreet ? 'Vous avez une nouvelle notification' : title}
          </p>
          {!discreet && <p className="truncate text-[0.8125rem] text-muted">{body}</p>}
        </div>
      </div>
    </div>
  )
}
