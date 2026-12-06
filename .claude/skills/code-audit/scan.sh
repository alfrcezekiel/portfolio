#!/usr/bin/env bash
# Scans recent changes for exposed credentials and private data.
# Usage: scan.sh [base]   (base: a commit to diff against; default HEAD = uncommitted work)
# Prints file:line and the rule that matched. Secret values are masked; never echo them in full.
set -uo pipefail

base="${1:-HEAD}"
root="$(git rev-parse --show-toplevel)" || exit 2
cd "$root" || exit 2

# Files in scope: changed since $base (staged or not) plus untracked, minus deleted.
mapfile -t files < <(
  {
    git diff --name-only --diff-filter=d "$base" --
    git diff --name-only --diff-filter=d --cached "$base" --
    git ls-files --others --exclude-standard
  } | sort -u | grep -vE '^(package-lock\.json|.*\.(png|jpe?g|webp|gif|ico|pdf|woff2?|zip|mp4))$'
)

if [ "${#files[@]}" -eq 0 ]; then
  echo "No changed files since $base."
  exit 0
fi

# name|extended regex
rules=(
  "private key block|-----BEGIN ([A-Z]+ )?PRIVATE KEY-----"
  "GitHub token|gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,}"
  "AWS access key|AKIA[0-9A-Z]{16}"
  "Google API key|AIza[0-9A-Za-z_-]{35}"
  "Stripe key|(sk|rk)_(live|test)_[0-9A-Za-z]{20,}"
  "Slack token|xox[abprs]-[0-9A-Za-z-]{10,}"
  "OpenAI/Anthropic key|sk-(ant-|proj-)?[A-Za-z0-9_-]{20,}"
  "Supabase service role / JWT|eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}"
  "database URL with password|(postgres(ql)?|mysql|mongodb(\+srv)?|redis|amqp)://[^:/\" ]+:[^@/\" ]+@"
  "hard-coded secret assignment|(password|passwd|pwd|secret|api[_-]?key|access[_-]?token|auth[_-]?token|client[_-]?secret)[\"']?[[:space:]]*[:=][[:space:]]*[\"'][^\"'[:space:]]{6,}[\"']"
  "secret exposed to the browser (VITE_ prefix)|VITE_[A-Z0-9_]*(SECRET|TOKEN|PASSWORD|PRIVATE|SERVICE_ROLE|KEY)[A-Z0-9_]*"
  "phone number (PH mobile)|(\+63|\b0)9[0-9]{2}[ -]?[0-9]{3}[ -]?[0-9]{4}\b"
  "GPS coordinate pair|-?[0-9]{1,2}\.[0-9]{5,}[[:space:]]*,[[:space:]]*-?1?[0-9]{1,2}\.[0-9]{5,}"
)

found=0
mask() {
  sed -E \
    -e 's#(://[^:/" ]+:)[^@/" ]+@#\1****@#g' \
    -e "s/([:=][[:space:]]*[\"'])([^\"']{2})[^\"']*([\"'])/\1\2****\3/g" \
    -e 's/([0-9]{4})[ -]?[0-9]{3}[ -]?[0-9]{4}/\1 *** ****/g' \
    -e 's/([A-Za-z0-9_+\/=-]{4})[A-Za-z0-9_+\/=-]{8,}/\1…[masked]/g'
}

for f in "${files[@]}"; do
  [ -f "$f" ] || continue
  # Env files other than the example must never be in the tree.
  case "$f" in
    .env|.env.*|*/.env|*/.env.*)
      [[ "$f" == *.example ]] || { echo "BLOCK  $f  env file in the working tree (must be git-ignored)"; found=1; }
      ;;
  esac
  for rule in "${rules[@]}"; do
    name="${rule%%|*}"
    re="${rule#*|}"
    while IFS= read -r hit; do
      [ -z "$hit" ] && continue
      line="${hit%%:*}"
      text="$(printf '%s' "${hit#*:}" | cut -c1-140 | mask)"
      echo "FLAG   $f:$line  $name  →  $text"
      found=1
    done < <(grep -nIE -i -- "$re" "$f" 2>/dev/null | grep -viE 'scan\.sh|example|placeholder|your[_-]?token|<[a-z_]+>' || true)
  done
done

# Ignored-file guard: anything git would commit that should be ignored.
for p in .env .env.local strava-export export_; do
  if git ls-files --error-unmatch "$p"* >/dev/null 2>&1; then
    echo "BLOCK  $p*  is tracked by git"
    found=1
  fi
done

if [ "$found" -eq 0 ]; then
  echo "Clean: ${#files[@]} changed file(s) scanned, no credentials or private data found."
fi
exit "$found"
