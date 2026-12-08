# Extensions

`manifest.txt` is the machine-readable list; this file explains it.

Format: `<addon-id>` `<TAB>` `<xpi-url>` `<TAB>` `<name>`. Lines starting with
`#` are ignored, so commenting a line out is how you exclude an extension. The
installer skips ids whose XPI is already in the profile.

| Extension | Id | Why it is here |
| --- | --- | --- |
| LocalCDN | `{b86e4813-687a-43e6-ab65-0bde4ab75758}` | Redirects requests for common libraries (jQuery, Angular, fonts) to a local copy: fewer third parties seeing browsing patterns, and pages still work offline-ish for those assets |
| ClearURLs | `{74145f27-f039-47ce-a470-a662b129930a}` | Removes `utm_*` and friends from links before the request goes out |
| Privacy Badger | `jid1-MnnxcxisBPnSXQ@jetpack` | Behavioural blocker: blocks a domain once it is seen tracking across sites, without a static list |
| Cookie AutoDelete | `CookieAutoDelete@kennydo.com` | Deletes cookies and site data when the last tab of a domain closes; everything else is whitelisted by hand |
| SponsorBlock | `sponsorBlocker@ajay.app` | Skips sponsor segments in YouTube videos using a community database |
| Dark Reader | `addon@darkreader.org` | Injects a dark theme into sites that do not ship one |

## Not automated

**Bitwarden** (`{446900e4-71c2-419f-a6a7-df9c091e268b}`) is present in the source
profile. The line is commented out on purpose: a password manager is a decision
about credentials, not a cosmetic default, and running a script should not
silently replace or duplicate one you already use. Uncomment the line if you want
it; nothing about it needs configuration from this repo.

**Two private addons** from the source profile are excluded: a local tab-session
addon and a personal LLM summariser. Neither is published on
AMO, so there is no reproducible URL to install from, and neither is needed for
the theme or the settings.

## Notes

- Every URL in `manifest.txt` is the `latest.xpi` endpoint of addons.mozilla.org,
  so the installer always gets a current, signed build. The consequence is that
  the versions will be newer than the ones in the screenshot.
- The filename of each downloaded XPI must be `<addon-id>.xpi`; that is how
  Firefox matches a file in `<profile>/extensions/` to an addon. The installer
  takes the id from column one, so do not rename that column.
- If you install by hand instead, remove the two `extensions.*Scopes` lines at the
  end of `prefs/user.js`: they exist only to let Firefox adopt sideloaded XPIs
  without a confirmation step.
