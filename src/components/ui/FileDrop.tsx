import { useRef, useState } from 'react'
import { ImagePlus, X, FileText } from 'lucide-react'
import { bytes } from '../../lib/format'

const MAX = 15 * 1024 * 1024

export function FileDrop({ files, onChange, id = 'archivos', label = 'Adjuntar imágenes y referencias' }: {
  files: File[]; onChange: (f: File[]) => void; id?: string; label?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  const [drag, setDrag] = useState(false)
  const [error, setError] = useState('')

  function add(list: FileList | null) {
    if (!list) return
    const incoming = Array.from(list)
    const tooBig = incoming.filter((f) => f.size > MAX)
    setError(tooBig.length ? `Estos archivos superan 15 MB: ${tooBig.map((f) => f.name).join(', ')}` : '')
    onChange([...files, ...incoming.filter((f) => f.size <= MAX)].slice(0, 10))
  }

  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files) }}
        className={`flex flex-col items-center rounded-[24px] border-[3px] border-dashed px-4 py-8 text-center transition ${drag ? 'border-krea bg-rosa' : 'border-rosa bg-rosa-50'}`}
      >
        <ImagePlus className="size-10 text-krea" aria-hidden="true" />
        <p className="mt-2 font-bold">Arrastra aquí tus fotos, logos o referencias</p>
        <p className="text-sm text-tinta/70">JPG, PNG, PDF · hasta 15 MB · máx. 10 archivos</p>
        <button type="button" className="btn btn-ghost btn-sm mt-4" onClick={() => input.current?.click()}>Elegir archivos</button>
        <input ref={input} id={id} type="file" multiple accept="image/*,application/pdf" className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = '' }} />
      </div>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-krea-deep">{error}</p>}
      {files.length > 0 && (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {files.map((f, i) => (
            <li key={i} className="flex items-center gap-3 rounded-2xl bg-gris p-2 pr-3">
              {f.type.startsWith('image/') ? (
                <img src={URL.createObjectURL(f)} alt="" className="size-12 rounded-xl object-cover" />
              ) : (
                <span className="grid size-12 place-items-center rounded-xl bg-rosa text-krea-deep"><FileText className="size-6" aria-hidden="true" /></span>
              )}
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{f.name}</span><span className="text-xs text-tinta/60">{bytes(f.size)}</span></span>
              <button type="button" onClick={() => onChange(files.filter((_, j) => j !== i))} className="grid size-10 place-items-center rounded-full hover:bg-rosa" aria-label={`Quitar ${f.name}`}><X className="size-4" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
