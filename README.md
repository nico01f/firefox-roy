# Firefox "Roy"

A reproducible Firefox setup: one custom chrome theme, one `user.js`, six
extensions. Everything lives in this repository and an installer puts it into a
profile in a few seconds, after backing up whatever was there.

It is not a distribution and it does not bundle anything from Mozilla. The theme
is plain `userChrome.css`, the settings are plain prefs, the extensions are
signed builds downloaded from addons.mozilla.org.

![Roy theme: vertical tab strip, compact toolbar, centred address bar](docs/theme-light.png)

Vertical tabs, 34 px navigation bar, one 560 px address bar centred in the
window, pearl-grey surfaces in light mode and graphite in dark mode, following
the OS appearance through `light-dark()`.

Tested on macOS (Apple Silicon) with Firefox 161 and 162. Linux is handled by the
installer but has not been tested by the author.

---

## Install

```sh
git clone https://github.com/nico01f/firefox-roy.git
cd firefox-roy
./install.sh
```

Then **quit Firefox completely and start it again**. `userChrome.css` and
`userContent.css` are read once, at startup; a running instance will not pick
them up.

The installer:

1. finds the default profile (`installs.ini` / `profiles.ini`, or `--profile`);
2. copies `chrome/` and `prefs.js` into
   `backup-firefox-roy-<timestamp>/` inside the profile;
3. writes `chrome/userChrome.css`, `chrome/userContent.css` and `user.js`;
4. downloads each extension from the list in `extensions/manifest.txt` into
   `<profile>/extensions/<addon-id>.xpi`.

Useful flags:

```
--no-extensions          theme and prefs only
--profile "/path/to/profile"
--check                  report what the profile actually has applied
--dry-run                print the plan, touch nothing
--yes                    skip the "Firefox is running" prompt
```

### Revert

```sh
cd "<your profile>"
mv user.js user.js.bak
rm -rf chrome
cp -R backup-firefox-roy-<timestamp>/chrome ./chrome   # or delete it to go stock
cp backup-firefox-roy-<timestamp>/prefs.js ./prefs.js  # only if you want the old prefs back
```

Restart Firefox. Extensions installed by the script stay until you remove them
in `about:addons`.

---

## What is in here

```
chrome/userChrome.css        theme: tab strip, nav bar, url bar, sidebar, buttons
chrome/userContent.css       about:blank / new tab / home painted in the same greys
prefs/user.js                settings, grouped and commented
extensions/manifest.txt      addon id, AMO URL and name, one per line
extensions/README.md         why those extensions, and what is deliberately absent
install.sh                   installer and verifier
docs/DECISIONS.md            why each choice was made, and the exceptions
docs/theme-light.png         screenshot
```

---

## The theme

Fork of the concept **"Firefox Browser UI Redesign" by Emmanuel Roy**
(<https://dribbble.com/shots/9122249>) translated to the real browser chrome:
horizontal tabs sitting in the titlebar as almost-rectangular pills with a
hairline, a low navigation bar with loose icons, one wide sunken address field,
and a single warm accent.

How it is built:

- **One token block.** Heights, radii and colours live in `:root` as `--roy-*`
  custom properties. When Firefox shifts a padding, the fix is one number, not a
  hunt through selectors.
- **One palette, two appearances.** Every surface is
  `light-dark(<light>, <dark>)`, so the chrome follows the OS appearance
  without a hand-written theme pref and without a second palette to maintain.
- **Density is a pref, not CSS.** `browser.uidensity=1` (compact) does most of
  the shrinking. The CSS only covers what compact density does not touch: the
  vertical tab strip, the sidebar header and the navigation bar.
- **Orientation-aware.** The tab strip is styled per
  `#tabbrowser-tabs[orient="horizontal"]` / `[orient="vertical"]`: a 26 px row
  works in the titlebar and reads collapsed as a 30 px sidebar row, so the two
  branches do not share numbers.

Main measurements (light mode):

| Piece | Value |
| --- | --- |
| Tab row | 26 px horizontal / 30 px vertical, radius 4 / 6 px |
| Navigation bar | 34 px |
| Address bar | 560 px wide, centred, 26 px tall, radius 8 px |
| Sidebar minimum | 236 px |
| Accessible accent | Firefox orange on the `+` button only |
| Text | `#3b3b40` body, dim passes AA 4.5:1 on all three surfaces |

`userContent.css` paints `about:blank`, the new tab page and `about:home` in
`#f7f7f9` / `#17171a` so the jump from chrome to page is not visible.

---

## Settings

`prefs/user.js` holds 128 prefs in thirteen commented blocks. Read the file; here
is what each block is for and the few you will notice.

| Block | What it changes |
| --- | --- |
| Theme plumbing | `toolkit.legacyUserProfileCustomizations.stylesheets=true`, without it no CSS loads |
| Interface | Compact density, vertical tabs, tabs in titlebar, no bookmark bar, no tab groups |
| New tab | No sponsored tiles, no top stories, no widgets |
| URL bar | No search-trending suggestions, no group labels, DuckDuckGo placeholder |
| Privacy | Strict content blocking, fingerprinting protection, GPC, query stripping, bounce tracking |
| Security | HTTPS-only, punycode display, no JS in PDFs, no OCSP round trips |
| No phone-home | Telemetry, studies, crash pings and password capture off |
| Network | No page/DNS prefetch, trimmed referrer cross-origin |
| Performance | 1 GiB disk cache, warm content processes, `initialpaint.delay=0`, MSD scroll physics |
| Typography | macOS font families and 17 px base size |
| Fullscreen | No transition, no "press ESC" overlay |
| Downloads | Downloads start in the temp dir, PDFs open inline, nothing added to Recents |
| Extensions | The two `Scopes` prefs that let Firefox adopt sideloaded XPIs |

Because it is a `user.js`, Firefox re-applies every line at each start: the file
wins over `about:config`, and deleting a line is how you give control back.

**Not included on purpose:** anything that identifies the machine or the account
(sync device name, profile and machine ids, push ids, impression ids, extension
storage uuids, search region), plus history, bookmarks, logins, cookies and the
toolbar layout (`browser.uiCustomization.state`, which is bound to the exact set
of installed extension buttons). See `docs/DECISIONS.md`.

---

## Extensions

| Extension | What it is for |
| --- | --- |
| [LocalCDN](https://addons.mozilla.org/firefox/addon/localcdn-fork-of-decentraleyes/) | Serves common JS libraries locally instead of from third-party CDNs |
| [ClearURLs](https://addons.mozilla.org/firefox/addon/clearurls/) | Strips tracking parameters from URLs |
| [Privacy Badger](https://addons.mozilla.org/firefox/addon/privacy-badger17/) | Learns and blocks trackers by behaviour, not blocklists |
| [Cookie AutoDelete](https://addons.mozilla.org/firefox/addon/cookie-autodelete/) | Deletes site cookies when the tab closes, whitelist-first |
| [SponsorBlock](https://addons.mozilla.org/firefox/addon/sponsorblock/) | Skips sponsor segments on YouTube |
| [Dark Reader](https://addons.mozilla.org/firefox/addon/darkreader/) | Dark rendering for sites that only ship a light theme |

They are downloaded as signed XPIs and dropped into the profile, which is why
`user.js` sets `extensions.autoDisableScopes` and `extensions.sideloadScopes` to
`0`. Firefox adopts them on the next start, already enabled.

Deliberately absent: a password manager (install it by hand, the line in
`extensions/manifest.txt` is commented out), and two private personal addons
from the original profile. Details in `extensions/README.md`.

---

## Verify

```sh
./install.sh --check
```

It prints the three files, the effective values of the prefs that matter (read
from `prefs.js`, i.e. what Firefox actually persisted), and the number of XPIs in
the profile.

Manual spot checks, after a restart:

- `about:config` → `toolkit.legacyUserProfileCustomizations.stylesheets` is `true`;
- `about:addons` → the six extensions are enabled;
- `about:support` → "Profile Folder" shows the profile you installed into;
- the window: tab strip on the left, 34 px bar, centred address bar.

---

## Caveats

**`userChrome.css` is unsupported.** Mozilla does not guarantee internal
selectors between releases, so a Firefox update can break the layout. The theme
survives upgrades when the change only touches tokens (which are isolated in
`:root`); a structural change means editing a selector. If the window comes back
looking half-styled after an update, that is the cause, not the installer.

**Do not run Firefox with `--marionette` for daily use.** It draws a small robot
icon inside the address bar, which users often report as "a strange element in
the design". It is a debugging flag.

**Extensions can be disabled after a profile refresh.** If `about:addons` shows
them greyed out, set `extensions.autoDisableScopes` back to `0` and re-enable
them once.

---

## Credits

- Visual concept: Emmanuel Roy, "Firefox Browser UI Redesign".
- Everything else: plain Firefox `userChrome.css` and prefs, no build step, no
  patches to the application.

## License

MIT. The theme CSS is an adaptation of a design concept and carries the same
license.
