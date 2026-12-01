import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useTemplates } from '../templates/data'
import { TemplateArt } from '../templates/TemplateArt'
import { TEMPLATE_CATEGORIES } from '../../lib/constants'
import { Burst } from '../brand/Sticker'

export function TemplatesPreview() {
  const { templates, isSample } = useTemplates()
  const items = templates.slice(0, 5)
  return (
    <section className="relative overflow-hidden bg-rosa-50 py-20 sm:py-28" aria-labelledby="plantillas-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="hand text-3xl text-krea-deep">listas para usar</p>
            <h2 id="plantillas-title" className="display text-[clamp(2.8rem,8vw,6rem)]">Plantillas <span className="text-krea">para servir</span></h2>
          </div>
          <Link to="/plantillas" className="btn btn-primary self-start">Ver todas <ArrowRight className="size-5" aria-hidden="true" /></Link>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {Object.entries(TEMPLATE_CATEGORIES).map(([k, v]) => (
            <Link key={k} to={`/plantillas?categoria=${k}`} className="chip">{v}</Link>
          ))}
        </div>

        <div className="relative mt-10 grid grid-cols-2 items-end gap-4 md:grid-cols-5">
          {items.map((t, i) => (
            <Link key={t.id} to="/plantillas" className={`group block transition duration-300 hover:-translate-y-2 ${i % 2 ? 'rotate-2' : '-rotate-2'} ${i === 4 ? 'hidden md:block' : ''}`}>
              <TemplateArt t={t} index={i} className="shadow-[0_10px_0_rgba(201,22,43,.18)]" />
              <p className="mt-3 text-sm font-bold">{t.title}</p>
            </Link>
          ))}
          <Burst className="absolute -top-14 right-2 w-28 rotate-12 text-sm sm:w-32">{isSample ? 'Muestras' : 'Nuevas'}</Burst>
        </div>
      </div>
    </section>
  )
}
