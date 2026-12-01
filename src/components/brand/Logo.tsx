import { Link } from 'react-router-dom'

import iconUrl from '../../assets/krea-icon.png'

/**
 * Logo de KREA: ícono oficial del gorro de chef (src/assets/krea-icon.png,
 * PNG con fondo transparente) + wordmark itálico en Montserrat.
 * Si tienes el logo completo oficial, colócalo en /public/brand/krea-logo.png
 * y define VITE_BRAND_LOGO=/brand/krea-logo.png para usarlo en el encabezado.
 */
const OFFICIAL = import.meta.env.VITE_BRAND_LOGO as string | undefined

/** Ícono oficial. Funciona sobre fondo blanco y sobre fondo rojo. */
export function ChefHat({ className = '' }: { className?: string; tone?: 'red' | 'white' }) {
  return <img src={iconUrl} alt="" aria-hidden="true" draggable={false} className={`object-contain ${className}`} />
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
      <ChefHat tone="white" className="absolute -top-[48%] right-[-8%] z-10 w-[40%] drop-shadow-[0_5px_0_rgba(158,15,32,.45)]" />
      <span
        className="display sticker-text block text-[clamp(4rem,14vw,9rem)]"
        style={{ transform: 'skewX(-10deg) rotate(-8deg)', filter: 'drop-shadow(0 6px 0 rgba(158,15,32,.45))' }}
      >
        KREA
      </span>
    </div>
  )
}
