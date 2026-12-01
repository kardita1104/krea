import { useState, type FormEvent } from 'react'
import { Camera } from 'lucide-react'
import { useAuth } from '../../auth/AuthProvider'
import { BUCKET_AVATARS, db, errorMessage, uploadPublic } from '../../lib/supabase'
import { AVAILABILITY, ROLES } from '../../lib/constants'
import type { Availability } from '../../lib/types'
import { AppShell, PageTitle } from '../../components/app/AppShell'
import { Avatar } from '../../components/ui/Avatar'
import { Alert } from '../../components/ui/Alert'

export default function Profile() {
  const { profile, refreshProfile, signOut } = useAuth()
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  if (!profile) return null
  const staff = profile.role !== 'client'

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setBusy(true); setMsg(null)
    const patch: Record<string, unknown> = {
      full_name: String(f.get('full_name')), phone: String(f.get('phone') || '') || null,
      business_name: String(f.get('business_name') || '') || null,
    }
    if (staff) {
      patch.bio = String(f.get('bio') || '') || null
      patch.availability = f.get('availability')
      patch.specialties = String(f.get('specialties') || '').split(',').map((s) => s.trim()).filter(Boolean)
    }
    const { error } = await db().from('profiles').update(patch).eq('id', profile!.id)
    setBusy(false)
    if (error) setMsg({ kind: 'error', text: errorMessage(error) })
    else { setMsg({ kind: 'ok', text: 'Perfil actualizado.' }); void refreshProfile() }
  }

  async function avatar(file: File | undefined) {
    if (!file) return
    try {
      const { publicUrl } = await uploadPublic(BUCKET_AVATARS, profile!.id, file)
      const { error } = await db().from('profiles').update({ avatar_url: publicUrl }).eq('id', profile!.id)
      if (error) throw error
      void refreshProfile()
    } catch (e) { setMsg({ kind: 'error', text: errorMessage(e) }) }
  }

  async function password(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const pass = String(f.get('password'))
    if (pass.length < 8) { setMsg({ kind: 'error', text: 'La contraseña debe tener al menos 8 caracteres.' }); return }
    const { error } = await db().auth.updateUser({ password: pass })
    setMsg(error ? { kind: 'error', text: errorMessage(error) } : { kind: 'ok', text: 'Contraseña actualizada.' })
    if (!error) e.currentTarget.reset()
  }

  return (
    <AppShell>
      <PageTitle kicker={ROLES[profile.role].toLowerCase()} title={<>Mi <span className="text-krea">perfil</span></>} />
      {msg && <div className="mb-6"><Alert kind={msg.kind}>{msg.text}</Alert></div>}
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <form onSubmit={save} className="card grid gap-4 p-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar name={profile.full_name} url={profile.avatar_url} size={88} />
              <label className="absolute -bottom-1 -right-1 grid size-10 cursor-pointer place-items-center rounded-full border-4 border-white bg-krea text-white" aria-label="Cambiar foto">
                <Camera className="size-4" aria-hidden="true" />
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => void avatar(e.target.files?.[0])} />
              </label>
            </div>
            <p className="text-sm text-tinta/70">{staff ? 'Tu foto y nombre son lo que ven los clientes en el chat.' : 'Así te verá tu diseñador.'}</p>
          </div>
          <div><label className="field-label" htmlFor="p-name">Nombre</label><input id="p-name" name="full_name" required defaultValue={profile.full_name} className="field" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="field-label" htmlFor="p-phone">Celular / WhatsApp</label><input id="p-phone" name="phone" type="tel" defaultValue={profile.phone ?? ''} className="field" /></div>
            <div><label className="field-label" htmlFor="p-biz">{staff ? 'Estudio / marca personal' : 'Nombre del negocio'}</label><input id="p-biz" name="business_name" defaultValue={profile.business_name ?? ''} className="field" /></div>
          </div>
          {staff && (
            <>
              <div><label className="field-label" htmlFor="p-av">Disponibilidad</label>
                <select id="p-av" name="availability" defaultValue={profile.availability} className="field">
                  {(Object.keys(AVAILABILITY) as Availability[]).map((a) => <option key={a} value={a}>{AVAILABILITY[a].label}</option>)}
                </select></div>
              <div><label className="field-label" htmlFor="p-bio">Sobre ti</label><textarea id="p-bio" name="bio" rows={3} defaultValue={profile.bio ?? ''} className="field" /></div>
              <div><label className="field-label" htmlFor="p-sp">Especialidades</label><input id="p-sp" name="specialties" defaultValue={profile.specialties.join(', ')} className="field" aria-describedby="p-sp-h" />
                <p id="p-sp-h" className="field-hint">Separadas por comas. Ej: logotipos, menús, redes sociales</p></div>
            </>
          )}
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Guardando…' : 'Guardar cambios'}</button>
        </form>

        <div className="grid content-start gap-6">
          <form onSubmit={password} className="card grid gap-4 p-6">
            <h2 className="text-xl font-black uppercase italic">Cambiar contraseña</h2>
            <div><label className="field-label" htmlFor="p-pass">Nueva contraseña</label><input id="p-pass" name="password" type="password" minLength={8} autoComplete="new-password" required className="field" /></div>
            <button className="btn btn-ghost">Actualizar contraseña</button>
          </form>
          <button onClick={signOut} className="btn border-2 border-gris text-tinta hover:bg-gris">Cerrar sesión</button>
        </div>
      </div>
    </AppShell>
  )
}
