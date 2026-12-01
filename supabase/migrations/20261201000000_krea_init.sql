-- =====================================================================
-- KREA · Esquema inicial
-- Estudio creativo de diseño gráfico para negocios gastronómicos.
-- Roles: client · designer · admin   (con RLS en todas las tablas)
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type public.user_role as enum ('client', 'designer', 'admin');

create type public.designer_availability as enum ('disponible', 'ocupado', 'ausente');

create type public.request_status as enum (
  'recibida',              -- Solicitud recibida
  'en_revision',           -- En revisión
  'cotizacion_enviada',    -- Cotización enviada
  'esperando_aprobacion',  -- Esperando aprobación
  'en_desarrollo',         -- Proyecto en desarrollo
  'revision_cliente',      -- En revisión del cliente
  'finalizado',            -- Finalizado
  'cancelado'
);

create type public.quote_status as enum (
  'enviada', 'aceptada', 'rechazada', 'cambios_solicitados', 'reemplazada'
);

create type public.business_type as enum (
  'restaurante', 'cafeteria', 'heladeria', 'panaderia_pasteleria',
  'comidas_rapidas', 'bar_gastrobar', 'emprendimiento_alimentos', 'marca_producto'
);

-- ---------------------------------------------------------------------
-- Perfiles
-- ---------------------------------------------------------------------
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  role          public.user_role not null default 'client',
  full_name     text not null default '',
  avatar_url    text,
  phone         text,
  business_name text,
  bio           text,
  specialties   text[] not null default '{}',
  availability  public.designer_availability not null default 'disponible',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Helpers de rol (security definer para evitar recursión en RLS)
create or replace function public.current_role_name()
returns public.user_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('designer', 'admin'))
$$;

-- Crear perfil al registrarse. El rol SIEMPRE nace como 'client';
-- solo un admin puede convertir a alguien en diseñador o admin.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, business_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.raw_user_meta_data ->> 'business_name',
    new.raw_user_meta_data ->> 'phone'
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Impide que un usuario se cambie el rol a sí mismo
create or replace function public.guard_profile_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() nulo = editor SQL / service_role (confiable)
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'Solo un administrador puede cambiar roles';
  end if;
  new.updated_at := now();
  return new;
end $$;

create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_profile_role();

-- ---------------------------------------------------------------------
-- Catálogo: servicios y plantillas
-- ---------------------------------------------------------------------
create table public.services (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  description text not null default '',
  icon        text not null default 'sparkles',
  sort_order  int  not null default 0,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

create table public.templates (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  category     text not null check (category in (
                 'historias_instagram', 'publicaciones', 'promociones', 'menus',
                 'estados_whatsapp', 'lanzamientos', 'fechas_especiales', 'publicidad_productos')),
  format       text not null default '1080x1920',
  description  text not null default '',
  preview_url  text,        -- URL pública (bucket templates) de la vista previa
  file_path    text,        -- ruta del archivo descargable en el bucket templates
  editable_url text,        -- enlace opcional a versión editable (Canva/Figma)
  tags         text[] not null default '{}',
  is_published boolean not null default false,
  created_by   uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Solicitudes de diseño (= proyectos)
-- ---------------------------------------------------------------------
create table public.design_requests (
  id             uuid primary key default gen_random_uuid(),
  client_id      uuid not null references public.profiles (id) on delete cascade,
  designer_id    uuid references public.profiles (id) on delete set null,
  business_name  text not null,
  business_type  public.business_type not null,
  products       text not null default '',
  services       text[] not null default '{}',   -- slugs de services
  has_logo       boolean not null default false,
  has_identity   boolean not null default false,
  visual_style   text not null default '',
  budget_range   text not null default '',
  description    text not null,
  status         public.request_status not null default 'recibida',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index on public.design_requests (client_id);
create index on public.design_requests (designer_id);
create index on public.design_requests (status);

create table public.request_status_history (
  id          bigint generated always as identity primary key,
  request_id  uuid not null references public.design_requests (id) on delete cascade,
  status      public.request_status not null,
  changed_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);
create index on public.request_status_history (request_id);

create or replace function public.can_access_request(p_request uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.design_requests r
    where r.id = p_request
      and (r.client_id = auth.uid() or public.is_staff())
  )
$$;

-- El guard de solicitudes (guard_request_update) se define junto a respond_quote.
create or replace function public.log_request_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.request_status_history (request_id, status, changed_by)
    values (new.id, new.status, auth.uid());
  end if;
  return new;
end $$;

create trigger design_requests_history
  after insert or update on public.design_requests
  for each row execute function public.log_request_status();

-- ---------------------------------------------------------------------
-- Archivos compartidos (referencias, entregables, adjuntos de chat)
-- ---------------------------------------------------------------------
create table public.request_files (
  id           uuid primary key default gen_random_uuid(),
  request_id   uuid not null references public.design_requests (id) on delete cascade,
  uploaded_by  uuid references public.profiles (id) on delete set null,
  storage_path text not null,
  file_name    text not null,
  mime_type    text,
  size_bytes   bigint,
  kind         text not null default 'referencia' check (kind in ('referencia', 'entregable', 'chat')),
  created_at   timestamptz not null default now()
);
create index on public.request_files (request_id);

-- ---------------------------------------------------------------------
-- Conversaciones privadas cliente ↔ diseñador (personas reales)
-- ---------------------------------------------------------------------
create table public.conversations (
  id              uuid primary key default gen_random_uuid(),
  client_id       uuid not null references public.profiles (id) on delete cascade,
  designer_id     uuid not null references public.profiles (id) on delete cascade,
  request_id      uuid references public.design_requests (id) on delete set null,
  last_message_at timestamptz not null default now(),
  created_at      timestamptz not null default now(),
  unique (client_id, designer_id, request_id)
);
create index on public.conversations (client_id);
create index on public.conversations (designer_id);

create or replace function public.is_conversation_member(p_conversation uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.conversations c
    where c.id = p_conversation
      and (c.client_id = auth.uid() or c.designer_id = auth.uid() or public.is_admin())
  )
$$;

create table public.messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id       uuid references public.profiles (id) on delete set null,
  body            text not null default '',
  attachment_path text,       -- ruta en bucket krea-files
  attachment_name text,
  attachment_mime text,
  quote_id        uuid,       -- si el mensaje anuncia una cotización
  kind            text not null default 'text' check (kind in ('text', 'system', 'quote')),
  read_at         timestamptz,
  created_at      timestamptz not null default now(),
  check (body <> '' or attachment_path is not null or quote_id is not null)
);
create index on public.messages (conversation_id, created_at);

create or replace function public.touch_conversation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.conversations set last_message_at = new.created_at where id = new.conversation_id;
  return new;
end $$;

-- Al actualizar un mensaje solo se permite marcarlo como leído (y nunca el propio)
create or replace function public.guard_message_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and (
       new.body is distinct from old.body or new.sender_id is distinct from old.sender_id
    or new.conversation_id is distinct from old.conversation_id or new.attachment_path is distinct from old.attachment_path
    or new.quote_id is distinct from old.quote_id or new.kind is distinct from old.kind
    or old.sender_id = auth.uid()) then
    raise exception 'Solo puedes marcar como leídos los mensajes que recibes';
  end if;
  return new;
end $$;

create trigger messages_guard_update
  before update on public.messages
  for each row execute function public.guard_message_update();

create trigger messages_touch_conversation
  after insert on public.messages
  for each row execute function public.touch_conversation();

-- ---------------------------------------------------------------------
-- Cotizaciones
-- ---------------------------------------------------------------------
create table public.quotes (
  id              uuid primary key default gen_random_uuid(),
  request_id      uuid not null references public.design_requests (id) on delete cascade,
  conversation_id uuid references public.conversations (id) on delete set null,
  designer_id     uuid not null references public.profiles (id) on delete cascade,
  client_id       uuid not null references public.profiles (id) on delete cascade,
  project_name    text not null,
  description     text not null,
  services        text[] not null default '{}',
  price           numeric(12, 2) not null check (price >= 0),
  currency        text not null default 'COP',
  delivery_days   int not null check (delivery_days > 0),
  conditions      text not null default '',
  status          public.quote_status not null default 'enviada',
  client_feedback text,
  created_at      timestamptz not null default now(),
  responded_at    timestamptz
);
create index on public.quotes (request_id);
create index on public.quotes (client_id);

alter table public.messages
  add constraint messages_quote_fk foreign key (quote_id) references public.quotes (id) on delete set null;

-- Al enviar una cotización: la anterior pendiente queda 'reemplazada',
-- la solicitud pasa a 'esperando_aprobacion' y se avisa en el chat.
create or replace function public.on_quote_created()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.quotes
     set status = 'reemplazada'
   where request_id = new.request_id and id <> new.id
     and status in ('enviada', 'cambios_solicitados');

  update public.design_requests
     set status = 'esperando_aprobacion', designer_id = coalesce(designer_id, new.designer_id)
   where id = new.request_id;

  if new.conversation_id is not null then
    insert into public.messages (conversation_id, sender_id, quote_id, kind, body)
    values (new.conversation_id, new.designer_id, new.id, 'quote', 'Te envié una cotización: ' || new.project_name);
  end if;
  return new;
end $$;

create trigger quotes_after_insert
  after insert on public.quotes
  for each row execute function public.on_quote_created();

-- El cliente responde una cotización: aceptar / rechazar / pedir cambios.
create or replace function public.respond_quote(p_quote uuid, p_action text, p_feedback text default null)
returns public.quotes language plpgsql security definer set search_path = public as $$
declare
  q public.quotes;
  new_status public.quote_status;
  req_status public.request_status;
  label text;
begin
  select * into q from public.quotes where id = p_quote for update;
  if not found then raise exception 'Cotización no encontrada'; end if;
  if q.client_id <> auth.uid() then raise exception 'Solo el cliente puede responder esta cotización'; end if;
  if q.status <> 'enviada' then raise exception 'Esta cotización ya fue respondida'; end if;

  case p_action
    when 'aceptar'  then new_status := 'aceptada';            req_status := 'en_desarrollo'; label := 'aceptó la cotización';
    when 'rechazar' then new_status := 'rechazada';           req_status := 'en_revision';   label := 'rechazó la cotización';
    when 'cambios'  then new_status := 'cambios_solicitados'; req_status := 'en_revision';   label := 'pidió cambios a la cotización';
    else raise exception 'Acción no válida: %', p_action;
  end case;

  update public.quotes
     set status = new_status, client_feedback = p_feedback, responded_at = now()
   where id = p_quote
  returning * into q;

  -- bypass del guard del cliente: esta función corre como owner, pero el guard
  -- usa is_staff(); por eso actualizamos con una bandera de sesión.
  perform set_config('krea.system_update', 'on', true);
  update public.design_requests set status = req_status where id = q.request_id;

  if q.conversation_id is not null then
    insert into public.messages (conversation_id, sender_id, quote_id, kind, body)
    values (q.conversation_id, auth.uid(), q.id, 'system',
            'El cliente ' || label || coalesce(': ' || nullif(p_feedback, ''), ''));
  end if;
  return q;
end $$;

-- El guard de solicitudes respeta la bandera de actualización del sistema
create or replace function public.guard_request_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_staff()
     and coalesce(current_setting('krea.system_update', true), '') <> 'on' then
    if old.status <> 'recibida'
       or new.status is distinct from old.status
       or new.designer_id is distinct from old.designer_id
       or new.client_id is distinct from old.client_id then
      raise exception 'No tienes permiso para modificar esta solicitud';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;

create trigger design_requests_guard
  before update on public.design_requests
  for each row execute function public.guard_request_update();

-- Cliente inicia (o retoma) una conversación con un diseñador
create or replace function public.start_conversation(p_designer uuid, p_request uuid default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  conv uuid;
  me uuid := auth.uid();
  owner uuid;
begin
  if me is null then raise exception 'Debes iniciar sesión'; end if;
  if not exists (select 1 from public.profiles where id = p_designer and role in ('designer', 'admin')) then
    raise exception 'El usuario seleccionado no es diseñador';
  end if;
  if p_request is not null then
    select client_id into owner from public.design_requests where id = p_request;
    if owner is null or owner <> me then raise exception 'Solicitud no válida'; end if;
  end if;

  select id into conv from public.conversations
   where client_id = me and designer_id = p_designer
     and request_id is not distinct from p_request;

  if conv is null then
    insert into public.conversations (client_id, designer_id, request_id)
    values (me, p_designer, p_request) returning id into conv;
  end if;
  return conv;
end $$;

-- Diseñador contacta al cliente de una solicitud (y la toma si está libre)
create or replace function public.contact_request_client(p_request uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  conv uuid;
  r public.design_requests;
begin
  if not public.is_staff() then raise exception 'Solo el equipo de diseño puede hacer esto'; end if;
  select * into r from public.design_requests where id = p_request;
  if not found then raise exception 'Solicitud no encontrada'; end if;

  if r.designer_id is null then
    update public.design_requests
       set designer_id = auth.uid(),
           status = case when status = 'recibida' then 'en_revision'::public.request_status else status end
     where id = p_request;
  end if;

  select id into conv from public.conversations
   where client_id = r.client_id and designer_id = auth.uid() and request_id = p_request;
  if conv is null then
    insert into public.conversations (client_id, designer_id, request_id)
    values (r.client_id, auth.uid(), p_request) returning id into conv;
  end if;
  return conv;
end $$;

-- ---------------------------------------------------------------------
-- Mensajes de contacto (formulario público)
-- ---------------------------------------------------------------------
create table public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  business   text,
  message    text not null,
  handled    boolean not null default false,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.profiles               enable row level security;
alter table public.services               enable row level security;
alter table public.templates              enable row level security;
alter table public.design_requests        enable row level security;
alter table public.request_status_history enable row level security;
alter table public.request_files          enable row level security;
alter table public.conversations          enable row level security;
alter table public.messages               enable row level security;
alter table public.quotes                 enable row level security;
alter table public.contact_messages       enable row level security;

-- profiles
create policy "perfil propio o staff" on public.profiles for select
  using (id = auth.uid() or public.is_staff() or role = 'designer');
create policy "ver a quien me atiende" on public.profiles for select
  using (exists (select 1 from public.conversations c where c.client_id = auth.uid() and c.designer_id = profiles.id));
create policy "editar perfil propio" on public.profiles for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());
create policy "admin elimina perfiles" on public.profiles for delete using (public.is_admin());

-- services
create policy "servicios visibles" on public.services for select using (active or public.is_admin());
create policy "admin gestiona servicios" on public.services for all
  using (public.is_admin()) with check (public.is_admin());

-- templates
create policy "plantillas publicadas" on public.templates for select using (is_published or public.is_staff());
create policy "staff gestiona plantillas" on public.templates for all
  using (public.is_staff()) with check (public.is_staff());

-- design_requests
create policy "ver solicitudes" on public.design_requests for select
  using (client_id = auth.uid() or public.is_staff());
create policy "cliente crea solicitud" on public.design_requests for insert
  with check (client_id = auth.uid() and status = 'recibida' and designer_id is null);
create policy "actualizar solicitud" on public.design_requests for update
  using (client_id = auth.uid() or public.is_staff())
  with check (client_id = auth.uid() or public.is_staff());
create policy "admin elimina solicitudes" on public.design_requests for delete using (public.is_admin());

-- history
create policy "ver historial" on public.request_status_history for select
  using (public.can_access_request(request_id));

-- request_files
create policy "ver archivos" on public.request_files for select
  using (public.can_access_request(request_id));
create policy "subir archivos" on public.request_files for insert
  with check (uploaded_by = auth.uid() and public.can_access_request(request_id));
create policy "borrar archivo propio" on public.request_files for delete
  using (uploaded_by = auth.uid() or public.is_admin());

-- conversations (se crean vía start_conversation / contact_request_client)
create policy "ver conversaciones" on public.conversations for select
  using (client_id = auth.uid() or designer_id = auth.uid() or public.is_admin());

-- messages
create policy "ver mensajes" on public.messages for select
  using (public.is_conversation_member(conversation_id));
create policy "enviar mensajes" on public.messages for insert
  with check (sender_id = auth.uid() and kind = 'text' and public.is_conversation_member(conversation_id));
create policy "marcar leído" on public.messages for update
  using (public.is_conversation_member(conversation_id))
  with check (public.is_conversation_member(conversation_id));

-- quotes
create policy "ver cotizaciones" on public.quotes for select
  using (client_id = auth.uid() or designer_id = auth.uid() or public.is_admin());
create policy "diseñador envía cotización" on public.quotes for insert
  with check (
    designer_id = auth.uid() and public.is_staff()
    and exists (select 1 from public.design_requests r where r.id = request_id and r.client_id = quotes.client_id)
    and status = 'enviada'
  );
create policy "admin gestiona cotizaciones" on public.quotes for update
  using (public.is_admin()) with check (public.is_admin());

-- contact_messages
create policy "cualquiera escribe" on public.contact_messages for insert with check (true);
create policy "staff lee contacto" on public.contact_messages for select using (public.is_staff());
create policy "admin gestiona contacto" on public.contact_messages for update
  using (public.is_admin()) with check (public.is_admin());

-- Permisos de ejecución de funciones RPC
revoke execute on function public.respond_quote(uuid, text, text) from public, anon;
revoke execute on function public.start_conversation(uuid, uuid) from public, anon;
revoke execute on function public.contact_request_client(uuid) from public, anon;
grant execute on function public.respond_quote(uuid, text, text) to authenticated;
grant execute on function public.start_conversation(uuid, uuid) to authenticated;
grant execute on function public.contact_request_client(uuid) to authenticated;

-- =====================================================================
-- Storage
--   krea-files : privado. Rutas  requests/<request_id>/...
--                                conversations/<conversation_id>/...
--   templates  : público (vistas previas y descargables)
--   avatars    : público. Ruta  <user_id>/...
-- =====================================================================
insert into storage.buckets (id, name, public) values
  ('krea-files', 'krea-files', false),
  ('templates',  'templates',  true),
  ('avatars',    'avatars',    true)
on conflict (id) do nothing;

create or replace function public.can_access_storage_path(p_name text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare
  parts text[] := string_to_array(p_name, '/');
  target uuid;
begin
  if array_length(parts, 1) < 3 then return false; end if;
  begin
    target := parts[2]::uuid;
  exception when others then
    return false;
  end;
  if parts[1] = 'requests' then
    return public.can_access_request(target);
  elsif parts[1] = 'conversations' then
    return public.is_conversation_member(target);
  end if;
  return false;
end $$;

create policy "krea-files leer" on storage.objects for select to authenticated
  using (bucket_id = 'krea-files' and public.can_access_storage_path(name));
create policy "krea-files subir" on storage.objects for insert to authenticated
  with check (bucket_id = 'krea-files' and public.can_access_storage_path(name));

create policy "templates leer" on storage.objects for select
  using (bucket_id = 'templates');
create policy "templates staff escribe" on storage.objects for insert to authenticated
  with check (bucket_id = 'templates' and public.is_staff());
create policy "templates staff borra" on storage.objects for delete to authenticated
  using (bucket_id = 'templates' and public.is_staff());

create policy "avatars leer" on storage.objects for select
  using (bucket_id = 'avatars');
create policy "avatars subir propio" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars actualizar propio" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- =====================================================================
-- Realtime (chat, cotizaciones y estados en vivo)
-- =====================================================================
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.quotes;
alter publication supabase_realtime add table public.design_requests;
