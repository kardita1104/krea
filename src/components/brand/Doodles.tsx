/**
 * Ilustraciones dibujadas "a mano" (trazo irregular con filtro SVG).
 * Todas heredan el color con `currentColor`.
 */
import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement> & { title?: string }

function D({ children, title, ...p }: P & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round"
      role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} {...p}>
      {title && <title>{title}</title>}
      <g filter="url(#krea-rough)">{children}</g>
    </svg>
  )
}

/** Defs globales: se montan una vez en App */
export function DoodleDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <filter id="krea-rough">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" />
        </filter>
      </defs>
    </svg>
  )
}

export const Burger = (p: P) => (
  <D {...p}>
    <path d="M18 56C16 30 104 28 102 56Z" />
    <path d="M40 42l4-2M58 38l4 1M76 43l3-3M50 48l3 1M68 49l3-1" />
    <path d="M14 64q8-7 16 0t16 0 16 0 16 0 16 0 16 0" />
    <path d="M20 70h80a6 6 0 0 1 0 13H20a6 6 0 0 1 0-13z" />
    <path d="M20 90h80q0 14-14 14H34q-14 0-14-14z" />
  </D>
)
export const Coffee = (p: P) => (
  <D {...p}>
    <path d="M28 50h56l-6 44q-2 10-12 10H46q-10 0-12-10z" />
    <path d="M84 60q16 0 14 14-2 12-18 12" />
    <path d="M46 40q-7-8 0-16t0-16M64 40q-7-8 0-16t0-16" />
    <path d="M36 66h40" />
  </D>
)
export const IceCream = (p: P) => (
  <D {...p}>
    <path d="M38 62l22 48 22-48" />
    <path d="M45 74l28-2M51 88l18-2M47 66l16 30M73 66L58 98" />
    <path d="M34 62a26 22 0 0 1 52 0z" />
    <path d="M44 44a16 16 0 0 1 32 0" />
    <circle cx="62" cy="22" r="6" />
    <path d="M64 16q4-8 10-10" />
  </D>
)
export const Croissant = (p: P) => (
  <D {...p}>
    <path d="M12 76C22 38 98 38 108 76 98 68 88 66 82 72 76 58 44 58 38 72 32 66 22 68 12 76Z" />
    <path d="M44 50l5 16M60 46v16M76 50l-5 16" />
  </D>
)
export const Pizza = (p: P) => (
  <D {...p}>
    <path d="M22 30h76L60 108Z" />
    <path d="M18 24q42-14 84 0" />
    <circle cx="50" cy="46" r="7" /><circle cx="72" cy="48" r="6" /><circle cx="60" cy="72" r="6" />
  </D>
)
export const Cocktail = (p: P) => (
  <D {...p}>
    <path d="M22 30h70L57 70Z" />
    <path d="M57 70v32M40 104h34" />
    <circle cx="92" cy="28" r="11" /><path d="M92 17v22M81 28h22" />
    <path d="M72 12L56 48" />
  </D>
)
export const Chili = (p: P) => (
  <D {...p}>
    <path d="M30 92C40 52 70 42 94 36c2 8-2 12-8 14-16 6-32 26-42 46-4 6-16 4-14-4Z" />
    <path d="M94 36q4-10 13-12M88 34q-2-8 4-12" />
  </D>
)
export const Donut = (p: P) => (
  <D {...p}>
    <circle cx="60" cy="60" r="42" />
    <circle cx="60" cy="60" r="13" />
    <path d="M26 46q10-22 34-24 26 0 36 22-8 6-4 14-10-2-14 6-6-6-14 0-6-8-16-4-6-8-16-2-2-8-6-12" />
    <path d="M42 36l4 4M70 32l-3 5M84 48l5-1M36 58l4-3" />
  </D>
)
export const Squiggle = (p: P) => (
  <svg viewBox="0 0 200 30" fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" aria-hidden="true" {...p}>
    <path d="M4 18q12-16 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0" filter="url(#krea-rough)" />
  </svg>
)
export const Arrow = (p: P) => (
  <svg viewBox="0 0 120 80" fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <g filter="url(#krea-rough)">
      <path d="M8 12c20 50 60 58 96 44" /><path d="M88 42l17 14-21 8" />
    </g>
  </svg>
)
export const Sparkle = (p: P) => (
  <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M20 0c2 11 7 16 20 20-13 4-18 9-20 20-2-11-7-16-20-20C13 16 18 11 20 0z" />
  </svg>
)
export const Asterisk = (p: P) => (
  <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth={6} strokeLinecap="round" aria-hidden="true" {...p}>
    <path d="M20 4v32M6 12l28 16M6 28l28-16" />
  </svg>
)

export const DOODLES = { Burger, Coffee, IceCream, Croissant, Pizza, Cocktail, Chili, Donut }
