import type { Template } from '../../lib/types'
import { TEMPLATE_CATEGORIES } from '../../lib/constants'
import { DOODLES } from '../brand/Doodles'
import { ChefHat } from '../brand/Logo'

const ART = Object.values(DOODLES)

export function aspectFor(format: string) {
  if (format.includes('1920')) return 'aspect-[9/16]'
  if (format.includes('1350')) return 'aspect-[4/5]'
  if (format === 'A4' || format.toLowerCase().includes('carta')) return 'aspect-[3/4]'
  return 'aspect-square'
}

/** Vista previa: la imagen real si existe; si no, un mini-póster ilustrado. */
export function TemplateArt({ t, index = 0, className = '' }: { t: Template; index?: number; className?: string }) {
  const aspect = aspectFor(t.format)
  if (t.preview_url) {
    return <img src={t.preview_url} alt={`Vista previa: ${t.title}`} loading="lazy" className={`w-full rounded-[20px] object-cover ${aspect} ${className}`} />
  }
  const Doodle = ART[index % ART.length]!
  const red = index % 3 !== 1
  const words = t.title.replace(/[“”"]/g, '').split(' ')
  return (
    <div className={`relative w-full overflow-hidden rounded-[20px] ${aspect} ${red ? 'bg-krea text-white' : 'bg-rosa text-krea-deep'} ${className}`} role="img" aria-label={`Ilustración de muestra: ${t.title}`}>
      <div className={`absolute -right-[18%] -top-[12%] size-[70%] rounded-full ${red ? 'bg-krea-deep' : 'bg-white'}`} />
      <Doodle className={`absolute bottom-[6%] right-[4%] w-[58%] ${red ? 'text-white' : 'text-krea'}`} />
      <div className="relative flex h-full flex-col p-[8%]">
        <span className={`self-start rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${red ? 'bg-white text-krea-deep' : 'bg-krea text-white'}`}>
          {TEMPLATE_CATEGORIES[t.category]}
        </span>
        <p className="display mt-3 text-[clamp(1.1rem,3.2vw,1.9rem)] leading-[0.9]">
          {words.slice(0, 3).join(' ')}
          {words.length > 3 && <><br /><span className={red ? 'sticker-text' : 'text-krea'}>{words.slice(3).join(' ')}</span></>}
        </p>
        <ChefHat tone={red ? 'white' : 'red'} className="mt-auto w-[26%]" />
      </div>
    </div>
  )
}
