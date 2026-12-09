#!/usr/bin/env bash
# Check versions against endoflife.date (API v1). Needs curl and jq.
#
# Usage:
#   eol-check.sh [-s DAYS] [-t] <product> <version> [<product> <version>]...
#   printf 'kubernetes 1.33.5\npostgresql 17\n' | eol-check.sh
#   docker images / kubectl image lists:  ... | eol-check.sh -i
#
#   -s DAYS  warn when the end of life is within DAYS days (default 90)
#   -i       input lines are container images (registry/repo:tag), not "product version".
#            An image not in the map is tried by its last path segment as a product name.
#   -t       print raw tab-separated output, no markers, no sorting
#
# Default view: 🔴 = the end of life has passed, 🟡 = it comes within the window
# (default 90 days, about 3 months), ⚪ = not maintained, 🟢 = in support,
# ❔ = could not be checked. Worst rows come first.
#
# Status values: EOL, EOL-SOON, NOT-MAINTAINED (no end of life date, but the
# cycle is not maintained), OK, UNKNOWN (reason in the last column).
set -euo pipefail

soon=90
images=0
raw=0
while getopts "s:it" opt; do
  case $opt in
    s) soon=$OPTARG ;;
    i) images=1 ;;
    t) raw=1 ;;
    *) exit 2 ;;
  esac
done
shift $((OPTIND - 1))

here=$(cd "$(dirname "$0")" && pwd)
map="$here/../references/image-products.tsv"
cache=$(mktemp -d)
trap 'rm -rf "$cache"' EXIT
today=$(date -u +%F)

# Read "a b" pairs from the arguments, or lines from stdin when there are none.
if (($# > 0)); then
  input=$(printf '%s %s\n' "$@")
else
  input=$(cat)
fi

product_of_image() { # repo without tag -> product, or empty
  local repo=$1 pattern product
  while IFS=$'\t' read -r pattern product; do
    [[ -z $pattern || $pattern == \#* ]] && continue
    if [[ $repo =~ $pattern ]]; then
      echo "$product"
      return
    fi
  done <"$map"
}

fetch() { # product -> path of cached JSON, or empty when not tracked
  local file="$cache/$1.json"
  if [[ ! -e $file ]]; then
    curl -fsSL -m 30 "https://endoflife.date/api/v1/products/$1" -o "$file" 2>/dev/null || : >"$file"
  fi
  [[ -s $file ]] && echo "$file"
}

row() { printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$@"; }

rows=$(
  row PRODUCT VERSION CYCLE STATUS EOL LATEST-IN-CYCLE NEWEST-CYCLE NOTE
  while read -r first second _; do
    [[ -z ${first:-} ]] && continue
    autonote=""
    if ((images)); then
      image=${first%%@*}
      if [[ ${image##*/} == *:* ]]; then
        tag=${image##*:}
        repo=${image%:*}
      else
        tag=latest
        repo=$image
      fi
      product=$(product_of_image "$repo")
      version=$tag
      if [[ -z $product ]]; then
        # Not in the map: try the last path segment as a product name or alias.
        guess=$(tr '[:upper:]' '[:lower:]' <<<"${repo##*/}")
        if [[ -n $(fetch "$guess") ]]; then
          product=$guess
          autonote="matched by name, verify the tag is the product version"
        else
          row "$repo" "$tag" - UNKNOWN - - - "not mapped, no product named \"$guess\" (add to references/image-products.tsv)"
          continue
        fi
      fi
    else
      product=$first
      version=${second:-}
    fi

    # First dotted number in the tag ("v1.2.3", "distroless-v1.37-latest"), else a plain number ("17").
    number=$(grep -oE '[0-9]+(\.[0-9]+)+' <<<"$version" | head -1 || true)
    [[ -z $number ]] && number=$(grep -oE '^[vV]?[0-9]+' <<<"$version" | tr -d 'vV' || true)
    if [[ ! $number =~ ^[0-9]+(\.[0-9]+)*$ ]]; then
      row "$product" "$version" - UNKNOWN - - - "no version number (floating tag?)"
      continue
    fi

    file=$(fetch "$product")
    if [[ -z $file ]]; then
      row "$product" "$version" - UNKNOWN - - - "not tracked by endoflife.date"
      continue
    fi

    cycle=$number
    found=""
    while :; do
      found=$(jq -c --arg c "$cycle" '.result.releases[] | select(.name == $c)' "$file")
      [[ -n $found ]] && break
      [[ $cycle == *.* ]] || break
      cycle=${cycle%.*}
    done
    if [[ -z $found ]]; then
      row "$product" "$version" - UNKNOWN - - - "no release cycle matches"
      continue
    fi

    newest=$(jq -r '.result.releases[0].name' "$file")
    jq -r --arg p "$product" --arg v "$version" --arg n "$newest" --arg today "$today" --argjson soon "$soon" --arg an "$autonote" '
      def days($d): (($d | strptime("%Y-%m-%d") | mktime) - ($today | strptime("%Y-%m-%d") | mktime)) / 86400 | floor;
      (.eolFrom) as $eol
      | (if .isEol == true then "EOL"
         elif $eol == null or $eol == false then (if .isMaintained == false then "NOT-MAINTAINED" else "OK" end)
         elif days($eol) <= $soon then "EOL-SOON"
         else "OK" end) as $status
      | [$p, $v, .name, $status, ($eol // "-" | tostring), (.latest.name // "-"),
         $n, ([(if $eol == null or $eol == false then "no end of life date" else empty end), (if $an != "" then $an else empty end)] | join("; "))]
      | @tsv' <<<"$found"
  done <<<"$input"
)

if ((raw)); then
  printf '%s\n' "$rows"
else
  # Default view: a marker column (red = past EOL, yellow = EOL within the window), worst rows first.
  {
    printf '%s\n' "$rows" | head -1 | awk -F'\t' -v OFS='\t' '{ print "!", $0 }'
    printf '%s\n' "$rows" | tail -n +2 | awk -F'\t' -v OFS='\t' '
      $4 == "EOL"            { print 1, "🔴", $0; next }
      $4 == "EOL-SOON"       { print 2, "🟡", $0; next }
      $4 == "NOT-MAINTAINED" { print 3, "⚪", $0; next }
      $4 == "UNKNOWN"        { print 5, "❔", $0; next }
                             { print 4, "🟢", $0 }' | sort -s -t $'\t' -k1,1n | cut -f2-
  } | { if command -v column >/dev/null; then column -t -s $'\t'; else cat; fi; }
fi
