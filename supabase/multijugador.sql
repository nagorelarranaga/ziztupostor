-- ZIZTUPOSTOR · modo multijugador (Supabase)
-- Pega este archivo entero en el SQL Editor de tu proyecto de Supabase y
-- dale a "Run". Se puede volver a ejecutar sin problema (actualiza todo).
--
-- Cómo funciona:
--   * Toda la partida vive en estas tablas, que NADIE puede leer desde la web.
--   * Los móviles solo hablan con las funciones zz_* (RPC). Las funciones
--     eligen la palabra, reparten los papeles y cuentan los votos aquí, en el
--     servidor, y cada móvil recibe solo SU papel: la ziztupostor nunca
--     recibe la palabra hasta el resultado.
--   * zz_ticks es lo único público: un contador por sala. Cuando cambia,
--     Realtime avisa a los móviles y cada uno pide su vista con zz_state.
--   * Las palabras llegan desde el móvil de la anfitriona (que las tiene
--     desbloqueadas con su código). Solo se guarda la de la ronda en curso.

create extension if not exists pgcrypto;

create table if not exists zz_rooms (
  code text primary key,
  host_pid uuid,
  phase text not null default 'lobby',
  settings jsonb,
  scores jsonb not null default '{}',
  round jsonb,
  photos jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Fotos de perfil que comparte la anfitriona (solo las ven las de la sala)
alter table zz_rooms add column if not exists photos jsonb not null default '{}';
-- A quién ha echado la anfitriona (token → su nombre), para avisarle
alter table zz_rooms add column if not exists kicked jsonb not null default '{}';

create table if not exists zz_players (
  pid uuid primary key default gen_random_uuid(),
  token uuid not null unique default gen_random_uuid(),
  code text not null references zz_rooms(code) on delete cascade,
  name text not null,
  joined_at timestamptz not null default clock_timestamp()
);
create unique index if not exists zz_players_name on zz_players (code, lower(name));

create table if not exists zz_ticks (
  code text primary key references zz_rooms(code) on delete cascade,
  version bigint not null default 0
);

alter table zz_rooms enable row level security;
alter table zz_players enable row level security;
alter table zz_ticks enable row level security;
revoke all on zz_rooms, zz_players from anon, authenticated;
revoke all on zz_ticks from anon, authenticated;
grant select on zz_ticks to anon, authenticated;
drop policy if exists zz_ticks_read on zz_ticks;
create policy zz_ticks_read on zz_ticks for select to anon, authenticated using (true);

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime' and tablename = 'zz_ticks'
     ) then
    alter publication supabase_realtime add table zz_ticks;
  end if;
end $$;

-- ---------------------------------------------------------------- helpers

create or replace function zz_now_ms() returns bigint
language sql volatile as $$ select (extract(epoch from clock_timestamp()) * 1000)::bigint $$;

create or replace function zz_clean(v text, max int) returns text
language sql immutable as $$ select nullif(left(btrim(coalesce(v, '')), max), '') $$;

create or replace function zz_bump(p_code text) returns void
language sql as $$
  update zz_rooms set updated_at = now() where code = p_code;
  insert into zz_ticks (code, version) values (p_code, 1)
  on conflict (code) do update set version = zz_ticks.version + 1;
$$;

-- Vista de la sala para UNA jugadora: datos públicos + su papel
create or replace function zz_view(p_code text, p_pid uuid) returns jsonb
language plpgsql stable as $$
declare
  rm zz_rooms;
  r jsonb;
  idx int;
  imp boolean;
  v jsonb;
begin
  select * into rm from zz_rooms where code = p_code;
  r := rm.round;
  v := jsonb_build_object(
    'code', rm.code,
    'now', zz_now_ms(),
    'phase', rm.phase,
    'hostPid', rm.host_pid,
    'settings', rm.settings,
    'scores', rm.scores,
    -- Solo las fotos de quien está ahora en la sala
    'photos', coalesce((
      select jsonb_object_agg(key, value) from jsonb_each(rm.photos)
      where key in (select name from zz_players where code = p_code)), '{}'),
    'players', coalesce((
      select jsonb_agg(jsonb_build_object('pid', pid, 'name', name) order by joined_at)
      from zz_players where code = p_code), '[]'),
    'me', jsonb_build_object(
      'pid', p_pid,
      'name', (select name from zz_players where pid = p_pid),
      'isHost', rm.host_pid = p_pid,
      'index', -1, 'role', null, 'vote', null),
    'round', null
  );
  if r is null then return v; end if;

  select (ord - 1)::int into idx
  from jsonb_array_elements_text(r->'pids') with ordinality as t(val, ord)
  where val = p_pid::text;
  idx := coalesce(idx, -1);

  v := jsonb_set(v, '{round}', jsonb_build_object(
    'players', r->'players',
    'pids', r->'pids',
    'start', r->'start',
    'timer', r->'timer',
    'cfg', jsonb_build_object('timer', r->'timer'),
    'discussStartedAt', r->'discussStartedAt',
    'packName', r->'packName',
    'packImg', r->'packImg',
    'packFlag', r->'packFlag',
    'g1', r->'g1',
    'g2', r->'g2',
    'impostorCount', jsonb_array_length(r->'impostors'),
    'seen', r->'seen',
    'voted', coalesce((select jsonb_agg(k::int) from jsonb_object_keys(r->'votes') k), '[]')
  ));

  if idx >= 0 then
    imp := (r->'impostors') @> to_jsonb(idx);
    v := jsonb_set(v, '{me,index}', to_jsonb(idx));
    v := jsonb_set(v, '{me,vote}', coalesce(r->'votes'->(idx::text), 'null'));
    v := jsonb_set(v, '{me,role}', case when imp then
      jsonb_build_object('impostor', true, 'hintText',
        case when (r->>'impostorHint')::boolean then
          case when r->>'hint' is not null then 'Pista: ' || (r->>'hint')
               else 'Categoría: ' || (r->>'cat') end
        end)
      else jsonb_build_object('impostor', false, 'word', r->'word') end);
  end if;

  if rm.phase = 'results' then
    v := jsonb_set(v, '{round}', (v->'round') || jsonb_build_object(
      'word', r->'word', 'impostors', r->'impostors',
      'votes', r->'votes', 'result', r->'result'));
  end if;
  return v;
end $$;

-- Jugadoras de la ronda que siguen en la sala
create or replace function zz_round_members(p_code text, r jsonb) returns text[]
language sql stable as $$
  select coalesce(array_agg(val), '{}')
  from jsonb_array_elements_text(r->'pids') val
  where exists (select 1 from zz_players p where p.code = p_code and p.pid::text = val)
$$;

-- Cierra la votación: recuento, resultado y marcador (mismas reglas que
-- src/game.js: inocentes cazan → +1 cada inocente; escapa → +2 cada ziztupostor)
create or replace function zz_finish(p_code text) returns void
language plpgsql as $$
declare
  rm zz_rooms;
  r jsonb;
  tally jsonb;
  top int;
  n_top int;
  accused int;
  caught boolean;
  v_scores jsonb;
  i int;
  is_imp boolean;
  nm text;
begin
  select * into rm from zz_rooms where code = p_code for update;
  r := rm.round;
  select coalesce(jsonb_object_agg(s, c), '{}') into tally
  from (select value as s, count(*) as c from jsonb_each_text(r->'votes') group by value) t;
  select max(value::int) into top from jsonb_each_text(tally);
  select count(*) into n_top from jsonb_each_text(tally) where value::int = top;
  if n_top = 1 then
    select key::int into accused from jsonb_each_text(tally) where value::int = top;
  end if;
  caught := accused is not null and (r->'impostors') @> to_jsonb(accused);
  v_scores := rm.scores;
  for i in 0 .. jsonb_array_length(r->'players') - 1 loop
    nm := r->'players'->>i;
    is_imp := (r->'impostors') @> to_jsonb(i);
    v_scores := jsonb_set(v_scores, array[nm], to_jsonb(
      coalesce((v_scores->>nm)::int, 0) +
      case when (caught and not is_imp) then 1 when (not caught and is_imp) then 2 else 0 end));
  end loop;
  r := jsonb_set(r, '{result}', jsonb_build_object(
    'caught', caught, 'accused', accused, 'tie', coalesce(n_top, 0) <> 1, 'tally', tally));
  update zz_rooms set round = r, scores = v_scores, phase = 'results' where code = p_code;
end $$;

-- ---------------------------------------------------------------- API (RPC)

-- Crea una sala nueva y devuelve {code, token} de la anfitriona.
-- p_code: código elegido por ella (4-6 letras o números) o null = automático.
-- p_token: su token de una sala anterior; si era la anfitriona de una sala
-- con ese mismo código, la sala vieja se sustituye por la nueva.
drop function if exists zz_create_room(text);
create or replace function zz_create_room(p_name text, p_code text default null, p_token uuid default null)
returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  nm text := zz_clean(p_name, 14);
  wanted text := upper(zz_clean(p_code, 6));
  alphabet text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  c text;
  tries int := 0;
  pl zz_players;
  old zz_rooms;
begin
  if nm is null then return jsonb_build_object('error', 'datos'); end if;
  -- Limpieza de salas viejas
  delete from zz_rooms where updated_at < now() - interval '24 hours';
  if wanted is not null then
    if wanted !~ '^[A-Z0-9]{4,6}$' then return jsonb_build_object('error', 'codigo'); end if;
    select * into old from zz_rooms where code = wanted for update;
    if found then
      -- Se puede reutilizar si era suya, si está vacía, cerrada o lleva 1 h parada
      if (p_token is not null and exists (
            select 1 from zz_players where code = wanted and token = p_token and pid = old.host_pid))
         or not exists (select 1 from zz_players where code = wanted)
         or old.phase = 'closed'
         or old.updated_at < now() - interval '1 hour' then
        delete from zz_rooms where code = wanted;
      else
        return jsonb_build_object('error', 'ocupada');
      end if;
    end if;
    c := wanted;
  else
    loop
      c := '';
      for i in 1..4 loop
        c := c || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
      end loop;
      exit when not exists (select 1 from zz_rooms where code = c and phase <> 'closed');
      tries := tries + 1;
      if tries > 50 then return jsonb_build_object('error', 'llena'); end if;
    end loop;
  end if;
  delete from zz_rooms where code = c and phase = 'closed';
  insert into zz_rooms (code) values (c);
  insert into zz_players (code, name) values (c, nm) returning * into pl;
  update zz_rooms set host_pid = pl.pid where code = c;
  perform zz_bump(c);
  return jsonb_build_object('code', c, 'token', pl.token);
end $$;

-- Entra (o vuelve) a una sala. Con token válido = reconexión.
-- Mismo nombre que una ziztu ya dentro: solo se puede recuperar su sitio
-- fuera de una ronda (así nadie puede robar el papel de otra a mitad).
create or replace function zz_join(p_code text, p_name text, p_token uuid default null)
returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  c text := upper(zz_clean(p_code, 6));
  nm text := zz_clean(p_name, 14);
  rm zz_rooms;
  pl zz_players;
begin
  select * into rm from zz_rooms where code = c for update;
  if not found or rm.phase = 'closed' then return jsonb_build_object('error', 'nosala'); end if;
  if p_token is not null then
    select * into pl from zz_players where code = c and token = p_token;
    if found then return jsonb_build_object('code', c, 'token', pl.token); end if;
  end if;
  if nm is null then return jsonb_build_object('error', 'datos'); end if;
  select * into pl from zz_players where code = c and lower(name) = lower(nm);
  if found then
    if rm.phase not in ('lobby', 'results') then
      return jsonb_build_object('error', 'nombre');
    end if;
    update zz_players set token = gen_random_uuid() where pid = pl.pid returning * into pl;
  else
    if (select count(*) from zz_players where code = c) >= 20 then
      return jsonb_build_object('error', 'llena');
    end if;
    insert into zz_players (code, name) values (c, nm) returning * into pl;
    if rm.host_pid is null then update zz_rooms set host_pid = pl.pid where code = c; end if;
  end if;
  perform zz_bump(c);
  return jsonb_build_object('code', c, 'token', pl.token);
end $$;

-- Estado de la sala visto por la jugadora del token
-- Por qué este token ya no está en la sala
create or replace function zz_gone(p_code text, p_token uuid) returns jsonb
language sql stable as $$
  select case
    when rm.code is null then jsonb_build_object('error', 'nosala')
    when rm.phase = 'closed' then jsonb_build_object('error', 'cerrada')
    when rm.kicked ? p_token::text then
      jsonb_build_object('error', 'echada', 'by', rm.kicked->>(p_token::text))
    else jsonb_build_object('error', 'fuera')
  end
  from (select 1) one left join zz_rooms rm on rm.code = upper(p_code)
$$;

create or replace function zz_state(p_code text, p_token uuid) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  pl zz_players;
begin
  if exists (select 1 from zz_rooms where code = upper(p_code) and phase = 'closed') then
    return jsonb_build_object('error', 'cerrada');
  end if;
  select * into pl from zz_players where code = upper(p_code) and token = p_token;
  if not found then return zz_gone(p_code, p_token); end if;
  return zz_view(pl.code, pl.pid);
end $$;

-- Todas las acciones de la partida. p_data depende de p_type.
create or replace function zz_action(p_code text, p_token uuid, p_type text, p_data jsonb default '{}')
returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  pl zz_players;
  rm zz_rooms;
  r jsonb;
  is_host boolean;
  idx int := -1;
  members text[];
  playing jsonb;
  n int;
  k int;
  pool jsonb;
  item jsonb;
  online text[];
  sus int;
  pack jsonb;
  cfg jsonb;
  pack_name text;
begin
  select * into pl from zz_players where code = upper(p_code) and token = p_token;
  if not found then return zz_gone(p_code, p_token); end if;
  select * into rm from zz_rooms where code = pl.code for update;
  if rm.phase = 'closed' then return jsonb_build_object('error', 'cerrada'); end if;
  r := rm.round;
  is_host := rm.host_pid = pl.pid;
  if r is not null then
    select (ord - 1)::int into idx
    from jsonb_array_elements_text(r->'pids') with ordinality as t(val, ord)
    where val = pl.pid::text;
    idx := coalesce(idx, -1);
  end if;
  online := coalesce(array(select jsonb_array_elements_text(p_data->'online')), '{}');

  case p_type
  when 'settings' then
    if not is_host or rm.phase <> 'lobby' then return zz_view(pl.code, pl.pid); end if;
    update zz_rooms set settings = jsonb_build_object(
      'packName', zz_clean(p_data->>'packName', 40),
      'packImg', zz_clean(p_data->>'packImg', 200),
      'packFlag', zz_clean(p_data->>'packFlag', 8),
      'g1', case when p_data->>'g1' ~ '^#[0-9a-fA-F]{3,8}$' then p_data->>'g1' end,
      'g2', case when p_data->>'g2' ~ '^#[0-9a-fA-F]{3,8}$' then p_data->>'g2' end,
      'words', coalesce((p_data->>'words')::int, 0),
      'impostors', coalesce((p_data->>'impostors')::int, 1),
      'hint', coalesce((p_data->>'hint')::boolean, true),
      'timer', coalesce((p_data->>'timer')::int, 0))
    where code = pl.code;

  when 'photos' then
    -- La anfitriona (que tiene el código) comparte las fotos de perfil de
    -- las que están en la sala. Solo imágenes en data URL y de tamaño avatar.
    if not is_host then return zz_view(pl.code, pl.pid); end if;
    update zz_rooms set photos = coalesce((
      select jsonb_object_agg(key, value)
      from (select key, value from jsonb_each(coalesce(p_data->'photos', '{}'))
            where jsonb_typeof(value) = 'string'
              and value->>0 like 'data:image/%'
              and length(value->>0) <= 150000
              and key in (select name from zz_players where code = pl.code)
            limit 20) q), '{}')
    where code = pl.code;

  when 'start' then
    if not is_host or rm.phase not in ('lobby', 'results') then
      return zz_view(pl.code, pl.pid);
    end if;
    -- Juegan las que están en la sala y conectadas (según la anfitriona)
    select coalesce(jsonb_agg(jsonb_build_object('pid', pid, 'name', name) order by joined_at), '[]')
      into playing
    from zz_players where code = pl.code and (pid::text = any(online) or pid = pl.pid);
    n := jsonb_array_length(playing);
    if n < 3 then return jsonb_build_object('error', 'pocas'); end if;
    select coalesce(jsonb_agg(jsonb_build_object(
        'w', zz_clean(x->>'w', 80), 'h', zz_clean(x->>'h', 80), 'cat', zz_clean(x->>'cat', 40))), '[]')
      into pool
    from (select x from jsonb_array_elements(coalesce(p_data->'pool', '[]')) x limit 3000) q
    where zz_clean(x->>'w', 80) is not null;
    if jsonb_array_length(pool) = 0 then return jsonb_build_object('error', 'palabras'); end if;
    item := pool->(floor(random() * jsonb_array_length(pool))::int);
    cfg := coalesce(p_data->'cfg', '{}');
    pack := coalesce(p_data->'pack', '{}');
    pack_name := coalesce(zz_clean(pack->>'name', 40), 'Bloque');
    k := least(greatest(coalesce((cfg->>'impostors')::int, 1), 1), n - 2);
    r := jsonb_build_object(
      'players', (select jsonb_agg(e->'name') from jsonb_array_elements(playing) e),
      'pids', (select jsonb_agg(e->'pid') from jsonb_array_elements(playing) e),
      'impostors', (select jsonb_agg(i) from (
          select i from generate_series(0, n - 1) i order by random() limit k) q),
      'word', item->'w',
      'hint', item->'h',
      'cat', coalesce(item->>'cat', pack_name),
      'impostorHint', coalesce((cfg->>'hint')::boolean, true),
      'start', floor(random() * n)::int,
      'packName', pack_name,
      'packImg', zz_clean(pack->>'img', 200),
      'packFlag', zz_clean(pack->>'flag', 8),
      'g1', case when pack->>'g1' ~ '^#[0-9a-fA-F]{3,8}$' then pack->>'g1' end,
      'g2', case when pack->>'g2' ~ '^#[0-9a-fA-F]{3,8}$' then pack->>'g2' end,
      'timer', least(greatest(coalesce((cfg->>'timer')::int, 0), 0), 900),
      'seen', '[]'::jsonb,
      'votes', '{}'::jsonb,
      'discussStartedAt', null,
      'result', null);
    update zz_rooms set round = r, phase = 'reveal',
      settings = coalesce(settings, '{}') || jsonb_build_object(
        'packName', pack_name, 'impostors', k,
        'hint', r->'impostorHint', 'timer', r->'timer')
    where code = pl.code;

  when 'seen' then
    if rm.phase <> 'reveal' or idx < 0 then return zz_view(pl.code, pl.pid); end if;
    if not (r->'seen') @> to_jsonb(pl.pid::text) then
      r := jsonb_set(r, '{seen}', (r->'seen') || to_jsonb(pl.pid::text));
    end if;
    members := zz_round_members(pl.code, r);
    if (select bool_and((r->'seen') @> to_jsonb(m)) from unnest(members) m) then
      r := jsonb_set(r, '{discussStartedAt}', to_jsonb(zz_now_ms()));
      update zz_rooms set round = r, phase = 'discuss' where code = pl.code;
    else
      update zz_rooms set round = r where code = pl.code;
    end if;

  when 'discuss' then
    if is_host and rm.phase = 'reveal' then
      update zz_rooms set phase = 'discuss',
        round = jsonb_set(r, '{discussStartedAt}', to_jsonb(zz_now_ms()))
      where code = pl.code;
    end if;

  when 'restartTimer' then
    if is_host and rm.phase = 'discuss' then
      update zz_rooms set round = jsonb_set(r, '{discussStartedAt}', to_jsonb(zz_now_ms()))
      where code = pl.code;
    end if;

  when 'openVote' then
    if is_host and rm.phase in ('reveal', 'discuss') then
      update zz_rooms set phase = 'vote' where code = pl.code;
    end if;

  when 'vote' then
    sus := (p_data->>'suspect')::int;
    if rm.phase <> 'vote' or idx < 0 or sus is null or sus < 0
       or sus >= jsonb_array_length(r->'players') or sus = idx then
      return zz_view(pl.code, pl.pid);
    end if;
    r := jsonb_set(r, array['votes', idx::text], to_jsonb(sus));
    update zz_rooms set round = r where code = pl.code;
    members := zz_round_members(pl.code, r);
    if not exists (
      select 1 from jsonb_array_elements_text(r->'pids') with ordinality t(v, o)
      where v = any(members) and not (r->'votes' ? (o - 1)::text)) then
      perform zz_finish(pl.code);
    end if;

  when 'closeVote' then
    if is_host and rm.phase = 'vote' and r->'votes' <> '{}'::jsonb then
      perform zz_finish(pl.code);
    end if;

  when 'lobby' then
    if is_host then
      update zz_rooms set phase = 'lobby', round = null where code = pl.code;
    end if;

  when 'kick' then
    if is_host and (p_data->>'pid') is not null and (p_data->>'pid') <> pl.pid::text then
      update zz_rooms set kicked = kicked || coalesce((
        select jsonb_object_agg(token::text, pl.name) from zz_players
        where code = pl.code and pid::text = p_data->>'pid'), '{}')
      where code = pl.code;
      delete from zz_players where code = pl.code and pid::text = p_data->>'pid';
    end if;

  when 'leave' then
    delete from zz_players where pid = pl.pid;
    if not exists (select 1 from zz_players where code = pl.code) then
      delete from zz_rooms where code = pl.code;
      return jsonb_build_object('ok', true);
    end if;
    if is_host then
      update zz_rooms set host_pid = coalesce(
        (select pid from zz_players where code = pl.code and pid::text = any(online) order by joined_at limit 1),
        (select pid from zz_players where code = pl.code order by joined_at limit 1))
      where code = pl.code;
    end if;
    perform zz_bump(pl.code);
    return jsonb_build_object('ok', true);

  when 'close' then
    -- La anfitriona cierra la sala: todas salen. Se marca como cerrada (los
    -- móviles se enteran por Realtime) y se borra lo que había dentro.
    if not is_host then return zz_view(pl.code, pl.pid); end if;
    update zz_rooms set phase = 'closed', round = null, photos = '{}', settings = null
    where code = pl.code;
    delete from zz_players where code = pl.code;
    perform zz_bump(pl.code);
    return jsonb_build_object('ok', true);

  when 'claimHost' then
    -- Solo si la anfitriona no está conectada (según quien lo pide)
    if not is_host and not (rm.host_pid::text = any(online)) then
      update zz_rooms set host_pid = pl.pid where code = pl.code;
    end if;

  when 'resetScores' then
    if is_host then update zz_rooms set scores = '{}' where code = pl.code; end if;

  else
    return jsonb_build_object('error', 'accion');
  end case;

  perform zz_bump(pl.code);
  return zz_view(pl.code, pl.pid);
end $$;

-- Solo las funciones públicas se pueden llamar desde la web
revoke all on function zz_view(text, uuid), zz_gone(text, uuid), zz_round_members(text, jsonb), zz_finish(text),
  zz_bump(text) from public, anon, authenticated;
grant execute on function zz_create_room(text, text, uuid), zz_join(text, text, uuid),
  zz_state(text, uuid), zz_action(text, uuid, text, jsonb) to anon, authenticated;
