export type Role = 'client' | 'designer' | 'admin'
export type Availability = 'disponible' | 'ocupado' | 'ausente'
export type RequestStatus =
  | 'recibida' | 'en_revision' | 'cotizacion_enviada' | 'esperando_aprobacion'
  | 'en_desarrollo' | 'revision_cliente' | 'finalizado' | 'cancelado'
export type QuoteStatus = 'enviada' | 'aceptada' | 'rechazada' | 'cambios_solicitados' | 'reemplazada'
export type BusinessType =
  | 'restaurante' | 'cafeteria' | 'heladeria' | 'panaderia_pasteleria'
  | 'comidas_rapidas' | 'bar_gastrobar' | 'emprendimiento_alimentos' | 'marca_producto'
export type TemplateCategory =
  | 'historias_instagram' | 'publicaciones' | 'promociones' | 'menus'
  | 'estados_whatsapp' | 'lanzamientos' | 'fechas_especiales' | 'publicidad_productos'

export interface Profile {
  id: string
  role: Role
  full_name: string
  avatar_url: string | null
  phone: string | null
  business_name: string | null
  bio: string | null
  specialties: string[]
  availability: Availability
  created_at: string
}

export interface Service {
  id: string
  slug: string
  name: string
  description: string
  icon: string
  sort_order: number
  active: boolean
}

export interface Template {
  id: string
  title: string
  category: TemplateCategory
  format: string
  description: string
  preview_url: string | null
  file_path: string | null
  editable_url: string | null
  tags: string[]
  is_published: boolean
  created_at: string
}

export interface DesignRequest {
  id: string
  client_id: string
  designer_id: string | null
  business_name: string
  business_type: BusinessType
  products: string
  services: string[]
  has_logo: boolean
  has_identity: boolean
  visual_style: string
  budget_range: string
  description: string
  status: RequestStatus
  created_at: string
  updated_at: string
  client?: Pick<Profile, 'id' | 'full_name' | 'avatar_url' | 'phone' | 'business_name'> | null
  designer?: Pick<Profile, 'id' | 'full_name' | 'avatar_url'> | null
}

export interface RequestFile {
  id: string
  request_id: string
  uploaded_by: string | null
  storage_path: string
  file_name: string
  mime_type: string | null
  size_bytes: number | null
  kind: 'referencia' | 'entregable' | 'chat'
  created_at: string
}

export interface Conversation {
  id: string
  client_id: string
  designer_id: string
  request_id: string | null
  last_message_at: string
  created_at: string
  client?: Pick<Profile, 'id' | 'full_name' | 'avatar_url' | 'business_name'> | null
  designer?: Pick<Profile, 'id' | 'full_name' | 'avatar_url' | 'availability'> | null
  request?: Pick<DesignRequest, 'id' | 'business_name' | 'status'> | null
}

export interface Message {
  id: string
  conversation_id: string
  sender_id: string | null
  body: string
  attachment_path: string | null
  attachment_name: string | null
  attachment_mime: string | null
  quote_id: string | null
  kind: 'text' | 'system' | 'quote'
  read_at: string | null
  created_at: string
}

export interface Quote {
  id: string
  request_id: string
  conversation_id: string | null
  designer_id: string
  client_id: string
  project_name: string
  description: string
  services: string[]
  price: number
  currency: string
  delivery_days: number
  conditions: string
  status: QuoteStatus
  client_feedback: string | null
  created_at: string
  responded_at: string | null
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  business: string | null
  message: string
  handled: boolean
  created_at: string
}
