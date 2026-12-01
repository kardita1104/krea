import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthLayout } from './AuthLayout'
import { errorMessage, supabase } from '../../lib/supabase'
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
    if (!supabase) return
    const f = new FormData(e.currentTarget)
    setBusy(true); setError('')
    const { data, error } = await supabase.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) })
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
