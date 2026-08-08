'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { CREATOR, DROPS, MIN_CENTS, THREADS } from './mock'
import { HOUR, MINUTE, clamp } from './format'
import type { Drop, MediaKind, Message, Persona, Thread } from './types'

/**
 * Etat client du prototype.
 *
 * Tout est en memoire + localStorage. L'horloge de session est recalee a chaque
 * chargement : les drops repartent avec leur age nominal, sinon un onglet laisse
 * ouvert une nuit afficherait un feed vide (ce qui est le comportement voulu en
 * production, mais inutilisable pour une demo).
 */

export interface LiveDrop extends Drop {
  publishedAt: number
  expiresAt: number
  /** Millisecondes avant purge. */
  remaining: number
  /** 1 = tout juste publie, 0 = a l'instant de la purge. */
  freshness: number
}

export interface LiveMessage extends Message {
  sentAt: number
}

export interface LiveThread extends Omit<Thread, 'messages'> {
  messages: LiveMessage[]
}

interface Persisted {
  gatePassed: boolean
  persona: Persona
  amountCents: number
  unlocked: string[]
  seen: string[]
  reacted: string[]
}

const STORAGE_KEY = 'ephemere.v1'

const DEFAULTS: Persisted = {
  gatePassed: false,
  persona: 'visitor',
  amountCents: 1200,
  unlocked: [],
  seen: [],
  reacted: [],
}

interface StoreValue extends Persisted {
  ready: boolean
  now: number
  creator: typeof CREATOR
  drops: LiveDrop[]
  threads: LiveThread[]
  /** Vrai des que l'horloge de demo a ete avancee manuellement. */
  timeShifted: boolean

  passGate: () => void
  setPersona: (p: Persona) => void
  subscribe: (cents: number) => void
  unsubscribe: () => void
  setAmount: (cents: number) => void
  unlock: (dropId: string) => void
  markSeen: (dropId: string) => void
  toggleReaction: (dropId: string) => void
  publish: (input: {
    kind: MediaKind
    caption: string
    access: Drop['access']
    priceCents?: number
    lifespanHours: number
    previewSrc?: string
  }) => string
  sendMessage: (threadId: string, body: string) => void
  openThreadMedia: (threadId: string, messageId: string) => void
  fastForward: (ms: number) => void
  reset: () => void

  canView: (drop: Drop) => boolean
}

const StoreContext = createContext<StoreValue | null>(null)

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore doit être utilisé dans <StoreProvider>')
  return ctx
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [state, setState] = useState<Persisted>(DEFAULTS)
  const [extraDrops, setExtraDrops] = useState<Drop[]>([])
  const [threadState, setThreadState] = useState<Thread[]>(THREADS)
  const [offset, setOffset] = useState(0)
  const [now, setNow] = useState(0)
  const anchor = useRef(0)

  // Montage : on pose l'horloge et on relit la session precedente.
  useEffect(() => {
    anchor.current = Date.now()
    setNow(anchor.current)
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) setState({ ...DEFAULTS, ...(JSON.parse(raw) as Partial<Persisted>) })
    } catch {
      // localStorage indisponible (navigation privee, quota) : on reste sur les defauts.
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ecriture best-effort : l'app reste utilisable sans persistance.
    }
  }, [ready, state])

  // Battement de seconde : alimente tous les comptes a rebours.
  useEffect(() => {
    if (!ready) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [ready])

  const clockNow = now + offset

  const drops = useMemo<LiveDrop[]>(() => {
    if (!ready) return []
    const base = anchor.current
    return [...extraDrops, ...DROPS]
      .map((d) => {
        const publishedAt = base - d.ageMinutes * MINUTE
        const expiresAt = publishedAt + d.lifespanHours * HOUR
        const remaining = expiresAt - clockNow
        return {
          ...d,
          publishedAt,
          expiresAt,
          remaining,
          freshness: clamp(remaining / (d.lifespanHours * HOUR), 0, 1),
        }
      })
      .filter((d) => d.remaining > 0)
      .sort((a, b) => b.publishedAt - a.publishedAt)
  }, [ready, extraDrops, clockNow])

  const threads = useMemo<LiveThread[]>(() => {
    // `ready` est indispensable ici : anchor est une ref, elle ne declenche pas
    // de recalcul. Sans lui le memo garde l'ancre a 0 et les dates partent en 1970.
    const base = ready ? anchor.current : 0
    return threadState.map((t) => ({
      ...t,
      messages: t.messages.map((m) => ({ ...m, sentAt: base - m.ageMinutes * MINUTE })),
    }))
  }, [ready, threadState])

  const canView = useCallback(
    (drop: Drop) => {
      if (state.persona === 'creator') return true
      if (drop.access === 'public') return true
      if (drop.access === 'subscribers') return state.persona === 'subscriber'
      return state.unlocked.includes(drop.id)
    },
    [state.persona, state.unlocked],
  )

  const patch = useCallback((next: Partial<Persisted>) => setState((s) => ({ ...s, ...next })), [])

  const value = useMemo<StoreValue>(
    () => ({
      ...state,
      ready,
      now: clockNow,
      creator: CREATOR,
      drops,
      threads,
      timeShifted: offset > 0,
      canView,

      passGate: () => patch({ gatePassed: true }),
      setPersona: (persona) => patch({ persona }),
      subscribe: (cents) => patch({ persona: 'subscriber', amountCents: Math.max(MIN_CENTS, cents) }),
      unsubscribe: () => patch({ persona: 'visitor' }),
      setAmount: (cents) => patch({ amountCents: Math.max(MIN_CENTS, cents) }),
      unlock: (dropId) =>
        setState((s) => (s.unlocked.includes(dropId) ? s : { ...s, unlocked: [...s.unlocked, dropId] })),
      markSeen: (dropId) => setState((s) => (s.seen.includes(dropId) ? s : { ...s, seen: [...s.seen, dropId] })),
      toggleReaction: (dropId) =>
        setState((s) => ({
          ...s,
          reacted: s.reacted.includes(dropId) ? s.reacted.filter((id) => id !== dropId) : [...s.reacted, dropId],
        })),

      publish: (input) => {
        const id = `d_new_${Math.random().toString(36).slice(2, 8)}`
        setExtraDrops((list) => [
          {
            id,
            kind: input.kind,
            durationSec: input.kind === 'video' ? 30 : undefined,
            caption: input.caption,
            seed: `${id}-${input.caption.slice(0, 12)}`,
            previewSrc: input.previewSrc,
            access: input.access,
            priceCents: input.priceCents,
            ageMinutes: 0,
            lifespanHours: input.lifespanHours,
            views: 0,
            reactions: 0,
          },
          ...list,
        ])
        return id
      },

      sendMessage: (threadId, body) =>
        setThreadState((list) =>
          list.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  messages: [
                    ...t.messages,
                    { id: `m_${Math.random().toString(36).slice(2, 8)}`, from: 'me', body, ageMinutes: 0, read: false },
                  ],
                }
              : t,
          ),
        ),

      openThreadMedia: (threadId, messageId) =>
        setThreadState((list) =>
          list.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === messageId && m.media ? { ...m, media: { ...m.media, opened: true } } : m,
                  ),
                }
              : t,
          ),
        ),

      fastForward: (ms) => setOffset((o) => o + ms),

      reset: () => {
        setState(DEFAULTS)
        setExtraDrops([])
        setThreadState(THREADS)
        setOffset(0)
        anchor.current = Date.now()
        setNow(anchor.current)
      },
    }),
    [state, ready, clockNow, drops, threads, offset, canView, patch],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

/** Le drop le plus recent encore en ligne, ou null si tout a expire. */
export function useHeadlineDrop(): LiveDrop | null {
  const { drops } = useStore()
  return drops[0] ?? null
}
