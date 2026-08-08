import type { SVGProps } from 'react'

/** Jeu d'icones trace a la main — pas de dependance externe, tout en contour 1,6 px. */
const PATHS = {
  flame: 'M12 3c.6 3.2-1.9 4.3-2.8 6.2A4.8 4.8 0 0 0 12 21a5 5 0 0 0 5-5c0-3.6-2.6-4.7-2.6-7.6 0 0-1.4 1.6-2.6 1.3.6-2 1.1-4.6.2-6.7Z',
  message: 'M4 5.5h16v10H9l-5 4v-4H4z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20a7.5 7.5 0 0 1 15 0',
  camera: 'M3 8.5h3.2L8 6h8l1.8 2.5H21V19H3zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  lock: 'M6.5 10.5V8a5.5 5.5 0 0 1 11 0v2.5M5 10.5h14V21H5zM12 14.5v2.5',
  play: 'M8 5.5 19 12 8 18.5z',
  heart: 'M12 20.2 4.6 13a4.5 4.5 0 0 1 6.4-6.3l1 1 1-1A4.5 4.5 0 0 1 19.4 13Z',
  send: 'M3.5 12 21 4l-8 17.5-2.6-7z',
  eye: 'M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Zm10 2.6a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5.2l3.4 2',
  plus: 'M12 5v14M5 12h14',
  chevron: 'M15 5 8 12l7 7',
  close: 'M6 6l12 12M18 6 6 18',
  shield: 'M12 3 5 6v5.5c0 4.3 2.9 8.1 7 9.5 4.1-1.4 7-5.2 7-9.5V6ZM9 12l2.2 2.2L15.5 10',
  check: 'M4.5 12.5 9.5 17.5 19.5 6.5',
  bolt: 'M13.5 3 5 13.5h5.2L10 21l8.6-10.6h-5.3z',
  gift: 'M3.5 9.5h17V13h-17zM5 13h14v8H5zM12 9.5V21M12 9.5C12 7 10.5 5 8.7 5a2.2 2.2 0 0 0 0 4.5M12 9.5C12 7 13.5 5 15.3 5a2.2 2.2 0 0 1 0 4.5',
  film: 'M3 5h18v14H3zM8 5v14M16 5v14M3 9.5h5M3 14.5h5M16 9.5h5M16 14.5h5',
  layers: 'M12 3 3 7.5 12 12l9-4.5zM3 12.5 12 17l9-4.5M3 17 12 21.5 21 17',
  trash: 'M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5 7.5 21h9l1-14.5M10 10.5v6.5M14 10.5v6.5',
  spark: 'M12 3.5 13.8 9 19.5 10.8 13.8 12.6 12 18.2l-1.8-5.6L4.5 10.8 10.2 9zM18.5 16.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  noshot: 'M3 3l18 18M8.2 8.2 7 10H4v9h13M9.5 6.5h5L16 9h4v7.6M13.6 13.6a2.8 2.8 0 0 1-3.8-3.8',
  euro: 'M17 6.5a6.2 6.2 0 0 0-9.4 3.2M17 17.5a6.2 6.2 0 0 1-9.4-3.2M4.5 10.5h8M4.5 14h8',
  settings:
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 13.9a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1v.3a2 2 0 0 1-4 0v-.2a1.6 1.6 0 0 0-2.8-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7h-.3a2 2 0 0 1 0-4h.2a1.6 1.6 0 0 0 1.1-2.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 2.7-1.1v-.3a2 2 0 0 1 4 0v.2a1.6 1.6 0 0 0 2.8 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7h.3a2 2 0 0 1 0 4h-.2a1.6 1.6 0 0 0-1.5 1Z',
} as const

export type IconName = keyof typeof PATHS

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName
  size?: number
  filled?: boolean
}

export function Icon({ name, size = 20, filled = false, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
