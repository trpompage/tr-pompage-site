'use client'

import { useMemo } from 'react'
import { encodeQR } from '@/lib/qr'

/**
 * QR rendu en SVG, un rectangle par module.
 * Marge blanche de 4 modules : sans elle, beaucoup de scanners echouent.
 */
export function QrCode({ value, size = 200 }: { value: string; size?: number }) {
  const matrix = useMemo(() => encodeQR(value), [value])
  const quiet = 4
  const span = matrix.length + quiet * 2

  return (
    <svg
      viewBox={`0 0 ${span} ${span}`}
      width={size}
      height={size}
      role="img"
      aria-label={`QR code vers ${value}`}
      shapeRendering="crispEdges"
      className="rounded-2xl bg-white"
    >
      <rect width={span} height={span} fill="#fff" />
      {matrix.map((row, r) =>
        row.map((on, c) =>
          on ? <rect key={`${r}-${c}`} x={c + quiet} y={r + quiet} width={1} height={1} fill="#0a0a0c" /> : null,
        ),
      )}
    </svg>
  )
}
