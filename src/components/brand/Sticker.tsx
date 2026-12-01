import type { ReactNode } from 'react'

/** Sticker en estrella (starburst) con texto */
export function Burst({ children, className = '', tone = 'red' }: { children: ReactNode; className?: string; tone?: 'red' | 'white' | 'rosa' }) {
  const pts = Array.from({ length: 28 }, (_, i) => {
    const r = i % 2 === 0 ? 50 : 41
    const a = (Math.PI * 2 * i) / 28
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`
  }).join(' ')
  const fill = tone === 'red' ? '#ED2939' : tone === 'rosa' ? '#FFE5E8' : '#FFFFFF'
  const text = tone === 'red' ? 'text-white' : 'text-krea-deep'
  return (
    <div className={`relative grid aspect-square place-items-center ${className}`}>
      <svg viewBox="-4 -4 108 108" className="absolute inset-0 size-full drop-shadow-[0_5px_0_rgba(158,15,32,.35)]" aria-hidden="true">
        <polygon points={pts} fill={fill} stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
      </svg>
      <span className={`relative px-3 text-center font-black uppercase italic leading-[0.95] ${text}`}>{children}</span>
    </div>
  )
}

/** Etiqueta tipo cinta/píldora inclinada */
export function Tag({ children, className = '', tone = 'red' }: { children: ReactNode; className?: string; tone?: 'red' | 'white' | 'rosa' }) {
  const cls = tone === 'red' ? 'bg-krea text-white border-white' : tone === 'rosa' ? 'bg-rosa text-krea-deep border-white' : 'bg-white text-krea-deep border-krea'
  return (
    <span className={`inline-block rounded-full border-[3px] px-4 py-1.5 text-sm font-black uppercase italic tracking-wide shadow-[0_4px_0_rgba(158,15,32,.3)] ${cls} ${className}`}>
      {children}
    </span>
  )
}
