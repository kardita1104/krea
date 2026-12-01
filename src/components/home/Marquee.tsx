import { Sparkle } from '../brand/Doodles'

const WORDS = ['Restaurantes', 'Cafeterías', 'Heladerías', 'Panaderías', 'Pastelerías', 'Comidas rápidas', 'Bares', 'Gastrobares', 'Marcas de alimentos', 'Bebidas']

export function Marquee() {
  const row = [...WORDS, ...WORDS]
  return (
    <div className="relative z-10 -my-3 -rotate-2 overflow-hidden border-y-4 border-white bg-krea py-4 text-white shadow-[0_8px_0_#FFE5E8]" aria-label="Negocios con los que trabajamos: restaurantes, cafeterías, heladerías, panaderías, pastelerías, comidas rápidas, bares, gastrobares, marcas de alimentos y bebidas">
      <div className="marquee" aria-hidden="true">
        {row.map((w, i) => (
          <span key={i} className="display flex items-center gap-6 pr-6 text-3xl sm:text-4xl">
            {w} <Sparkle className="size-6 shrink-0" />
          </span>
        ))}
      </div>
    </div>
  )
}
