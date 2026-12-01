import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useAuth } from '../../auth/AuthProvider'
import { listQuotes, listRequests } from '../../lib/api'
import { db, errorMessage, signedUrl } from '../../lib/supabase'
import type { DesignRequest, Quote, RequestFile } from '../../lib/types'
import { AppShell, PageTitle } from '../../components/app/AppShell'
import { RequestCard } from '../../components/app/RequestCard'
import { QuoteCard } from '../../components/app/QuoteCard'
import { Empty } from '../../components/ui/Empty'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { bytes, dateShort } from '../../lib/format'

export function ClientProjects() {
  const { profile } = useAuth()
  const [list, setList] = useState<DesignRequest[] | null>(null)
  const [error, setError] = useState('')
  useEffect(() => { if (profile) listRequests({ clientId: profile.id }).then(setList).catch((e) => setError(errorMessage(e))) }, [profile])

  const active = list?.filter((r) => !['finalizado', 'cancelado'].includes(r.status)) ?? []
  const history = list?.filter((r) => ['finalizado', 'cancelado'].includes(r.status)) ?? []

  return (
    <AppShell>
      <PageTitle kicker={`hola, ${profile?.full_name.split(' ')[0] || 'bienvenido'}`} title={<>Mis <span className="text-krea">proyectos</span></>}
        action={<Link to="/solicitar" className="btn btn-primary"><Plus className="size-5" aria-hidden="true" /> Nueva solicitud</Link>} />
      {error && <Alert>{error}</Alert>}
      {list === null ? <div className="grid place-items-center py-16"><Spinner /></div> : list.length === 0 ? (
        <Empty title="Aún no tienes proyectos" action={<Link to="/solicitar" className="btn btn-primary">Solicitar mi primer diseño</Link>}>
          Cuéntanos tu idea y un diseñador del equipo te escribirá con una cotización.
        </Empty>
      ) : (
        <>
          <div className="grid gap-5 xl:grid-cols-2">{active.map((r) => <RequestCard key={r.id} r={r} />)}</div>
          {active.length === 0 && <p className="rounded-2xl bg-rosa-50 p-4 text-sm">No tienes proyectos activos.</p>}
          {history.length > 0 && (
            <section className="mt-12" aria-labelledby="hist">
              <h2 id="hist" className="mb-4 text-xl font-black uppercase italic">Historial</h2>
              <div className="grid gap-5 xl:grid-cols-2">{history.map((r) => <RequestCard key={r.id} r={r} />)}</div>
            </section>
          )}
        </>
      )}
    </AppShell>
  )
}

export function ClientQuotes() {
  const { profile } = useAuth()
  const [list, setList] = useState<Quote[] | null>(null)
  const load = useCallback(() => { if (profile) listQuotes({ clientId: profile.id }).then(setList) }, [profile])
  useEffect(load, [load])
  return (
    <AppShell>
      <PageTitle kicker="propuestas de tu diseñador" title={<>Mis <span className="text-krea">cotizaciones</span></>} />
      {list === null ? <div className="grid place-items-center py-16"><Spinner /></div> : list.length === 0 ? (
        <Empty title="Aún no tienes cotizaciones">Cuando un diseñador analice tu solicitud, verás aquí su propuesta.</Empty>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {list.map((q) => (
            <div key={q.id}>
              <QuoteCard quote={q} onChange={load} />
              <Link to={`/proyectos/${q.request_id}`} className="mt-2 inline-block text-sm font-bold text-krea-deep underline">Ver proyecto</Link>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  )
}

export function ClientFiles() {
  const [files, setFiles] = useState<(RequestFile & { request: { business_name: string } | null })[] | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    db().from('request_files').select('*, request:design_requests(business_name)').order('created_at', { ascending: false })
      .then(({ data, error }) => { if (error) setError(errorMessage(error)); setFiles((data as never) ?? []) })
  }, [])
  return (
    <AppShell>
      <PageTitle kicker="todo en un solo lugar" title={<>Mis <span className="text-krea">archivos</span></>} />
      {error && <Alert>{error}</Alert>}
      {files === null ? <div className="grid place-items-center py-16"><Spinner /></div> : files.length === 0 ? (
        <Empty title="Sin archivos todavía">Las referencias que subas y los diseños que te entreguen aparecerán aquí.</Empty>
      ) : (
        <ul className="card divide-y-2 divide-rosa-50">
          {files.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="truncate font-bold">{f.file_name}</p>
                <p className="text-xs text-tinta/60">{f.request?.business_name} · {f.kind === 'entregable' ? 'Entregable' : f.kind === 'chat' ? 'Del chat' : 'Referencia'} · {dateShort(f.created_at)} {bytes(f.size_bytes) && `· ${bytes(f.size_bytes)}`}</p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={async () => window.open(await signedUrl(f.storage_path), '_blank', 'noopener')}>Descargar</button>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  )
}
