'use client'

import { createRoot } from 'react-dom/client'
import { StrictMode } from 'react'
import { NotFoundBoundary, RouterProvider, usePathname } from './router'

import { StoreProvider } from '@/lib/store'
import { PhoneShell } from '@/components/shell/PhoneShell'
import { Gate } from '@/components/shell/Gate'
import { Conversation } from '@/components/messages/Conversation'

import FeedPage from '@/app/page'
import RequestPage from '@/app/demander/page'
import RequestsInbox from '@/app/demandes/page'
import JoinPage from '@/app/rejoindre/page'
import MessagesPage from '@/app/messages/page'
import ProfilePage from '@/app/profil/page'
import InvitePage from '@/app/inviter/page'
import StudioPage from '@/app/studio/page'
import QueuePage from '@/app/studio/file/page'
import StatsPage from '@/app/studio/stats/page'
import NotFound from '@/app/not-found'

/**
 * Entree du build autonome : une seule page HTML, aucun serveur.
 * Les ecrans sont exactement ceux de l'app Next — seul le routage change.
 */

const ROUTES: Record<string, React.ComponentType> = {
  '/': FeedPage,
  '/demander': RequestPage,
  '/demandes': RequestsInbox,
  '/rejoindre': JoinPage,
  '/messages': MessagesPage,
  '/profil': ProfilePage,
  '/inviter': InvitePage,
  '/studio': StudioPage,
  '/studio/file': QueuePage,
  '/studio/stats': StatsPage,
}

function Screen() {
  const path = usePathname()
  const Exact = ROUTES[path]
  const thread = Exact ? null : path.match(/^\/messages\/([^/]+)$/)

  // Chaque route est montee sous sa propre cle : changer d'ecran remonte l'arbre
  // au lieu de reconcilier deux pages aux hooks differents.
  return (
    <NotFoundBoundary key={path} routeKey={path} fallback={<NotFound />}>
      {Exact ? <Exact /> : thread ? <Conversation threadId={thread[1]} /> : <NotFound />}
    </NotFoundBoundary>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider>
      <StoreProvider>
        <PhoneShell>
          <Gate>
            <Screen />
          </Gate>
        </PhoneShell>
      </StoreProvider>
    </RouterProvider>
  </StrictMode>,
)
