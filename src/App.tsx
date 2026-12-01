import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, MemoryRouter, Route, Routes, useLocation, Link } from 'react-router-dom'

// Para vistas previas embebidas (sin control de la URL) se compila con VITE_ROUTER=memory
const Router = import.meta.env.VITE_ROUTER === 'memory' ? MemoryRouter : BrowserRouter
import { AuthProvider } from './auth/AuthProvider'
import { RequireRole } from './auth/RequireRole'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { DoodleDefs } from './components/brand/Doodles'
import { Spinner } from './components/ui/Spinner'
import { isSupabaseConfigured } from './lib/supabase'
import Home from './pages/public/Home'

const Templates = lazy(() => import('./pages/public/Templates'))
const Login = lazy(() => import('./pages/public/Login'))
const Register = lazy(() => import('./pages/public/Register'))
const RequestForm = lazy(() => import('./pages/public/RequestForm'))
const Designers = lazy(() => import('./pages/public/Designers'))
const ProjectDetail = lazy(() => import('./pages/app/ProjectDetail'))
const Messages = lazy(() => import('./pages/app/Messages'))
const Profile = lazy(() => import('./pages/app/Profile'))
const Client = lazy(() => import('./pages/app/ClientDashboard').then((m) => ({ default: m.ClientProjects })))
const ClientQuotes = lazy(() => import('./pages/app/ClientDashboard').then((m) => ({ default: m.ClientQuotes })))
const ClientFiles = lazy(() => import('./pages/app/ClientDashboard').then((m) => ({ default: m.ClientFiles })))
const DesignerRequests = lazy(() => import('./pages/designer/DesignerDashboard').then((m) => ({ default: m.DesignerRequests })))
const DesignerProjects = lazy(() => import('./pages/designer/DesignerDashboard').then((m) => ({ default: m.DesignerProjects })))
const admin = () => import('./pages/admin/Admin')
const AdminHome = lazy(() => admin().then((m) => ({ default: m.AdminHome })))
const AdminUsers = lazy(() => admin().then((m) => ({ default: m.AdminUsers })))
const AdminRequests = lazy(() => admin().then((m) => ({ default: m.AdminRequests })))
const AdminQuotes = lazy(() => admin().then((m) => ({ default: m.AdminQuotes })))
const AdminTemplates = lazy(() => admin().then((m) => ({ default: m.AdminTemplates })))
const AdminServices = lazy(() => admin().then((m) => ({ default: m.AdminServices })))
const AdminContact = lazy(() => admin().then((m) => ({ default: m.AdminContact })))

/** Desplaza a #ancla o al inicio al cambiar de ruta */
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 60)
      return () => clearTimeout(t)
    }
    window.scrollTo({ top: 0 })
  }, [pathname, hash])
  return null
}

function PublicChrome({ children, footer = true }: { children: React.ReactNode; footer?: boolean }) {
  return (<><main id="contenido">{children}</main>{footer && <Footer />}</>)
}

function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="display text-[8rem] leading-none text-krea">404</h1>
      <p className="mt-4 text-xl font-bold">Este plato no está en la carta.</p>
      <Link to="/" className="btn btn-primary mt-8">Volver al inicio</Link>
    </div>
  )
}

const app = (el: React.ReactNode, roles?: ('client' | 'designer' | 'admin')[]) => <RequireRole roles={roles}>{el}</RequireRole>

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <DoodleDefs />
        <ScrollManager />
        {!isSupabaseConfigured && (
          <p className="bg-tinta px-4 py-2 text-center text-xs font-bold text-white" role="note">
            Modo vista previa: Supabase aún no está conectado. Registro, chat, cotizaciones y paneles se activan al configurarlo (ver README).
          </p>
        )}
        <Header />
        <Suspense fallback={<div className="grid min-h-[60vh] place-items-center"><Spinner /></div>}>
          <Routes>
            <Route path="/" element={<PublicChrome><Home /></PublicChrome>} />
            <Route path="/plantillas" element={<PublicChrome><Templates /></PublicChrome>} />
            <Route path="/solicitar" element={<PublicChrome><RequestForm /></PublicChrome>} />
            <Route path="/disenadores" element={<PublicChrome><Designers /></PublicChrome>} />
            <Route path="/ingresar" element={<PublicChrome footer={false}><Login /></PublicChrome>} />
            <Route path="/registro" element={<PublicChrome footer={false}><Register /></PublicChrome>} />

            <Route path="/cliente" element={app(<Client />, ['client'])} />
            <Route path="/cliente/cotizaciones" element={app(<ClientQuotes />, ['client'])} />
            <Route path="/cliente/archivos" element={app(<ClientFiles />, ['client'])} />

            <Route path="/disenador" element={app(<DesignerRequests />, ['designer', 'admin'])} />
            <Route path="/disenador/proyectos" element={app(<DesignerProjects />, ['designer', 'admin'])} />

            <Route path="/admin" element={app(<AdminHome />, ['admin'])} />
            <Route path="/admin/usuarios" element={app(<AdminUsers />, ['admin'])} />
            <Route path="/admin/solicitudes" element={app(<AdminRequests />, ['admin'])} />
            <Route path="/admin/cotizaciones" element={app(<AdminQuotes />, ['admin'])} />
            <Route path="/admin/plantillas" element={app(<AdminTemplates />, ['admin'])} />
            <Route path="/admin/servicios" element={app(<AdminServices />, ['admin'])} />
            <Route path="/admin/contacto" element={app(<AdminContact />, ['admin'])} />

            <Route path="/proyectos/:id" element={app(<ProjectDetail />)} />
            <Route path="/mensajes" element={app(<Messages />)} />
            <Route path="/mensajes/:id" element={app(<Messages />)} />
            <Route path="/perfil" element={app(<Profile />)} />

            <Route path="*" element={<PublicChrome><NotFound /></PublicChrome>} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </Router>
  )
}
