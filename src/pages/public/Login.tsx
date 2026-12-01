import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthLayout } from './AuthLayout'
import { errorMessage, isDemo, supabase } from '../../lib/supabase'
import { DEMO_ACCOUNTS } from '../../lib/demo'
import { Alert } from '../../components/ui/Alert'
import { SetupNotice } from '../../components/layout/SetupNotice'
import { homeForRole } from '../../auth/AuthProvider'

export default function Login() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    await enter(String(f.get('email')), String(f.get('password')))
  }

  async function enter(email: string, password: string) {
    if (!supabase) return
    setBusy(true); setError('')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) { setError(error.message === 'Invalid login credentials' ? 'Correo o contraseña incorrectos.' : errorMessage(error)); return }
    const { data: p } = await supabase.from('profiles').select('role').eq('id', data.user.id).maybeSingle()
    navigate(params.get('volver') || homeForRole(p?.role), { replace: true })
  }

  async function reset() {
    if (!supabase) return
    const email = (document.getElementById('l-email') as HTMLInputElement).value
    if (!email) { setError('Escribe tu correo arriba y vuelve a tocar “¿Olvidaste tu contraseña?”.'); return }
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/cliente/perfil` })
    if (error) setError(errorMessage(error)); else setInfo('Te enviamos un correo para restablecer tu contraseña.')
  }

  return (
    <AuthLayout title={<>Hola <span className="text-krea">de nuevo</span></>} subtitle="Entra para ver tus proyectos, conversaciones y cotizaciones.">
      {!supabase ? <SetupNotice compact feature="el inicio de sesión" /> : (
        <form onSubmit={submit} className="grid gap-4">
          {isDemo && (
            <fieldset className="rounded-[24px] bg-rosa-50 p-4">
              <legend className="sr-only">Cuentas de demostración</legend>
              <p className="text-sm font-extrabold text-krea-deep">Entra con una cuenta de ejemplo</p>
              <div className="mt-3 grid gap-2">
                {DEMO_ACCOUNTS.map((a) => (
                  <button key={a.id} type="button" disabled={busy} onClick={() => enter(a.email, 'demo')}
                    className="flex min-h-12 items-center justify-between gap-3 rounded-2xl border-2 border-rosa bg-white px-4 py-2 text-left transition hover:border-krea">
                    <span><span className="block font-black uppercase italic">{a.label}</span><span className="text-xs text-tinta/70">{a.who}</span></span>
                    <span className="text-sm font-bold text-krea-deep">Entrar →</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <div><label className="field-label" htmlFor="l-email">Correo</label><input id="l-email" name="email" type="email" required autoComplete="email" className="field" /></div>
          <div><label className="field-label" htmlFor="l-pass">Contraseña</label><input id="l-pass" name="password" type="password" required autoComplete="current-password" className="field" /></div>
          {error && <Alert>{error}</Alert>}
          {info && <Alert kind="ok">{info}</Alert>}
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Entrando…' : 'Iniciar sesión'}</button>
          <button type="button" onClick={reset} className="text-sm font-bold text-krea-deep underline">¿Olvidaste tu contraseña?</button>
          <p className="text-center text-sm">¿No tienes cuenta? <Link to={`/registro${params.get('volver') ? `?volver=${encodeURIComponent(params.get('volver')!)}` : ''}`} className="font-bold text-krea-deep underline">Regístrate gratis</Link></p>
        </form>
      )}
    </AuthLayout>
  )
}
