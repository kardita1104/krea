import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import type { Template, TemplateCategory } from '../../lib/types'

/** Muestras de estilo que se ven mientras el equipo sube las plantillas reales.
 *  Se marcan claramente como "Muestra" y no tienen descarga. */
export const SAMPLE_TEMPLATES: Template[] = ([
  ['Historia “Nuevo en la carta”', 'historias_instagram', '1080x1920', ['lanzamiento', 'producto']],
  ['Post combo del día', 'publicaciones', '1080x1080', ['combo', 'almuerzo']],
  ['Promo 2x1 jueves', 'promociones', '1080x1350', ['2x1', 'descuento']],
  ['Menú de cafetería', 'menus', 'A4', ['café', 'carta']],
  ['Estado “Hoy abrimos hasta tarde”', 'estados_whatsapp', '1080x1920', ['horario']],
  ['Lanzamiento de sabor', 'lanzamientos', '1080x1350', ['helado', 'nuevo']],
  ['Día de la madre', 'fechas_especiales', '1080x1080', ['mayo', 'regalo']],
  ['Anuncio de producto empacado', 'publicidad_productos', '1080x1350', ['empaque', 'tienda']],
  ['Historia menú del día', 'historias_instagram', '1080x1920', ['almuerzo']],
  ['Carta de bebidas', 'menus', 'A4', ['bar', 'cócteles']],
  ['Promo domicilio gratis', 'promociones', '1080x1080', ['domicilios']],
  ['Navidad gastronómica', 'fechas_especiales', '1080x1350', ['diciembre']],
] as const).map(([title, category, format, tags], i) => ({
  id: `muestra-${i}`, title, category: category as TemplateCategory, format, description: 'Muestra de estilo de KREA.',
  preview_url: null, file_path: null, editable_url: null, tags: [...tags], is_published: true, created_at: '',
}))

export function useTemplates() {
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(Boolean(supabase))
  const [isSample, setIsSample] = useState(!supabase)

  useEffect(() => {
    if (!supabase) { setTemplates(SAMPLE_TEMPLATES); return }
    supabase.from('templates').select('*').eq('is_published', true).order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error || !data || data.length === 0) { setTemplates(SAMPLE_TEMPLATES); setIsSample(true) }
        else { setTemplates(data as Template[]); setIsSample(false) }
        setLoading(false)
      })
  }, [])

  return { templates, loading, isSample }
}
