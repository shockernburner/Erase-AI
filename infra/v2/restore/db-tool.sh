#!/usr/bin/env bash
# db-tool restore   copy s3://$BUCKET/$DUMP_KEY into the database, safely:
#                   1. the dump is downloaded and read in full first;
#                   2. it is restored into a NEW database (eraseai_incoming);
#                   3. only if that finished with zero errors, the current
#                      database is renamed eraseai_before_<time> (kept, not
#                      deleted) and the new one becomes eraseai.
# db-tool report    print row counts per table and the Stripe webhook URLs.
# Needs DATABASE_URL (the app's, eraseai database). Prints, never the data.
set -euo pipefail

DB="${DATABASE_URL/sslmode=no-verify/sslmode=require}"
base="${DB%%\?*}"; query="${DB#*\?}"; [ "$query" = "$DB" ] && query=""
server="${base%/*}"
url_for() { echo "$server/$1${query:+?$query}"; }
ADMIN=$(url_for postgres)

report() {
  local db; db=$(url_for "$1")
  echo "== row counts ($1) =="
  psql "$db" -At -v ON_ERROR_STOP=1 <<'SQL'
select format('select %L || '' '' || count(*) from %I.%I;', table_schema || '.' || table_name, table_schema, table_name)
from information_schema.tables
where table_type = 'BASE TABLE' and table_schema not in ('pg_catalog', 'information_schema')
order by table_schema, table_name
\gexec
SQL
  echo "== stripe managed webhooks ($1) =="
  if [ "$(psql "$db" -At -c "select to_regclass('stripe._managed_webhooks') is not null")" = t ]; then
    psql "$db" -At -c "select 'WEBHOOK_URL ' || url from stripe._managed_webhooks order by url"
    echo "WEBHOOK_COUNT $(psql "$db" -At -c 'select count(*) from stripe._managed_webhooks')"
  else
    echo "WEBHOOK_COUNT 0 (no stripe._managed_webhooks table)"
  fi
}

restore() {
  : "${BUCKET:?}" "${DUMP_KEY:?}"
  local dump=/tmp/eraseai.dump stamp
  stamp=$(date -u +%Y%m%d%H%M%S)
  aws s3 cp --only-show-errors "s3://$BUCKET/$DUMP_KEY" "$dump"
  echo "dump: $DUMP_KEY, $(stat -c %s "$dump") bytes"
  [ "$(head -c 5 "$dump")" = PGDMP ] || { echo "FAIL: not a pg_dump custom-format (-Fc) file"; exit 1; }
  pg_restore -l "$dump" > /tmp/toc.txt || { echo "FAIL: the dump cannot be read (damaged or incomplete upload)"; exit 1; }
  echo "dump contents: $(grep -c ' TABLE DATA ' /tmp/toc.txt) tables with data"

  psql "$ADMIN" -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS eraseai_incoming WITH (FORCE)" -c "CREATE DATABASE eraseai_incoming"
  set +e
  pg_restore --no-owner --no-privileges --exit-on-error -d "$(url_for eraseai_incoming)" "$dump" 2> /tmp/restore.err
  rc=$?
  set -e
  if [ $rc -ne 0 ]; then
    echo "FAIL: pg_restore stopped with an error; the current database was NOT changed:"
    tail -20 /tmp/restore.err
    exit 1
  fi
  report eraseai_incoming

  psql "$ADMIN" -v ON_ERROR_STOP=1 \
    -c "select pg_terminate_backend(pid) from pg_stat_activity where datname in ('eraseai', 'eraseai_incoming') and pid <> pg_backend_pid()" \
    -c "ALTER DATABASE eraseai RENAME TO eraseai_before_$stamp" \
    -c "ALTER DATABASE eraseai_incoming RENAME TO eraseai"
  echo "previous database kept as eraseai_before_$stamp"
  echo RESTORE_DONE
}

case "${1:-}" in
  restore) restore ;;
  report) report eraseai ;;
  *) echo "usage: db-tool restore|report"; exit 2 ;;
esac
