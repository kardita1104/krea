import { useCallback, useEffect, useState } from 'react'
import { Download, FileText, Upload } from 'lucide-react'
import { db, errorMessage, signedUrl, uploadPrivate } from '../../lib/supabase'
import type { RequestFile } from '../../lib/types'
import { bytes, dateShort } from '../../lib/format'
import { useAuth } from '../../auth/AuthProvider'
import { Alert } from '../ui/Alert'

const KIND = { referencia: 'Referencia', entregable: 'Entregable', chat: 'Del chat' }

export function FilesPanel({ requestId }: { requestId: string }) {
  const { profile } = useAuth()
  const [files, setFiles] = useState<RequestFile[]>([])
  const [thumbs, setThumbs] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { data } = await db().from('request_files').select('*').eq('request_id', requestId).order('created_at', { ascending: false })
    const list = (data as RequestFile[]) ?? []
    setFiles(list)
    const images = list.filter((f) => f.mime_type?.startsWith('image/'))
    if (images.length) {
      const { data: urls } = await db().storage.from('krea-files').createSignedUrls(images.map((f) => f.storage_path), 3600)
      setThumbs(Object.fromEntries((urls ?? []).map((u) => [u.path, u.signedUrl])))
    }
  }, [requestId])
  useEffect(() => { void load() }, [load])

  async function upload(list: FileList | null) {
    if (!list || !profile) return
    setBusy(true); setError('')
    try {
      for (const f of Array.from(list)) {
        const path = await uploadPrivate('requests', requestId, f)
        const { error } = await db().from('request_files').insert({
          request_id: requestId, uploaded_by: profile.id, storage_path: path, file_name: f.name, mime_type: f.type, size_bytes: f.size,
          kind: profile.role === 'client' ? 'referencia' : 'entregable',
        })
        if (error) throw error
      }
      await load()
    } catch (e) { setError(errorMessage(e)) } finally { setBusy(false) }
  }

  async function open(f: RequestFile) {
    try { window.open(await signedUrl(f.storage_path), '_blank', 'noopener') } catch (e) { setError(errorMessage(e)) }
  }

  return (
    <section aria-labelledby="files-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="files-title" className="text-xl font-black uppercase italic">Archivos compartidos</h2>
        <label className="btn btn-ghost btn-sm">
          <Upload className="size-4" aria-hidden="true" /> {busy ? 'Subiendo…' : profile?.role === 'client' ? 'Subir referencia' : 'Subir entregable'}
          <input type="file" multiple className="sr-only" onChange={(e) => { void upload(e.target.files); e.target.value = '' }} disabled={busy} />
        </label>
      </div>
      {error && <div className="mt-3"><Alert>{error}</Alert></div>}
      {files.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-rosa-50 p-4 text-sm text-tinta/75">Todavía no hay archivos. Aquí aparecerán las referencias y los diseños entregados.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {files.map((f) => (
            <li key={f.id}>
              <button onClick={() => open(f)} className="group block w-full overflow-hidden rounded-2xl border-2 border-rosa-50 text-left hover:border-krea">
                {thumbs[f.storage_path] ? (
                  <img src={thumbs[f.storage_path]} alt={f.file_name} className="aspect-square w-full object-cover" />
                ) : (
                  <span className="grid aspect-square w-full place-items-center bg-rosa-50 text-krea"><FileText className="size-10" aria-hidden="true" /></span>
                )}
                <span className="block p-2">
                  <span className="block truncate text-xs font-bold">{f.file_name}</span>
                  <span className="flex items-center justify-between text-[11px] text-tinta/60">
                    <span>{KIND[f.kind]} · {bytes(f.size_bytes) || dateShort(f.created_at)}</span>
                    <Download className="size-3.5" aria-hidden="true" />
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
