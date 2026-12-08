# Decisions

Why this repository looks the way it does. Every entry is here so a later
session (mine or someone else's) does not undo a choice that was already
considered.

## Scope: what was exported and from where

The source is a working profile on Firefox 162.0, macOS 26, Apple Silicon
(profile `qne02wcl.default-release`). The export consists of exactly three
things: the two style sheets, the prefs, and the add-on list.

Two things were found in the source profile and deliberately left out:

- **Stray CSS files at the profile root** (`cleaner_extensions_menu.css`,
  `ublock-icon-change.css`, `white_github_icon_in_bookmarks.css`, ...). Firefox
  only loads `chrome/userChrome.css` and `chrome/userContent.css`; those files at
  the profile root do nothing. They are leftovers from experimenting with
  third-party packs and are not part of the theme.
- **Two private personal addons** (a local tab-session addon and a personal LLM
  summariser, neither published on AMO) and the password manager. See
  `extensions/README.md`.

The source profile had **no `user.js`**. Its configuration lived only in
`prefs.js`, which is written by Firefox as a side effect and drifts silently:
change something in `about:config`, or let an update migrate a pref, and the
"configuration" is no longer what it was. Publishing it as `user.js` is the
whole point of this repo.

## Theme

**Custom `userChrome.css`, not a theme from the add-on catalogue.** A catalogue
theme only recolours what Mozilla exposes; it cannot move the address bar, thin
the tab strip or restyle the sidebar. The catalogue themes that do change
colours would fight the palette. The original profile did have `nova-flare` and
`nova-sun` installed, both inactive, with `default-theme@mozilla.org` active:
the visual identity was always the CSS.

**`light-dark()` for both appearances.** One token list, two values per token.
Forcing a palette through `browser.theme.toolbar-theme` / `content-theme` or
`ui.systemUsesDarkTheme` means maintaining a second palette and a pref that
Firefox resets on start anyway (it mirrors the OS). `ui.systemUsesDarkTheme` is
read at startup and cannot be used to preview dark mode on a light desktop; if
you need a dark screenshot, set the system appearance.

**Density comes from `browser.uidensity=1`,** which gives 26 px tabs and tighter
buttons. The CSS only covers what compact density does not: the vertical tab
strip, the sidebar header, the nav bar. Doing the whole thing in CSS is more
code and breaks more often.

**Horizontal and vertical tab strips are styled separately.** A 26 px row with
`padding-inline: 0` is right in the titlebar and collapsed in a 236 px sidebar,
where titles wrap. Vertical rows are 30 px with 6 px radius, 6/8 px padding and a
12.5 px title.

**The address bar is centred with layout, not `transform`.** `#urlbarView`
recomputes its position from the real geometry of `#urlbar-container`, so a
`translateX` centres the field and throws the results dropdown 55 px to the side.
It uses `flex: 0 1 560px` + `margin-inline: auto`, and the imbalance of the left
button group is compensated with a `margin-inline-end` on its last button. That
constant (`--roy-urlbar-shift: 55px`) is measured, and it changes if the user
adds or removes toolbar buttons.

**The focus ring of the address bar is neutralised through custom properties.**
The ring is drawn inside a shadow root and no selector reaches it;
`--urlbar-input-container-outline-open*` and `--toolbar-field-border-color-focus`
are set to the theme values instead, which is what actually crosses that
boundary.

**The `+` of the new tab button is drawn with `::after` text.** In this build the
SVG icon computes almost white on white and the `fill` declarations do not take.
Same idea in vertical mode, where the button is `#vertical-tabs-newtab-button`.

## Prefs

**`media.av1.enabled=false`.** Software AV1 decode on Apple Silicon costs battery
and heat, and the hardware path does not exist. Sections that need AV1 fall back
to VP9/H264 with no visible difference for normal use. Reverse this line if you
watch a lot of AV1 content.

**`browser.cache.disk.capacity=1048576` plus `smart_size.enabled=false`.** The
1 GiB cache is the single change that is actually measurable on repeated loads;
`smart_size` otherwise resizes it back down and silently discards the setting.

**`nglayout.initialpaint.delay=0` + warm content processes.** These affect how
fast a page starts painting. They are not measurable from inside the browser, so
they are declared, not claimed: this repo does not claim a speed number for them.

**`security.OCSP.enabled=0`.** This is a privacy choice with a security cost: no
real-time revocation query per connection, so a revoked certificate is not caught
at handshake time. It is kept because it was the state of the exported profile,
and it is the one line in `user.js` that a cautious reader should remove first.

**`browser.safebrowsing.downloads.remote.enabled=false`.** Keeps the local
blocklists and drops the per-download metadata sent to Google.

**`breakpad.reportURL=""` and `datareporting.*uploadEnabled=false`.** No crash
payloads and no telemetry leave the machine. Note that `breakpad.reportURL=""` is
a blunt instrument: it stops the upload path entirely.

**`signon.rememberSignons=false`.** Passwords are not stored by the browser;
that is why a password manager is recommended rather than automated.

**`browser.uiCustomization.state` was not exported.** It is the toolbar layout
and it is bound to the exact ids of the installed extension buttons; restoring it
into another profile leaves dangling buttons. Layout it by hand once.

## Extensions

**No uBlock Origin, although the profile's toolbar state still mentions it.**
At export time uBlock Origin was *not* installed: its id survives in
`browser.uiCustomization` from an earlier install. The active blockers were
Privacy Badger and LocalCDN. Reproducing the profile means reproducing what was
there, not what a config "should" have.

**LocalCDN and ClearURLs both rewrite URLs and overlap slightly.** Kept because
they cover different things: LocalCDN intercepts library requests from CDNs,
ClearURLs removes tracking parameters from navigation.

**A password manager is not automated.** The Bitwarden line in
`extensions/manifest.txt` is commented out. Installing a password manager
silently, in a script that somebody may run on a machine that already has one, is
not a good default.

**Sideloading instead of the add-on install flow.** The installer drops signed
XPIs into `<profile>/extensions/` and sets `extensions.autoDisableScopes=0` and
`extensions.sideloadScopes=0` so Firefox adopts them enabled. The alternative —
opening each AMO page and clicking Install — is not reproducible, and driving
`AddonManager` from a script requires a Marionette session, i.e. a debugging flag
in daily use.

## Verification performed before publishing

- The installer was run against an empty throwaway profile, then Firefox was
  started on that profile and inspected through Marionette:
  `toolkit.legacyUserProfileCustomizations.stylesheets=true`,
  `browser.uidensity=1`, `sidebar.verticalTabs=true`,
  `browser.contentblocking.category=strict`,
  `privacy.fingerprintingProtection=true`,
  `dom.security.https_only_mode=true`, `browser.cache.disk.capacity=1048576`,
  `media.av1.enabled=false`, `signon.rememberSignons=false`.
- All six extensions came up `isActive=true`, `userDisabled=false`, from the
  profile, at the versions AMO served that day.
- Computed geometry of the live window: nav bar 34 px, `#urlbar` 560x26 at x=415
  in a 1280 px window, `.urlbar-background` `rgb(231,231,234)` with 8 px radius,
  selected tab `rgb(255,255,255)` with a 1 px shadow, sidebar tab row 30 px.
- The screenshot in `docs/` is a real capture of that profile, not a mockup.

## Upgrade breakage

`userChrome.css` is not a supported API. When a Firefox update lands:

1. check whether the window still has the layout (sidebar strip, 34 px bar,
   centred address bar);
2. if it is half-styled, read the computed styles of the broken piece before
   editing anything: the usual cause is a renamed internal id or a new wrapper
   element, not a changed token;
3. fix the selector, and if a magic number was involved, measure it instead of
   guessing;
4. update the table in `README.md` if a measurement changed.

The tokens in `:root` are the part that survives; the selectors are the part that
rots. Keep new rules on the same convention so the next update is a one-line fix.

## Known limits

- The 55 px centring compensation assumes the default three-button left group.
- `#urlbarView` opens at the position of the field only because centring uses
  layout, not a transform. Do not "simplify" that.
- No dark screenshot is published: this desktop is in light mode and Firefox
  ignores a forced `ui.systemUsesDarkTheme` at startup. The dark values are the
  second argument of each `light-dark()` in `chrome/userChrome.css`.
- Linux installation is implemented (paths, `profiles.ini`) but untested.
