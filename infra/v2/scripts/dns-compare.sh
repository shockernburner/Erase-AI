#!/usr/bin/env bash
# Compare every record in infra/v2/dns/eraseai.ai.json, as answered by
# GoDaddy's nameserver and by the Route 53 copy. Prints one line per record
# and "DNS_MATCH=true|false" last. Usage: dns-compare.sh <route53-ns> [live]
#   live=true skips the website record (it then points at AWS on purpose).
set -uo pipefail
r53="$1"; live="${2:-false}"; gd=ns25.domaincontrol.com
file="$(dirname "$0")/../dns/eraseai.ai.json"
norm() { sed -e 's/" "//g' -e 's/\.$//' | sort; }
ok=true
check() { # fqdn type
  local a b
  a=$(dig +short +norec "$2" "$1" @"$gd" | norm)
  b=$(dig +short +norec "$2" "$1" @"$r53" | norm)
  if [ -n "$a" ] && [ "$a" = "$b" ]; then echo "same      $2 $1"
  else echo "DIFFERENT $2 $1"; echo "  GoDaddy:  ${a:-<none>}"; echo "  Route 53: ${b:-<none>}"; ok=false; fi
}
while IFS='|' read -r name type; do
  check "${name:+$name.}eraseai.ai" "$type"
done < <(jq -r '.records[] | "\(.name)|\(.type)"' "$file")
[ "$live" = true ] || check eraseai.ai A
echo "DNS_MATCH=$ok"
