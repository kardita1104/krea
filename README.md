# KREA — Estudio creativo para negocios gastronómicos

> **TU NEGOCIO TIENE SABOR. NOSOTROS LE DAMOS IDENTIDAD.**

Plataforma que conecta restaurantes, cafeterías, heladerías, panaderías, comidas rápidas, bares y marcas de alimentos con **diseñadores reales** del equipo KREA: solicitudes, chat privado, cotizaciones y seguimiento de proyectos.

**Stack:** React 19 + TypeScript + Tailwind CSS 4 (Vite) · Supabase (Auth, Postgres con RLS, Storage, Realtime).

---

## Qué funciona hoy y qué falta activar

| Funcionalidad | Estado |
|---|---|
| Página pública (hero, servicios, cómo funciona, sectores, plantillas, contacto) | ✅ Funciona sin configuración |
| Biblioteca de plantillas con buscador y filtros | ✅ Muestra **muestras de estilo** hasta que el admin publique plantillas reales |
| Registro, inicio de sesión, recuperar contraseña | 🔌 Requiere Supabase |
| Roles y permisos (cliente / diseñador / admin) | 🔌 Requiere Supabase (RLS + triggers ya escritos y probados) |
| Formulario de solicitud con archivos | 🔌 Requiere Supabase |
| Chat en tiempo real con adjuntos, “visto”, bandeja con no leídos | 🔌 Requiere Supabase |
| Cotizaciones (enviar, aceptar, rechazar, pedir cambios) | 🔌 Requiere Supabase |
| Paneles de cliente, diseñador y administrador | 🔌 Requiere Supabase |
| Formulario de contacto | 🔌 Requiere Supabase |
| Notificaciones por correo / WhatsApp cuando llega un mensaje | ❌ No incluido (ver “Siguientes pasos”) |
| Pagos en línea del anticipo | ❌ No incluido |

Sin Supabase, la app funciona en **modo demostración** con datos de ejemplo (ver abajo).

---

## Modo demostración (para presentar el prototipo)

Si no hay credenciales de Supabase, KREA arranca en **modo demostración**: todas las pantallas funcionan con
**datos de ejemplo** guardados solo en tu navegador (localStorage). Nada se envía a ningún servidor.

- En **Iniciar sesión** hay botones para entrar como **Cliente**, **Diseñadora** o **Administrador**.
- Puedes enviar solicitudes, chatear, adjuntar imágenes, aceptar cotizaciones y cambiar estados.
- **Reiniciar demo** (en el pie de página) vuelve a los datos de ejemplo.
- Para desactivarlo y ver los avisos de configuración: `VITE_DEMO=off` en `.env.local`.
- Cuando conectes Supabase, el modo demo se desactiva solo.

## Ejecutar en local

```bash
npm install
npm run dev
```

Abre http://localhost:5173

## Activar Supabase (≈10 minutos)

1. Crea un proyecto en https://supabase.com.
2. En **SQL Editor**, ejecuta en orden:
   - `supabase/migrations/20261201000000_krea_init.sql` (tablas, RLS, funciones, buckets, realtime)
   - `supabase/seed.sql` (los 10 servicios)
3. Copia `.env.example` a `.env.local` y completa con **Project Settings → API**:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
4. En **Authentication → URL Configuration** agrega tu dominio (y `http://localhost:5173`) a *Redirect URLs*.
5. Reinicia `npm run dev`.

### Crear el primer administrador
Regístrate en la app y luego en el SQL Editor:
```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'tu-correo@ejemplo.com');
```
Desde **Admin → Usuarios** podrás convertir a otros usuarios en diseñadores.
Nadie puede cambiarse el rol a sí mismo (lo bloquea un trigger en la base de datos).

---

## Cómo fluye un proyecto

1. **Cliente** llena `/solicitar` → `design_requests` en estado *Solicitud recibida* (+ archivos en Storage).
2. **Diseñador** la ve en tiempo real en `/disenador` → “Tomar y contactar” la asigna, pasa a *En revisión* y abre el chat.
3. Desde el chat o el proyecto, el diseñador envía una **cotización** → la solicitud pasa a *Esperando aprobación* y aparece como tarjeta en el chat.
4. **Cliente** acepta → *Proyecto en desarrollo* · rechaza / pide cambios → vuelve a *En revisión* con su comentario.
5. El diseñador sube entregables y avanza el estado: *En revisión del cliente* → *Finalizado*.
Cada cambio de estado queda en `request_status_history`.

## Estructura

```
supabase/
  migrations/…_krea_init.sql   esquema, RLS, funciones RPC, storage, realtime
  seed.sql                     servicios iniciales
src/
  lib/          cliente Supabase, tipos, constantes, API
  auth/         sesión, perfil y protección de rutas por rol
  components/
    brand/      logo, ilustraciones a mano (SVG), stickers, fotos
    home/       secciones de la página principal
    app/        shell de paneles, chat, cotizaciones, archivos
  pages/
    public/     inicio, plantillas, solicitud, diseñadores, ingreso, registro
    app/        panel cliente, proyecto, mensajes, perfil
    designer/   panel del diseñador
    admin/      panel administrativo
```

## Identidad visual
- Paleta: rojo `#ED2939`, rojo profundo `#C9162B`, rosa `#FFE5E8`, rosa claro `#FFF3F4`, blanco, gris `#F6F6F6`, texto `#343434` (tokens en `src/index.css`).
- Tipografía: **Montserrat** (Medium para textos, Black itálica para titulares). Caveat solo para notas “a mano”.
- Texto blanco pequeño sobre rojo usa `#C9162B` para cumplir contraste AA; `#ED2939` se usa en superficies grandes y titulares.
- **Logo:** el ícono oficial del gorro está en `src/assets/krea-icon.png` (también genera `public/favicon.png`). Para usar el logo completo oficial en el encabezado, guárdalo en `public/brand/krea-logo.png` y agrega `VITE_BRAND_LOGO=/brand/krea-logo.png` a `.env.local`.
- **Fotos:** las de la página pública vienen de Unsplash (`PHOTOS` en `src/lib/constants.ts`). Reemplázalas por fotos propias; si alguna no carga, se muestra una ilustración en su lugar.

## Despliegue
`npm run build` genera `dist/`. Sirve en Vercel, Netlify o Cloudflare Pages con **rewrite de todas las rutas a `/index.html`** (es una SPA) y las variables `VITE_SUPABASE_*` configuradas.

## Siguientes pasos sugeridos
- Notificaciones por correo al recibir mensajes/cotizaciones (Supabase Edge Function + Resend, o Database Webhooks).
- Pago del anticipo (Wompi / Mercado Pago) al aceptar una cotización.
- Eliminación de cuentas desde el admin (requiere una Edge Function con la service role key; nunca en el navegador).
