import { Link } from 'react-router-dom'

/**
 * Logo de KREA reconstruido en SVG a partir del manual de marca
 * (gorro de chef inclinado con líneas de velocidad + wordmark itálico).
 * Si tienes el archivo oficial, colócalo en /public/brand/krea-logo.svg
 * y define VITE_BRAND_LOGO=/brand/krea-logo.svg para usarlo en su lugar.
 */
const OFFICIAL = import.meta.env.VITE_BRAND_LOGO as string | undefined

export function ChefHat({ className = '', tone = 'red' }: { className?: string; tone?: 'red' | 'white' }) {
  const fill = tone === 'red' ? '#ED2939' : '#FFFFFF'
  const line = tone === 'red' ? '#FFFFFF' : '#ED2939'
  return (
    <svg viewBox="0 0 100 84" className={className} aria-hidden="true">
      <g transform="rotate(-24 50 44) skewX(-8)">
        <path
          d="M30 52C17 52 13 39 22 32C20 21 33 15 41 21C46 10 62 10 66 21C77 17 87 28 80 38C87 44 82 53 73 53Z"
          fill={fill} stroke={fill === '#FFFFFF' ? '#ED2939' : '#FFFFFF'} strokeWidth="4" strokeLinejoin="round"
        />
        <path d="M30 55L74 56L68 69L25 67Z" fill={fill} stroke={line} strokeWidth="4" strokeLinejoin="round" />
        <path d="M42 34v14M52 32v16M62 34v14" stroke={line} strokeWidth="4.5" strokeLinecap="round" />
      </g>
      <path d="M8 74h22M4 82h18" stroke={fill} strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ tone = 'red', className = '', to = '/' }: { tone?: 'red' | 'white'; className?: string; to?: string }) {
  const text = tone === 'red' ? 'text-krea' : 'text-white'
  return (
    <Link to={to} aria-label="KREA, ir al inicio" className={`group inline-flex items-center gap-1.5 ${className}`}>
      {OFFICIAL ? (
        <img src={OFFICIAL} alt="KREA" className="h-10 w-auto" />
      ) : (
        <>
          <ChefHat tone={tone} className="h-10 w-12 transition-transform duration-300 group-hover:-rotate-6" />
          <span className={`display text-[2rem] leading-none ${text}`} style={{ transform: 'skewX(-6deg)' }}>
            KREA
          </span>
        </>
      )}
    </Link>
  )
}

/** Logo grande tipo sticker (blanco con contorno rojo), inclinado como en el manual */
export function LogoSticker({ className = '' }: { className?: string }) {
  return (
    <div className={`relative inline-block select-none ${className}`} aria-hidden="true">
      <ChefHat tone="white" className="absolute -top-[42%] right-[-6%] w-[46%] drop-shadow-[0_4px_0_rgba(158,15,32,.5)]" />
      <span
        className="display sticker-text block text-[clamp(4rem,14vw,9rem)]"
        style={{ transform: 'skewX(-10deg) rotate(-8deg)', filter: 'drop-shadow(0 6px 0 rgba(158,15,32,.45))' }}
      >
        KREA
      </span>
    </div>
  )
}
