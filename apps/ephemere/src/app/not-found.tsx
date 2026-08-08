import Link from 'next/link'
import { Icon } from '@/components/ui/Icon'

export default function NotFound() {
  return (
    <div className="grid h-full place-items-center px-8 text-center">
      <div>
        <div className="mx-auto grid size-14 place-items-center rounded-full border border-white/10 text-faint">
          <Icon name="clock" size={22} />
        </div>
        <p className="mt-6 font-display text-[2rem] leading-tight">Déjà effacé.</p>
        <p className="mt-3 text-[0.875rem] leading-relaxed text-muted">
          Cette page n’existe pas, ou son contenu a atteint son échéance.
        </p>
        <Link
          href="/"
          className="ember-bg ember-glow mt-8 inline-flex h-12 items-center gap-2 rounded-2xl px-6 text-[0.875rem] font-semibold text-white"
        >
          Retour aux drops
          <Icon name="arrow" size={16} />
        </Link>
      </div>
    </div>
  )
}
