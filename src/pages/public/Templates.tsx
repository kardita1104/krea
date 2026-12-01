import { useMemo, useState, useEffect, useRef } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Download, ExternalLink, Search, X } from 'lucide-react'
import { useTemplates } from '../../components/templates/data'
import { TemplateArt } from '../../components/templates/TemplateArt'
import { TEMPLATE_CATEGORIES } from '../../lib/constants'
import type { Template, TemplateCategory } from '../../lib/types'
import { BUCKET_TEMPLATES, supabase } from '../../lib/supabase'
import { Empty } from '../../components/ui/Empty'
import { Spinner } from '../../components/ui/Spinner'
import { Squiggle } from '../../components/brand/Doodles'

export default function Templates() {
  const { templates, loading, isSample } = useTemplates()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<{ t: Template; i: number } | null>(null)
  const cat = (params.get('categoria') as TemplateCategory | null) ?? null

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return templates.filter((t) =>
      (!cat || t.category === cat) &&
      (!term || [t.title, t.description, ...t.tags, TEMPLATE_CATEGORIES[t.category]].join(' ').toLowerCase().includes(term)))
  }, [templates, cat, q])

  const setCat = (c: TemplateCategory | null) => {
    const p = new URLSearchParams(params)
    if (c) p.set('categoria', c); else p.delete('categoria')
    setParams(p, { replace: true })
  }

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden bg-rosa-50 pb-10 pt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="hand text-3xl text-krea-deep">biblioteca KREA</p>
          <h1 className="display text-[clamp(3rem,9vw,7rem)]">Plantillas <span className="text-krea">gastro</span></h1>
          <Squiggle className="w-44 text-krea" />
          <p className="mt-4 max-w-xl text-lg text-tinta/80">Diseños editables y descargables para historias, menús, promociones y fechas especiales.</p>

          <div className="relative mt-8 max-w-xl">
            <label htmlFor="buscar" className="sr-only">Buscar plantillas</label>
            <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-krea-deep" aria-hidden="true" />
            <input id="buscar" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar: menú, 2x1, café, navidad…" className="field rounded-full pl-13 text-lg" />
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]" role="group" aria-label="Filtrar por categoría">
            <button className="chip shrink-0" aria-pressed={!cat} onClick={() => setCat(null)}>Todas</button>
            {(Object.keys(TEMPLATE_CATEGORIES) as TemplateCategory[]).map((k) => (
              <button key={k} className="chip shrink-0" aria-pressed={cat === k} onClick={() => setCat(k)}>{TEMPLATE_CATEGORIES[k]}</button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        {isSample && !loading && (
          <p className="mb-8 rounded-2xl bg-rosa px-4 py-3 text-sm font-semibold text-krea-deep" role="note">
            Estas son <strong>muestras de estilo</strong>. Las plantillas descargables aparecerán aquí cuando el equipo las publique desde el panel administrativo.
          </p>
        )}
        {loading ? (
          <div className="grid place-items-center py-20"><Spinner label="Cargando plantillas" /></div>
        ) : filtered.length === 0 ? (
          <Empty title="No encontramos plantillas" action={<button className="btn btn-ghost btn-sm" onClick={() => { setQ(''); setCat(null) }}>Limpiar filtros</button>}>
            Prueba con otra palabra o categoría.
          </Empty>
        ) : (
          <ul className="columns-2 gap-4 sm:columns-3 lg:columns-4">
            {filtered.map((t, i) => (
              <li key={t.id} className="mb-6 break-inside-avoid">
                <button onClick={() => setOpen({ t, i })} className="group block w-full text-left">
                  <div className="transition duration-300 group-hover:-translate-y-1 group-hover:rotate-1">
                    <TemplateArt t={t} index={i} className="shadow-[0_8px_0_rgba(201,22,43,.15)]" />
                  </div>
                  <p className="mt-3 font-bold leading-tight group-hover:text-krea-deep">{t.title}</p>
                  <p className="text-xs font-semibold uppercase tracking-wide text-tinta/60">{TEMPLATE_CATEGORIES[t.category]} · {t.format}</p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {open && <TemplateModal t={open.t} index={open.i} sample={isSample} onClose={() => setOpen(null)} />}
    </div>
  )
}

function TemplateModal({ t, index, sample, onClose }: { t: Template; index: number; sample: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  const download = t.file_path && supabase ? supabase.storage.from(BUCKET_TEMPLATES).getPublicUrl(t.file_path).data.publicUrl : null

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="m-auto w-[min(92vw,820px)] rounded-[32px] p-0 backdrop:bg-krea-deep/50 backdrop:backdrop-blur-sm" aria-labelledby="tpl-title">
      <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
        <div className="mx-auto w-full max-w-xs"><TemplateArt t={t} index={index} /></div>
        <div className="flex flex-col">
          <button onClick={() => ref.current?.close()} className="ml-auto grid size-11 place-items-center rounded-full bg-rosa text-krea-deep" aria-label="Cerrar"><X className="size-5" /></button>
          <p className="text-xs font-extrabold uppercase tracking-wide text-krea-deep">{TEMPLATE_CATEGORIES[t.category]} · {t.format}</p>
          <h2 id="tpl-title" className="mt-1 text-3xl font-black uppercase italic leading-none">{t.title}</h2>
          <p className="mt-3 text-tinta/80">{t.description}</p>
          {t.tags.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{t.tags.map((g) => <span key={g} className="rounded-full bg-rosa-50 px-3 py-1 text-xs font-bold">#{g}</span>)}</div>}
          <div className="mt-auto grid gap-3 pt-8">
            {sample ? (
              <>
                <p className="text-sm text-tinta/70">Esta es una muestra de estilo. ¿Quieres una pieza así, hecha a la medida de tu negocio?</p>
                <Link to="/solicitar" className="btn btn-primary">Pedir una versión para mi marca</Link>
              </>
            ) : (
              <>
                {download && <a href={download} download className="btn btn-primary"><Download className="size-5" aria-hidden="true" /> Descargar</a>}
                {t.editable_url && <a href={t.editable_url} target="_blank" rel="noreferrer" className="btn btn-ghost"><ExternalLink className="size-5" aria-hidden="true" /> Abrir editable</a>}
                <Link to="/solicitar" className="text-center text-sm font-bold text-krea-deep underline">Personalizar con un diseñador</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </dialog>
  )
}
