import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { errorMessage, supabase } from '../../lib/supabase'
import type { Profile } from '../../lib/types'
import { AVAILABILITY } from '../../lib/constants'
import { useAuth } from '../../auth/AuthProvider'
import { Avatar } from '../../components/ui/Avatar'
import { Spinner } from '../../components/ui/Spinner'
import { Empty } from '../../components/ui/Empty'
import { Alert } from '../../components/ui/Alert'
import { SetupNotice } from '../../components/layout/SetupNotice'

export default function Designers() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [list, setList] = useState<Profile[] | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<string | null>(null)

  useEffect(() => {
    if (!supabase) return
    supabase.from('profiles').select('*').eq('role', 'designer').order('availability').then(({ data, error }) => {
      if (error) setError(errorMessage(error))
      setList((data as Profile[]) ?? [])
    })
  }, [])

  async function chat(designerId: string) {
    if (!supabase) return
    if (!session) { navigate('/ingresar?volver=/disenadores'); return }
    setBusy(designerId)
    const { data, error } = await supabase.rpc('start_conversation', { p_designer: designerId })
    setBusy(null)
    if (error) { setError(errorMessage(error)); return }
    navigate(`/mensajes/${data}`)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <p className="hand text-3xl text-krea-deep">personas reales, no robots</p>
      <h1 className="display text-[clamp(2.6rem,8vw,5.5rem)]">Nuestro <span className="text-krea">equipo</span></h1>
      <p className="mt-3 max-w-xl text-lg text-tinta/80">Elige un diseñador y escríbele directamente. Te responderá en cuanto esté disponible.</p>

      <div className="mt-10">
        {!supabase ? <SetupNotice compact feature="el chat con diseñadores" /> :
          error ? <Alert>{error}</Alert> :
          list === null ? <div className="grid place-items-center py-16"><Spinner label="Buscando diseñadores" /></div> :
          list.length === 0 ? <Empty title="Aún no hay diseñadores activos">El administrador debe asignar el rol de diseñador a los miembros del equipo.</Empty> : (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((p, i) => (
                <li key={p.id} className={`card flex flex-col p-6 ${i % 2 ? 'rotate-[0.6deg]' : '-rotate-[0.6deg]'}`}>
                  <div className="flex items-center gap-4">
                    <Avatar name={p.full_name} url={p.avatar_url} size={72} />
                    <div>
                      <h2 className="text-xl font-black uppercase italic leading-none">{p.full_name || 'Diseñador KREA'}</h2>
                      <p className="mt-2 flex items-center gap-2 text-sm font-bold">
                        <span className={`size-2.5 rounded-full ${AVAILABILITY[p.availability].dot}`} aria-hidden="true" />
                        {AVAILABILITY[p.availability].label}
                      </p>
                    </div>
                  </div>
                  {p.bio && <p className="mt-4 text-sm text-tinta/80">{p.bio}</p>}
                  {p.specialties.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-1.5">{p.specialties.map((s) => <li key={s} className="rounded-full bg-rosa px-3 py-1 text-xs font-bold text-krea-deep">{s}</li>)}</ul>
                  )}
                  <button onClick={() => chat(p.id)} disabled={busy === p.id} className="btn btn-primary mt-6">
                    <MessageCircle className="size-5" aria-hidden="true" /> {busy === p.id ? 'Abriendo chat…' : 'Escribirle'}
                  </button>
                </li>
              ))}
            </ul>
          )}
      </div>
    </div>
  )
}
