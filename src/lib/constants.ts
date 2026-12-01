import type { Availability, BusinessType, QuoteStatus, RequestStatus, Role, TemplateCategory } from './types'

export const SLOGAN = 'TU NEGOCIO TIENE SABOR. NOSOTROS LE DAMOS IDENTIDAD.'

export const BUSINESS_TYPES: Record<BusinessType, string> = {
  restaurante: 'Restaurante',
  cafeteria: 'Cafetería',
  heladeria: 'Heladería',
  panaderia_pasteleria: 'Panadería o pastelería',
  comidas_rapidas: 'Comidas rápidas',
  bar_gastrobar: 'Bar o gastrobar',
  emprendimiento_alimentos: 'Emprendimiento de alimentos y bebidas',
  marca_producto: 'Marca de producto gastronómico',
}

export const REQUEST_STATUS: Record<RequestStatus, { label: string; step: number; tone: 'rosa' | 'rojo' | 'tinta' | 'blanco' }> = {
  recibida: { label: 'Solicitud recibida', step: 1, tone: 'rosa' },
  en_revision: { label: 'En revisión', step: 2, tone: 'rosa' },
  cotizacion_enviada: { label: 'Cotización enviada', step: 3, tone: 'rojo' },
  esperando_aprobacion: { label: 'Esperando aprobación', step: 4, tone: 'rojo' },
  en_desarrollo: { label: 'Proyecto en desarrollo', step: 5, tone: 'rojo' },
  revision_cliente: { label: 'En revisión del cliente', step: 6, tone: 'rojo' },
  finalizado: { label: 'Finalizado', step: 7, tone: 'tinta' },
  cancelado: { label: 'Cancelado', step: 0, tone: 'blanco' },
}
export const STATUS_FLOW: RequestStatus[] = [
  'recibida', 'en_revision', 'cotizacion_enviada', 'esperando_aprobacion',
  'en_desarrollo', 'revision_cliente', 'finalizado',
]

export const QUOTE_STATUS: Record<QuoteStatus, string> = {
  enviada: 'Pendiente de respuesta',
  aceptada: 'Aceptada',
  rechazada: 'Rechazada',
  cambios_solicitados: 'Cambios solicitados',
  reemplazada: 'Reemplazada por una nueva',
}

export const AVAILABILITY: Record<Availability, { label: string; dot: string }> = {
  disponible: { label: 'Disponible', dot: 'bg-emerald-500' },
  ocupado: { label: 'Ocupado', dot: 'bg-amber-500' },
  ausente: { label: 'Ausente', dot: 'bg-tinta/40' },
}

export const ROLES: Record<Role, string> = { client: 'Cliente', designer: 'Diseñador', admin: 'Administrador' }

export const TEMPLATE_CATEGORIES: Record<TemplateCategory, string> = {
  historias_instagram: 'Historias de Instagram',
  publicaciones: 'Publicaciones',
  promociones: 'Promociones',
  menus: 'Menús',
  estados_whatsapp: 'Estados de WhatsApp',
  lanzamientos: 'Lanzamientos',
  fechas_especiales: 'Fechas especiales',
  publicidad_productos: 'Publicidad de productos',
}

export const VISUAL_STYLES = [
  'Divertido y colorido', 'Minimalista y limpio', 'Artesanal y cálido', 'Urbano y atrevido',
  'Elegante y gourmet', 'Retro / vintage', 'Natural y orgánico', 'Aún no lo sé',
]

export const BUDGETS = [
  'Menos de $300.000', '$300.000 – $800.000', '$800.000 – $1.500.000',
  '$1.500.000 – $3.000.000', 'Más de $3.000.000', 'Prefiero que me asesoren',
]

/** Servicios por defecto (idénticos a supabase/seed.sql). Se usan para el
 *  contenido público si la base de datos aún no está conectada. */
export const DEFAULT_SERVICES = [
  { slug: 'logotipo', name: 'Diseño de logotipo', description: 'Un logo con sabor propio, pensado para tu fachada, empaques y redes.', icon: 'pen-tool' },
  { slug: 'identidad-visual', name: 'Identidad visual', description: 'Colores, tipografías y elementos que hacen tu marca reconocible.', icon: 'palette' },
  { slug: 'manual-marca', name: 'Manual de marca', description: 'Las reglas de tu marca para que todo se vea coherente siempre.', icon: 'book-open' },
  { slug: 'menus', name: 'Menús físicos y digitales', description: 'Cartas que abren el apetito: claras, bonitas y fáciles de leer.', icon: 'utensils' },
  { slug: 'menu-qr', name: 'Menús QR', description: 'Tu carta en el celular del cliente, lista para escanear en la mesa.', icon: 'qr-code' },
  { slug: 'redes-sociales', name: 'Piezas para redes sociales', description: 'Posts e historias que hacen que la gente quiera pedir ya.', icon: 'instagram' },
  { slug: 'flyers', name: 'Flyers y publicidad', description: 'Volantes y avisos impresos o digitales que se hacen notar.', icon: 'megaphone' },
  { slug: 'promociones', name: 'Promociones y lanzamientos', description: 'Campañas para nuevos productos, combos y temporadas.', icon: 'rocket' },
  { slug: 'domicilios', name: 'Piezas para domicilios', description: 'Stickers, empaques y tarjetas para que tu pedido llegue con marca.', icon: 'bike' },
  { slug: 'carta-bebidas', name: 'Cartas de bebidas', description: 'Cartas de cócteles, cafés y bebidas con personalidad.', icon: 'wine' },
]

/**
 * Fotografías gastronómicas de la página pública (Unsplash, licencia libre).
 * Reemplázalas por fotos propias en /public/fotos/ cuando las tengas.
 * Si alguna no carga, el componente <FoodPhoto> muestra una ilustración.
 */
const u = (id: string, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`
export const PHOTOS = {
  burger: u('photo-1568901346375-23c9450c58cd'),
  pizza: u('photo-1513104890138-7c749659a591'),
  coffee: u('photo-1509042239860-f550ce710b93'),
  icecream: u('photo-1497034825429-c343d7c6a68f'),
  croissant: u('photo-1555507036-ab1f4038808a'),
  cocktail: u('photo-1514362545857-3bc16c4c7d1b'),
  plate: u('photo-1504674900247-0877df9cc836'),
}
