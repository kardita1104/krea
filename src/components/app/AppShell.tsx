import type { ReactNode } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { FolderOpen, Inbox, LayoutGrid, MessageCircle, Plus, Receipt, Settings, UserRound, Users, FileImage, Shapes, Mail } from 'lucide-react'
import { useAuth } from '../../auth/AuthProvider'
import { ROLES } from '../../lib/constants'
import { Avatar } from '../ui/Avatar'

type Item = { to: string; label: string; Icon: typeof Inbox; end?: boolean }

const NAV: Record<'client' | 'designer' | 'admin', Item[]> = {
  client: [
    { to: '/cliente', label: 'Proyectos', Icon: LayoutGrid, end: true },
    { to: '/mensajes', label: 'Mensajes', Icon: MessageCircle },
    { to: '/cliente/cotizaciones', label: 'Cotizaciones', Icon: Receipt },
    { to: '/cliente/archivos', label: 'Archivos', Icon: FolderOpen },
    { to: '/perfil', label: 'Perfil', Icon: UserRound },
  ],
  designer: [
    { to: '/disenador', label: 'Solicitudes', Icon: Inbox, end: true },
    { to: '/disenador/proyectos', label: 'Mis proyectos', Icon: LayoutGrid },
    { to: '/mensajes', label: 'Mensajes', Icon: MessageCircle },
    { to: '/perfil', label: 'Perfil', Icon: UserRound },
  ],
  admin: [
    { to: '/admin', label: 'Resumen', Icon: LayoutGrid, end: true },
    { to: '/admin/usuarios', label: 'Usuarios', Icon: Users },
    { to: '/admin/solicitudes', label: 'Solicitudes', Icon: Inbox },
    { to: '/admin/cotizaciones', label: 'Cotizaciones', Icon: Receipt },
    { to: '/admin/plantillas', label: 'Plantillas', Icon: FileImage },
    { to: '/admin/servicios', label: 'Servicios', Icon: Shapes },
    { to: '/admin/contacto', label: 'Contacto', Icon: Mail },
    { to: '/mensajes', label: 'Mensajes', Icon: MessageCircle },
    { to: '/perfil', label: 'Perfil', Icon: Settings },
  ],
}

export function AppShell({ children }: { children: ReactNode }) {
  const { profile } = useAuth()
  if (!profile) return null
  const items = NAV[profile.role]
  const mobile = items.slice(0, profile.role === 'admin' ? 4 : 5)

  return (
    <div className="mx-auto flex w-full max-w-7xl gap-8 px-4 pb-28 pt-6 sm:px-6 lg:pb-12">
      <aside className="sticky top-24 hidden h-fit w-60 shrink-0 lg:block">
        <div className="card p-4">
          <div className="flex items-center gap-3 border-b-2 border-rosa-50 pb-4">
            <Avatar name={profile.full_name} url={profile.avatar_url} size={44} />
            <div className="min-w-0">
              <p className="truncate font-extrabold">{profile.full_name || 'Sin nombre'}</p>
              <p className="text-xs font-bold uppercase text-krea-deep">{ROLES[profile.role]}</p>
            </div>
          </div>
          <nav aria-label="Panel" className="mt-3">
            <ul className="grid gap-1">
              {items.map(({ to, label, Icon, end }) => (
                <li key={to}>
                  <NavLink to={to} end={end} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-full px-4 text-sm font-bold transition ${isActive ? 'bg-krea text-white' : 'hover:bg-rosa-50'}`}>
                    <Icon className="size-5" aria-hidden="true" /> {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          {profile.role === 'client' && <Link to="/solicitar" className="btn btn-primary btn-sm mt-4 w-full"><Plus className="size-4" aria-hidden="true" /> Nueva solicitud</Link>}
        </div>
      </aside>

      <main id="contenido" className="min-w-0 flex-1">{children}</main>

      {/* navegación inferior móvil */}
      <nav aria-label="Panel (móvil)" className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-rosa bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <ul className="mx-auto flex max-w-lg justify-around">
          {mobile.map(({ to, label, Icon, end }) => (
            <li key={to} className="flex-1">
              <NavLink to={to} end={end} className={({ isActive }) => `flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold ${isActive ? 'text-krea-deep' : 'text-tinta/70'}`}>
                {({ isActive }) => (<><span className={`grid h-8 w-12 place-items-center rounded-full ${isActive ? 'bg-rosa' : ''}`}><Icon className="size-5" aria-hidden="true" /></span>{label}</>)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}

export function PageTitle({ kicker, title, action }: { kicker?: string; title: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {kicker && <p className="hand text-2xl text-krea-deep">{kicker}</p>}
        <h1 className="display text-[clamp(2.2rem,6vw,3.8rem)]">{title}</h1>
      </div>
      {action}
    </div>
  )
}
