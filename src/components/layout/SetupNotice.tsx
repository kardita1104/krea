import { Database } from 'lucide-react'

/** Aviso honesto cuando falta conectar Supabase. Nunca simula datos. */
export function SetupNotice({ feature, compact = false }: { feature: string; compact?: boolean }) {
  if (compact) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border-2 border-dashed border-krea/40 bg-rosa-50 p-4 text-sm" role="note">
        <Database className="mt-0.5 size-5 shrink-0 text-krea-deep" aria-hidden="true" />
        <p><strong>Falta conectar la base de datos.</strong> Para activar {feature}, configura Supabase (ver README, sección “Activar Supabase”).</p>
      </div>
    )
  }
  return (
    <div className="mx-auto my-16 max-w-xl px-4">
      <div className="card p-8 text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-rosa text-krea-deep"><Database className="size-8" aria-hidden="true" /></div>
        <h1 className="display mt-5 text-4xl text-krea">Casi listo</h1>
        <p className="mt-3 text-tinta/80">
          Para activar {feature} hay que conectar KREA a Supabase (autenticación, base de datos y archivos).
        </p>
        <ol className="mt-5 space-y-2 text-left text-sm">
          <li><strong>1.</strong> Crea un proyecto en supabase.com.</li>
          <li><strong>2.</strong> Ejecuta <code className="rounded bg-gris px-1.5">supabase/migrations/…_krea_init.sql</code> y <code className="rounded bg-gris px-1.5">supabase/seed.sql</code> en el editor SQL.</li>
          <li><strong>3.</strong> Copia <code className="rounded bg-gris px-1.5">.env.example</code> a <code className="rounded bg-gris px-1.5">.env.local</code> con tu URL y anon key.</li>
          <li><strong>4.</strong> Reinicia <code className="rounded bg-gris px-1.5">npm run dev</code>.</li>
        </ol>
      </div>
    </div>
  )
}
