import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth, homeForRole } from './AuthProvider'
import type { Role } from '../lib/types'
import { isSupabaseConfigured } from '../lib/supabase'
import { SetupNotice } from '../components/layout/SetupNotice'
import { Spinner } from '../components/ui/Spinner'

export function RequireRole({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { session, profile, loading } = useAuth()
  const location = useLocation()

  if (!isSupabaseConfigured) return <SetupNotice feature="los paneles, el chat y las cotizaciones" />
  if (loading || (session && !profile)) return <div className="grid min-h-[60vh] place-items-center"><Spinner label="Cargando tu espacio" /></div>
  if (!session) return <Navigate to={`/ingresar?volver=${encodeURIComponent(location.pathname + location.search)}`} replace />
  if (roles && profile && !roles.includes(profile.role)) return <Navigate to={homeForRole(profile.role)} replace />
  return <>{children}</>
}
