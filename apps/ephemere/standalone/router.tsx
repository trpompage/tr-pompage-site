'use client'

import {
  Component,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

/**
 * Routeur minimal pour le build autonome (page unique, hors Next).
 *
 * Il remplace `next/link` et `next/navigation` par alias esbuild — les pages ne
 * sont pas modifiees. Adressage par fragment (`#/messages/t_1`) : un rechargement
 * retombe toujours sur le meme fichier, contrairement a l'historique pushState
 * qui exigerait un serveur.
 */

interface RouterValue {
  path: string
  push: (href: string) => void
  replace: (href: string) => void
  back: () => void
  refresh: () => void
  prefetch: () => void
}

const RouterContext = createContext<RouterValue | null>(null)

const normalize = (hash: string) => {
  const path = hash.replace(/^#/, '')
  return path.startsWith('/') ? path : '/'
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(() =>
    typeof window === 'undefined' ? '/' : normalize(window.location.hash),
  )

  useEffect(() => {
    const onHash = () => setPath(normalize(window.location.hash))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const push = useCallback((href: string) => {
    window.location.hash = href
    // Chaque ecran repart en haut, comme une navigation d'application.
    document.querySelector('main')?.scrollTo({ top: 0 })
  }, [])

  const value = useMemo<RouterValue>(
    () => ({
      path,
      push,
      replace: push,
      back: () => window.history.back(),
      refresh: () => {},
      prefetch: () => {},
    }),
    [path, push],
  )

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

function useRouterContext(): RouterValue {
  const ctx = useContext(RouterContext)
  if (!ctx) throw new Error('Routeur absent : envelopper l’app dans <RouterProvider>')
  return ctx
}

/* --- Surface compatible next/navigation --- */

export const usePathname = () => useRouterContext().path
export const useRouter = () => useRouterContext()

const NOT_FOUND = Symbol('not-found')

export function notFound(): never {
  throw Object.assign(new Error('NEXT_NOT_FOUND'), { [NOT_FOUND]: true })
}

/** Rattrape `notFound()` et affiche l'ecran 404 a la place de la page. */
export class NotFoundBoundary extends Component<
  { children: ReactNode; fallback: ReactNode; routeKey: string },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidUpdate(prev: { routeKey: string }) {
    if (prev.routeKey !== this.props.routeKey && this.state.failed) {
      this.setState({ failed: false })
    }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/* --- Surface compatible next/link --- */

export default function Link({
  href,
  children,
  className,
  style,
  ...rest
}: {
  href: string
  children?: ReactNode
  className?: string
  style?: React.CSSProperties
  [key: string]: unknown
}) {
  const { push } = useRouterContext()
  return (
    <a
      href={`#${href}`}
      className={className}
      style={style}
      onClick={(e) => {
        e.preventDefault()
        push(href)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}
