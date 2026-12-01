import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { BUSINESS_TYPES, BUDGETS, DEFAULT_SERVICES, VISUAL_STYLES } from '../../lib/constants'
import type { BusinessType } from '../../lib/types'
import { errorMessage, supabase, uploadPrivate } from '../../lib/supabase'
import { useAuth } from '../../auth/AuthProvider'
import { FileDrop } from '../../components/ui/FileDrop'
import { Alert } from '../../components/ui/Alert'
import { SetupNotice } from '../../components/layout/SetupNotice'
import { Squiggle } from '../../components/brand/Doodles'

interface Draft {
  business_name: string; business_type: BusinessType | ''; products: string; services: string[]
  has_logo: boolean | null; has_identity: boolean | null; visual_style: string; budget_range: string; description: string
}
const EMPTY: Draft = { business_name: '', business_type: '', products: '', services: [], has_logo: null, has_identity: null, visual_style: '', budget_range: '', description: '' }
const KEY = 'krea-solicitud-borrador'
const STEPS = ['Tu negocio', 'Lo que necesitas', 'Tu idea']

export default function RequestForm() {
  const { session, profile } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [d, setD] = useState<Draft>(() => {
    try { return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(KEY) || '{}') } } catch { return EMPTY }
  })
  const [files, setFiles] = useState<File[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { sessionStorage.setItem(KEY, JSON.stringify(d)) }, [d])
  useEffect(() => {
    if (profile?.business_name && !d.business_name) setD((x) => ({ ...x, business_name: profile.business_name! }))
  }, [profile]) // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }))
  const toggleService = (slug: string) => set('services', d.services.includes(slug) ? d.services.filter((s) => s !== slug) : [...d.services, slug])

  function validate(s: number): string {
    if (s === 0) {
      if (!d.business_name.trim()) return 'Escribe el nombre de tu negocio.'
      if (!d.business_type) return 'Elige el tipo de negocio.'
    }
    if (s === 1) {
      if (d.services.length === 0) return 'Elige al menos un servicio.'
      if (d.has_logo === null || d.has_identity === null) return 'Cuéntanos si ya tienes logotipo e identidad visual.'
    }
    if (s === 2 && d.description.trim().length < 15) return 'Describe tu idea con un poco más de detalle (mínimo 15 caracteres).'
    return ''
  }

  function next() {
    const v = validate(step)
    setError(v)
    if (!v) { setStep(step + 1); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (step < 2) { next(); return }
    const v = validate(2)
    if (v) { setError(v); return }
    if (!supabase) return
    if (!session) { navigate('/registro?volver=/solicitar'); return }
    setBusy(true); setError('')
    try {
      const { data: req, error } = await supabase.from('design_requests').insert({
        client_id: session.user.id, business_name: d.business_name.trim(), business_type: d.business_type,
        products: d.products, services: d.services, has_logo: d.has_logo, has_identity: d.has_identity,
        visual_style: d.visual_style, budget_range: d.budget_range, description: d.description.trim(),
      }).select('id').single()
      if (error) throw error
      for (const f of files) {
        const path = await uploadPrivate('requests', req.id, f)
        const { error: fe } = await supabase.from('request_files').insert({
          request_id: req.id, uploaded_by: session.user.id, storage_path: path, file_name: f.name, mime_type: f.type, size_bytes: f.size, kind: 'referencia',
        })
        if (fe) throw fe
      }
      sessionStorage.removeItem(KEY)
      navigate(`/proyectos/${req.id}?nuevo=1`)
    } catch (err) {
      setError(errorMessage(err))
    } finally { setBusy(false) }
  }

  return (
    <div className="bg-rosa-50 pb-20">
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
        <p className="hand text-3xl text-krea-deep">cuéntanos tu idea</p>
        <h1 className="display text-[clamp(2.6rem,8vw,5rem)]">Solicita tu <span className="text-krea">diseño</span></h1>
        <Squiggle className="w-40 text-krea" />
        <p className="mt-3 text-tinta/80">Toma unos 3 minutos. Un diseñador real revisará tu solicitud y te escribirá por chat con una cotización.</p>

        {!supabase && <div className="mt-6"><SetupNotice compact feature="el envío de solicitudes" /></div>}
        {supabase && !session && (
          <p className="mt-6 rounded-2xl bg-white px-4 py-3 text-sm" role="note">
            Puedes llenar el formulario ahora. Al enviarlo te pediremos <Link to="/registro?volver=/solicitar" className="font-bold text-krea-deep underline">crear tu cuenta</Link> o <Link to="/ingresar?volver=/solicitar" className="font-bold text-krea-deep underline">iniciar sesión</Link>; tus respuestas se guardan (los archivos tendrás que adjuntarlos de nuevo).
          </p>
        )}

        {/* progreso */}
        <ol className="mt-8 grid grid-cols-3 gap-2" aria-label="Progreso">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === step ? 'step' : undefined}>
              <div className={`h-2.5 rounded-full ${i <= step ? 'bg-krea' : 'bg-rosa'}`} />
              <p className={`mt-2 text-xs font-extrabold uppercase sm:text-sm ${i === step ? 'text-krea-deep' : 'text-tinta/60'}`}>{i + 1}. {s}</p>
            </li>
          ))}
        </ol>

        <form onSubmit={submit} className="card mt-6 grid gap-6 p-5 sm:p-8" noValidate>
          {step === 0 && (
            <>
              <div><label className="field-label" htmlFor="f-name">Nombre del negocio *</label>
                <input id="f-name" className="field" value={d.business_name} onChange={(e) => set('business_name', e.target.value)} autoComplete="organization" /></div>
              <fieldset>
                <legend className="field-label">Tipo de negocio gastronómico *</legend>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(BUSINESS_TYPES) as BusinessType[]).map((k) => (
                    <button type="button" key={k} className="chip" aria-pressed={d.business_type === k} onClick={() => set('business_type', k)}>{BUSINESS_TYPES[k]}</button>
                  ))}
                </div>
              </fieldset>
              <div><label className="field-label" htmlFor="f-prod">Productos que ofreces</label>
                <textarea id="f-prod" rows={3} className="field" placeholder="Ej: hamburguesas artesanales, papas, malteadas…" value={d.products} onChange={(e) => set('products', e.target.value)} /></div>
            </>
          )}

          {step === 1 && (
            <>
              <fieldset>
                <legend className="field-label">¿Qué servicio de diseño necesitas? *</legend>
                <p className="field-hint mb-3 mt-0">Puedes elegir varios.</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {DEFAULT_SERVICES.map((s) => {
                    const on = d.services.includes(s.slug)
                    return (
                      <button type="button" key={s.slug} aria-pressed={on} onClick={() => toggleService(s.slug)}
                        className={`flex min-h-12 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-bold transition ${on ? 'border-krea bg-krea text-white' : 'border-rosa bg-white hover:border-krea'}`}>
                        <span className={`grid size-6 shrink-0 place-items-center rounded-md border-2 ${on ? 'border-white bg-white text-krea' : 'border-rosa'}`}>{on && <Check className="size-4" />}</span>
                        {s.name}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
              <YesNo legend="¿Ya tienes logotipo? *" value={d.has_logo} onChange={(v) => set('has_logo', v)} />
              <YesNo legend="¿Tienes una identidad visual definida? *" hint="Colores, tipografías, estilo de fotos…" value={d.has_identity} onChange={(v) => set('has_identity', v)} />
              <fieldset>
                <legend className="field-label">Estilo visual que buscas</legend>
                <div className="flex flex-wrap gap-2">
                  {VISUAL_STYLES.map((s) => <button type="button" key={s} className="chip" aria-pressed={d.visual_style === s} onClick={() => set('visual_style', d.visual_style === s ? '' : s)}>{s}</button>)}
                </div>
              </fieldset>
            </>
          )}

          {step === 2 && (
            <>
              <div><label className="field-label" htmlFor="f-budget">Presupuesto aproximado</label>
                <select id="f-budget" className="field" value={d.budget_range} onChange={(e) => set('budget_range', e.target.value)}>
                  <option value="">Selecciona un rango</option>
                  {BUDGETS.map((b) => <option key={b}>{b}</option>)}
                </select></div>
              <div><label className="field-label" htmlFor="f-desc">Describe tu idea *</label>
                <textarea id="f-desc" rows={6} className="field" value={d.description} onChange={(e) => set('description', e.target.value)}
                  placeholder="¿Qué quieres transmitir? ¿Para qué lo vas a usar? ¿Hay algo que te encante o que no quieras?" aria-describedby="f-desc-hint" />
                <p id="f-desc-hint" className="field-hint">Mientras más nos cuentes, más precisa será tu cotización.</p></div>
              <FileDrop files={files} onChange={setFiles} />
            </>
          )}

          {error && <Alert>{error}</Alert>}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            {step > 0 ? (
              <button type="button" className="btn btn-ghost" onClick={() => { setError(''); setStep(step - 1) }}><ArrowLeft className="size-5" aria-hidden="true" /> Atrás</button>
            ) : <span />}
            {step < 2 ? (
              <button type="submit" className="btn btn-primary">Siguiente <ArrowRight className="size-5" aria-hidden="true" /></button>
            ) : (
              <button type="submit" className="btn btn-primary" disabled={busy || !supabase}>{busy ? 'Enviando…' : session ? 'Enviar solicitud' : 'Crear cuenta y enviar'}</button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

function YesNo({ legend, hint, value, onChange }: { legend: string; hint?: string; value: boolean | null; onChange: (v: boolean) => void }) {
  return (
    <fieldset>
      <legend className="field-label">{legend}</legend>
      {hint && <p className="field-hint mb-2 mt-0">{hint}</p>}
      <div className="flex gap-2">
        <button type="button" className="chip min-w-20 justify-center" aria-pressed={value === true} onClick={() => onChange(true)}>Sí</button>
        <button type="button" className="chip min-w-20 justify-center" aria-pressed={value === false} onClick={() => onChange(false)}>No</button>
      </div>
    </fieldset>
  )
}
