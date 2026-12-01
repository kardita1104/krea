import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import type { Template } from '../../lib/types'

export { SAMPLE_TEMPLATES } from '../../lib/sampleTemplates'
import { SAMPLE_TEMPLATES } from '../../lib/sampleTemplates'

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
