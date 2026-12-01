import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthLayout } from './AuthLayout'
import { errorMessage, supabase } from '../../lib/supabase'
import { Alert } from '../../components/ui/Alert'
import { SetupNotice } from '../../components/layout/SetupNotice'

export default function Register() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!supabase) return
    const f = new FormData(e.currentTarget)
    const password = String(f.get('password'))
    if (password.length < 8) { setError('La contraseña debe tener al menos 8 caracteres.'); return }
    setBusy(true); setError('')
    const { data, error } = await supabase.auth.signUp({
      email: String(f.get('email')), password,
      options: {
        data: { full_name: String(f.get('full_name')), business_name: String(f.get('business_name') || ''), phone: String(f.get('phone') || '') },
        emailRedirectTo: `${location.origin}${params.get('volver') || '/cliente'}`,
      },
    })
    setBusy(false)
    if (error) { setError(errorMessage(error)); return }
    if (data.session) navigate(params.get('volver') || '/cliente', { replace: true })
    else setDone(true) // confirmación por correo activada en Supabase
  }

  return (
    <AuthLayout title={<>Crea tu <span className="text-krea">cuenta</span></>} subtitle="Es gratis. Con tu cuenta puedes solicitar diseños, chatear con diseñadores y aprobar cotizaciones.">
      {!supabase ? <SetupNotice compact feature="el registro" /> : done ? (
        <Alert kind="ok">¡Listo! Revisa tu correo y confirma tu cuenta para entrar.</Alert>
      ) : (
        <form onSubmit={submit} className="grid gap-4">
          <div><label className="field-label" htmlFor="r-name">Tu nombre</label><input id="r-name" name="full_name" required autoComplete="name" className="field" /></div>
          <div><label className="field-label" htmlFor="r-biz">Nombre de tu negocio <span className="font-medium text-tinta/60">(opcional)</span></label><input id="r-biz" name="business_name" autoComplete="organization" className="field" /></div>
          <div><label className="field-label" htmlFor="r-phone">Celular / WhatsApp <span className="font-medium text-tinta/60">(opcional)</span></label><input id="r-phone" name="phone" type="tel" autoComplete="tel" className="field" /></div>
          <div><label className="field-label" htmlFor="r-email">Correo</label><input id="r-email" name="email" type="email" required autoComplete="email" className="field" /></div>
          <div>
            <label className="field-label" htmlFor="r-pass">Contraseña</label>
            <input id="r-pass" name="password" type="password" required minLength={8} autoComplete="new-password" className="field" aria-describedby="r-pass-hint" />
            <p id="r-pass-hint" className="field-hint">Mínimo 8 caracteres.</p>
          </div>
          {error && <Alert>{error}</Alert>}
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Creando cuenta…' : 'Registrarme'}</button>
          <p className="text-center text-sm">¿Ya tienes cuenta? <Link to="/ingresar" className="font-bold text-krea-deep underline">Inicia sesión</Link></p>
        </form>
      )}
    </AuthLayout>
  )
}
