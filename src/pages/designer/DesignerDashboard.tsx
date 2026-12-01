import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { useAuth } from '../../auth/AuthProvider'
import { contactClient, listRequests } from '../../lib/api'
import { errorMessage, supabase } from '../../lib/supabase'
import type { DesignRequest } from '../../lib/types'
import { AppShell, PageTitle } from '../../components/app/AppShell'
import { RequestCard } from '../../components/app/RequestCard'
import { Empty } from '../../components/ui/Empty'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'

export function DesignerRequests() {
  return <RequestBoard mode="nuevas" />
}
export function DesignerProjects() {
  return <RequestBoard mode="mias" />
}

function RequestBoard({ mode }: { mode: 'nuevas' | 'mias' }) {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [list, setList] = useState<DesignRequest[] | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<string | null>(null)

  const load = useCallback(() => {
    if (!profile) return
    listRequests(mode === 'nuevas' ? { unassigned: true } : { designerId: profile.id }).then(setList).catch((e) => setError(errorMessage(e)))
  }, [mode, profile])
  useEffect(load, [load])

  useEffect(() => {
    if (!supabase) return
    const ch = supabase.channel(`tablero-${mode}`).on('postgres_changes', { event: '*', schema: 'public', table: 'design_requests' }, load).subscribe()
    return () => { void supabase!.removeChannel(ch) }
  }, [load, mode])

  async function contact(id: string) {
    setBusy(id); setError('')
    try { navigate(`/mensajes/${await contactClient(id)}`) } catch (e) { setError(errorMessage(e)) } finally { setBusy(null) }
  }

  const active = list?.filter((r) => !['finalizado', 'cancelado'].includes(r.status)) ?? []
  const closed = list?.filter((r) => ['finalizado', 'cancelado'].includes(r.status)) ?? []

  return (
    <AppShell>
      <PageTitle kicker={mode === 'nuevas' ? 'esperando a un diseñador' : 'lo que estás cocinando'}
        title={mode === 'nuevas' ? <>Solicitudes <span className="text-krea">nuevas</span></> : <>Mis <span className="text-krea">proyectos</span></>} />
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}
      {list === null ? <div className="grid place-items-center py-16"><Spinner /></div> : list.length === 0 ? (
        <Empty title={mode === 'nuevas' ? 'No hay solicitudes nuevas' : 'Aún no tienes proyectos asignados'}>
          {mode === 'nuevas' ? 'Cuando un cliente envíe el formulario aparecerá aquí en tiempo real.' : 'Toma una solicitud nueva o contacta a un cliente para asignártela.'}
        </Empty>
      ) : (
        <>
          <div className="grid gap-5 xl:grid-cols-2">
            {active.map((r) => (
              <RequestCard key={r.id} r={r} showClient actions={
                <button className="btn btn-primary btn-sm" disabled={busy === r.id} onClick={() => contact(r.id)}>
                  <MessageCircle className="size-4" aria-hidden="true" /> {mode === 'nuevas' ? 'Tomar y contactar' : 'Chat'}
                </button>
              } />
            ))}
          </div>
          {closed.length > 0 && (
            <section className="mt-12"><h2 className="mb-4 text-xl font-black uppercase italic">Finalizados</h2>
              <div className="grid gap-5 xl:grid-cols-2">{closed.map((r) => <RequestCard key={r.id} r={r} showClient />)}</div>
            </section>
          )}
        </>
      )}
    </AppShell>
  )
}
