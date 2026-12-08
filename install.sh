#!/usr/bin/env bash
# ============================================================================
#  Firefox "Roy" profile installer
#  ---------------------------------------------------------------------------
#  Copies the theme (chrome/*.css), the prefs (prefs/user.js) and, optionally,
#  the signed AMO extensions into an existing Firefox profile.
#
#  Everything it touches is backed up first, inside the profile, under
#  backup-firefox-roy-<timestamp>/
#
#  Usage:
#     ./install.sh                      # theme + prefs + extensions
#     ./install.sh --no-extensions      # theme + prefs only
#     ./install.sh --profile "/path/to/profile"   # pick a profile explicitly
#     ./install.sh --check              # report what is actually applied
#     ./install.sh --dry-run            # show what would happen, touch nothing
#     ./install.sh --yes                # do not ask for confirmation
#
#  Tested on: macOS 26 (Firefox 162). Linux paths are handled, untested here.
# ============================================================================
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROFILE=""
DO_EXTENSIONS=1
DRY_RUN=0
CHECK_ONLY=0
ASSUME_YES=0

while [ $# -gt 0 ]; do
  case "$1" in
    --profile)        PROFILE="${2:-}"; shift 2 ;;
    --no-extensions)  DO_EXTENSIONS=0; shift ;;
    --check)          CHECK_ONLY=1; shift ;;
    --dry-run)        DRY_RUN=1; shift ;;
    -y|--yes)         ASSUME_YES=1; shift ;;
    -h|--help)        sed -n '2,25p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "unknown option: $1" >&2; exit 2 ;;
  esac
done

say()  { printf '%s\n' "$*"; }
warn() { printf 'warning: %s\n' "$*" >&2; }
die()  { printf 'error: %s\n' "$*" >&2; exit 1; }
run()  { if [ "$DRY_RUN" -eq 1 ]; then say "  would run: $*"; else "$@"; fi; }

# ---------------------------------------------------------------- firefox dir
find_firefox_dir() {
  local candidates
  if [ "$(uname -s)" = "Darwin" ]; then
    candidates="$HOME/Library/Application Support/Firefox"
  else
    candidates="${XDG_CONFIG_HOME:-$HOME/.config}/mozilla/firefox
$HOME/.mozilla/firefox
$HOME/snap/firefox/common/.mozilla/firefox"
  fi
  local dir
  for dir in $candidates; do
    if [ -f "$dir/profiles.ini" ] || [ -f "$dir/installs.ini" ]; then
      printf '%s\n' "$dir"; return 0
    fi
  done
  return 1
}

# ------------------------------------------------------------ default profile
default_profile() {
  local ffdir="$1" prof=""
  if [ -f "$ffdir/installs.ini" ]; then
    prof="$(awk -F= '/^Default=/{print $2; exit}' "$ffdir/installs.ini")"
  fi
  if [ -z "$prof" ] && [ -f "$ffdir/profiles.ini" ]; then
    prof="$(awk -F= '
      /^\[Profile/ { inblock=1; path=""; def="" }
      /^Path=/     { if (inblock) path=$2 }
      /^Default=1/ { if (inblock) def=path }
      END { if (def!="") print def; else print path }
    ' "$ffdir/profiles.ini")"
  fi
  [ -n "$prof" ] || return 1
  case "$prof" in /*) printf '%s\n' "$prof" ;; *) printf '%s\n' "$ffdir/$prof" ;; esac
}

if [ -n "$PROFILE" ]; then
  PROFILE="${PROFILE%/}"
elif PROFILE="$(default_profile "$(find_firefox_dir)")"; then
  :
else
  die "no Firefox profile found. Close Firefox once, or pass --profile /path/to/profile."
fi
[ -d "$PROFILE" ] || die "profile directory does not exist: $PROFILE"

# ------------------------------------------------------------------- --check
if [ "$CHECK_ONLY" -eq 1 ]; then
  say "profile: $PROFILE"
  say ""
  say "files:"
  for f in chrome/userChrome.css chrome/userContent.css user.js; do
    if [ -f "$PROFILE/$f" ]; then
      printf '  ok    %-26s %6s bytes\n' "$f" "$(wc -c <"$PROFILE/$f" | tr -d ' ')"
    else
      printf '  MISS  %s\n' "$f"
    fi
  done

  say ""
  say "prefs (from prefs.js, i.e. what Firefox actually persisted):"
  if [ -f "$PROFILE/prefs.js" ]; then
    for p in toolkit.legacyUserProfileCustomizations.stylesheets browser.uidensity \
             sidebar.verticalTabs browser.contentblocking.category \
             privacy.fingerprintingProtection dom.security.https_only_mode \
             browser.cache.disk.capacity media.av1.enabled \
             signon.rememberSignons datareporting.healthreport.uploadEnabled; do
      line="$(grep -m1 "user_pref(\"$p\"" "$PROFILE/prefs.js" || true)"
      if [ -n "$line" ]; then
        printf '  %s\n' "$(printf '%s' "$line" | sed 's/^user_pref(//; s/);$//')"
      else
        printf '  %-52s (not in prefs.js: build default)\n' "$p"
      fi
    done
  else
    say "  prefs.js not found (profile never started?)"
  fi

  say ""
  say "extensions:"
  extdir="$PROFILE/extensions"
  if [ -d "$extdir" ]; then
    n=$(find "$extdir" -maxdepth 1 -name '*.xpi' | wc -l | tr -d ' ')
    say "  $n XPI file(s) in $extdir"
  else
    say "  no extensions directory"
  fi
  say ""
  say "If userChrome.css is present but the window looks stock, restart Firefox:"
  say "the style sheets are only read at startup."
  exit 0
fi

# --------------------------------------------------------------- precondition
if pgrep -x firefox >/dev/null 2>&1 || pgrep -x firefox-bin >/dev/null 2>&1; then
  warn "Firefox is running. New extensions are picked up on start and the style"
  warn "sheets are only read at startup, so close Firefox first for a clean result."
  if [ "$ASSUME_YES" -eq 0 ] && [ "$DRY_RUN" -eq 0 ]; then
    printf 'continue anyway? [y/N] '
    read -r answer
    case "$answer" in y|Y|yes|YES) ;; *) die "aborted";; esac
  fi
fi

say "profile: $PROFILE"
STAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP="$PROFILE/backup-firefox-roy-$STAMP"

if [ "$DRY_RUN" -eq 0 ]; then
  mkdir -p "$BACKUP"
  [ -d "$PROFILE/chrome" ] && cp -R "$PROFILE/chrome" "$BACKUP/chrome"
  [ -f "$PROFILE/user.js" ] && cp "$PROFILE/user.js" "$BACKUP/user.js"
  [ -f "$PROFILE/prefs.js" ] && cp "$PROFILE/prefs.js" "$BACKUP/prefs.js"
  say "backup:  $BACKUP"
else
  say "backup:  $BACKUP (dry run)"
fi

# ------------------------------------------------------------------- css
run mkdir -p "$PROFILE/chrome"
for f in userChrome.css userContent.css; do
  [ -f "$REPO_DIR/chrome/$f" ] || die "missing $REPO_DIR/chrome/$f"
  run cp "$REPO_DIR/chrome/$f" "$PROFILE/chrome/$f"
  say "css:     chrome/$f"
done

# ------------------------------------------------------------------- prefs
run cp "$REPO_DIR/prefs/user.js" "$PROFILE/user.js"
say "prefs:   user.js ($(grep -c '^user_pref' "$REPO_DIR/prefs/user.js") prefs)"

# -------------------------------------------------------------- extensions
if [ "$DO_EXTENSIONS" -eq 1 ]; then
  mkdir -p "$PROFILE/extensions"
  ok=0; skipped=0
  while IFS= read -r line || [ -n "$line" ]; do
    case "$(printf '%s' "$line" | tr -d ' ')" in ''|'#'*) continue ;; esac
    id="$(printf '%s' "$line" | cut -f1)"
    url="$(printf '%s' "$line" | cut -f2)"
    name="$(printf '%s' "$line" | cut -f3)"
    [ -n "$name" ] || name="$id"
    target="$PROFILE/extensions/$id.xpi"
    if [ -f "$target" ]; then
      say "ext:     $name (already present)"; continue
    fi
    if [ "$DRY_RUN" -eq 1 ]; then
      say "ext:     would fetch $name"; continue
    fi
    tmp="$(mktemp "${TMPDIR:-/tmp}/roy-xpi.XXXXXX")"
    if curl -fsSL --retry 3 --max-time 120 -o "$tmp" "$url" \
       && [ "$(head -c2 "$tmp")" = "PK" ] && [ "$(wc -c <"$tmp" | tr -d ' ')" -gt 10000 ]; then
      mv "$tmp" "$target"; ok=$((ok+1))
      say "ext:     $name"
    else
      rm -f "$tmp"; skipped=$((skipped+1))
      warn "could not fetch $name from $url"
    fi
  done < "$REPO_DIR/extensions/manifest.txt"
  if [ "$DRY_RUN" -eq 0 ]; then
    say "ext:     $ok installed, $skipped failed"
  fi
fi

# ------------------------------------------------------------------- summary
say ""
say "done. Next steps:"
say "  1. start Firefox normally (NOT with --marionette: that draws a robot icon"
say "     inside the address bar);"
say "  2. open about:addons and confirm the extensions are enabled;"
say "  3. run ./install.sh --check to see what Firefox persisted."
say ""
say "The style sheets are read once, at startup: if the window looks unchanged,"
say "quit Firefox completely and open it again."
say ""
say "If Firefox updated and the theme broke, see docs/DECISIONS.md (section"
say "'Upgrade breakage') before editing the CSS."
