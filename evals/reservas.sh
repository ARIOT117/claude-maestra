#!/usr/bin/env bash
# Prueba reservas.sql en un Postgres local desechable, con roles como los de Supabase. Necesita initdb y psql.
# Uso: evals/reservas.sh   (como root usa el usuario postgres)
set -euo pipefail
AQUI=$(cd "$(dirname "$0")" && pwd)
SQL=$AQUI/../plugins/maestra/skills/entrega-segura/assets/reservas.sql
BIN=$(dirname "$(command -v initdb || ls /usr/lib/postgresql/*/bin/initdb | tail -1)")
T=$(mktemp -d); chmod 755 "$T"
como() { if [ "$(id -u)" = 0 ]; then chown -R postgres "$T"; su postgres -c "$*"; else bash -c "$*"; fi; }
trap 'como "$BIN/pg_ctl -D $T/d -m immediate stop" >/dev/null 2>&1 || true; rm -rf "$T"' EXIT
como "$BIN/initdb -D $T/d -U postgres -A trust" >/dev/null
como "$BIN/pg_ctl -D $T/d -w -o '-k $T -c listen_addresses=' -l $T/log start" >/dev/null
P=(psql -h "$T" -U postgres -d postgres -v ON_ERROR_STOP=1 -qAt)
"${P[@]}" <<'S'
create role anon; create role authenticated; create schema auth; create schema extensions;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated; -- como en Supabase
S
"${P[@]}" -f "$SQL"
"${P[@]}" <<'S'
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
insert into negocios (id, dueno, nombre, dias) values
 ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', 'A', '{1,2,3,4,5,6,7}'),
 ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000b', 'B', '{1,2,3,4,5,6,7}');
insert into servicios (id, negocio_id, nombre, minutos, precio_centavos) values
 ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Corte', 60, 18000);
S
MAL=0
MAN="((now() at time zone 'America/Chihuahua')::date + 2 + time"
S1="'20000000-0000-0000-0000-000000000001'"
A="set role authenticated; set app.uid='00000000-0000-0000-0000-00000000000a';"
B="set role authenticated; set app.uid='00000000-0000-0000-0000-00000000000b';"
probar() { # nombre, sql, patrón esperado
  local r; r=$("${P[@]}" -c "$2" 2>&1 | tr '\n' ' ' || true)
  if grep -qE -- "$3" <<<"$r"; then echo "ok    $1"; else echo "FALLA $1 -> $r"; MAL=1; fi
}
hora() { echo "$MAN '$1') at time zone 'America/Chihuahua'"; }
K1="'30000000-0000-0000-0000-000000000001'"
probar "reservar sin cuenta" "set role anon; select reservar($S1, $(hora 10:00), 'Ana Ruiz', '614 123 4567', $K1)" '[0-9a-f]{8}-'
probar "reintento no duplica" "set role anon; select reservar($S1, $(hora 10:00), 'Ana Ruiz', '6141234567', $K1); reset role; select 'total', count(*) from reservas" 'total\|1'
probar "traslape rechazado" "set role anon; select reservar($S1, $(hora 10:30), 'Luis', '6147654321', gen_random_uuid())" 'horario_ocupado'
probar "justo después sí entra" "set role anon; select reservar($S1, $(hora 11:00), 'Luis', '6147654321', gen_random_uuid())" '[0-9a-f]{8}-'
probar "fuera de horario" "set role anon; select reservar($S1, $(hora 18:30), 'Luis', '6147654321', gen_random_uuid())" 'fuera_de_horario'
probar "fecha pasada" "set role anon; select reservar($S1, now() - interval '1 day', 'Luis', '6147654321', gen_random_uuid())" 'fecha_fuera'
probar "teléfono inválido" "set role anon; select reservar($S1, $(hora 14:00), 'Luis', 'abc', gen_random_uuid())" 'violates check'
probar "precio viene de la base" "select 'p', min(precio_centavos), max(precio_centavos) from reservas" 'p\|18000\|18000'
probar "anónimo no lee reservas" "set role anon; select * from reservas" 'permission denied'
probar "anónimo no inserta directo" "set role anon; insert into reservas (cliente) values ('x')" 'permission denied'
probar "ocupado no trae datos" "set role anon; select 'n', count(*) from ocupado('10000000-0000-0000-0000-000000000001', $MAN '00:00')::date)" 'n\|2'
probar "dueño A ve las suyas" "$A select 'n', count(*) from reservas" 'n\|2'
probar "dueño B no ve las de A" "$B select 'n', count(*) from reservas" 'n\|0'
probar "B no cambia las de A" "$B update reservas set estado='cancelada'; reset role; select 'n', count(*) from reservas where estado='cancelada'" 'n\|0'
probar "B no crea servicios en A" "$B insert into servicios (negocio_id, nombre, minutos, precio_centavos) values ('10000000-0000-0000-0000-000000000001', 'x', 10, 1)" 'row-level security'
probar "dueño no cambia el precio cobrado" "$A update reservas set precio_centavos=1" 'permission denied'
probar "nadie ve quién es el dueño" "set role anon; select dueno from negocios" 'permission denied'
probar "cancelar libera el horario" "$A update reservas set estado='cancelada' where telefono='6141234567'; reset role; set role anon; select reservar($S1, $(hora 10:00), 'Eva', '6140000000', gen_random_uuid())" '[0-9a-f]{8}-'
# Diez personas a la vez por el mismo turno: solo una lo gana.
for i in $(seq 10); do "${P[@]}" -c "set role anon; select reservar($S1, $(hora 16:00), 'P$i x', '61400001$((i+10))', gen_random_uuid())" >/dev/null 2>&1 & done; wait
probar "diez a la vez, gana una" "select 'n', count(*) from reservas where lower(periodo) = $(hora 16:00)" 'n\|1'
[ "$MAL" = 0 ] && echo "Todo bien." || exit 1
