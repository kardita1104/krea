import { useState, type ComponentType, type SVGProps } from 'react'
import { Burger } from './Doodles'

/**
 * Foto de producto gastronómico con recorte orgánico.
 * Si la imagen no carga, muestra una ilustración en vez de un hueco roto.
 */
export function FoodPhoto({
  src, alt, className = '', Fallback = Burger, shape = 'blob',
}: {
  src: string; alt: string; className?: string
  Fallback?: ComponentType<SVGProps<SVGSVGElement>>
  shape?: 'blob' | 'pill' | 'circle' | 'rounded'
}) {
  const [failed, setFailed] = useState(false)
  const radius = {
    blob: 'rounded-[42%_58%_63%_37%/45%_40%_60%_55%]',
    pill: 'rounded-full',
    circle: 'rounded-full aspect-square',
    rounded: 'rounded-[28px]',
  }[shape]
  return (
    <div className={`overflow-hidden border-[6px] border-white bg-rosa shadow-[0_10px_0_rgba(201,22,43,.18)] ${radius} ${className}`}>
      {failed ? (
        <div className="grid size-full place-items-center bg-rosa text-krea" role="img" aria-label={alt}>
          <Fallback className="w-1/2" />
        </div>
      ) : (
        <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} className="size-full object-cover" />
      )}
    </div>
  )
}
