// ============================================================================
//  Firefox "Roy" profile - prefs
//  ---------------------------------------------------------------------------
//  This is a user.js. Firefox re-applies every line on each start, which means:
//    * it wins over anything you change in about:config;
//    * to undo a line, delete it here AND reset the pref in about:config.
//
//  Values were exported from a working profile on Firefox 162 / macOS / Apple
//  Silicon and are grouped by intent. Nothing machine- or account-specific
//  (no sync credentials, no profile IDs, no search history, no logins) is
//  included - see docs/DECISIONS.md.
//
//  Sections you may want to drop if you disagree: PERFORMANCE, TYPOGRAPHY.
//  Section you must keep for the theme: THEME PLUMBING.
// ============================================================================

// ----------------------------------------------------------------------------
//  THEME PLUMBING - required for chrome/userChrome.css to be loaded at all
// ----------------------------------------------------------------------------
user_pref("toolkit.legacyUserProfileCustomizations.stylesheets", true);

// ----------------------------------------------------------------------------
//  INTERFACE - compact density, vertical tabs, no bookmark bar
// ----------------------------------------------------------------------------
user_pref("browser.uidensity", 1);                        // 1 = compact: 26 px tabs, tighter buttons
user_pref("browser.compactmode.show", true);              // compact stays visible in Customize
user_pref("browser.tabs.inTitlebar", 1);                  // tabs drawn in the titlebar, no extra strip
user_pref("sidebar.verticalTabs", true);                  // Nova vertical tab strip
user_pref("sidebar.main.tools", "opentabs,aichat,history");
user_pref("sidebar.new-sidebar.has-used", true);
user_pref("sidebar.verticalTabs.dragToPinPromo.dismissed", true); // no "drag important tabs here" box
user_pref("browser.toolbars.bookmarks.visibility", "never");
user_pref("browser.tabs.groups.enabled", false);          // no tab groups (the theme has no styling for them)
user_pref("browser.tabs.groups.smart.enabled", false);
user_pref("browser.privateWindowSeparation.enabled", false);
user_pref("browser.warnOnQuitShortcut", false);
user_pref("browser.aboutConfig.showWarning", false);
user_pref("browser.aboutwelcome.enabled", false);         // no onboarding tour on first start
user_pref("browser.preferences.moreFromMozilla", false);
user_pref("accessibility.typeaheadfind.flashBar", 0);
user_pref("findbar.highlightAll", true);

// ----------------------------------------------------------------------------
//  NEW TAB - no sponsored content, no widgets, no top stories
// ----------------------------------------------------------------------------
user_pref("browser.newtabpage.activity-stream.showSponsored", false);
user_pref("browser.newtabpage.activity-stream.showSponsoredCheckboxes", false);
user_pref("browser.newtabpage.activity-stream.feeds.section.topstories", false);
user_pref("browser.newtabpage.activity-stream.widgets.enabled", false);
user_pref("browser.newtabpage.activity-stream.default.sites", "");
user_pref("browser.newtabpage.activity-stream.asrouter.userprefs.cfr.addons", false);
user_pref("browser.newtabpage.activity-stream.topSitesRows", 4);

// ----------------------------------------------------------------------------
//  URL BAR - no www/https trimming noise, no suggestion clutter
// ----------------------------------------------------------------------------
user_pref("browser.urlbar.trimHttps", true);
user_pref("browser.urlbar.groupLabels.enabled", false);
user_pref("browser.urlbar.trending.featureGate", false);
user_pref("browser.urlbar.placeholderName", "DuckDuckGo");
user_pref("browser.urlbar.placeholderName.private", "DuckDuckGo");
user_pref("browser.search.separatePrivateDefault.ui.enabled", true);

// ----------------------------------------------------------------------------
//  PRIVACY - strict tracking protection, fingerprinting protection, HTTPS only
// ----------------------------------------------------------------------------
user_pref("browser.contentblocking.category", "strict");
user_pref("privacy.trackingprotection.enabled", true);
user_pref("privacy.trackingprotection.socialtracking.enabled", true);
user_pref("privacy.trackingprotection.emailtracking.enabled", true);
user_pref("privacy.annotate_channels.strict_list.enabled", true);
user_pref("privacy.antitracking.isolateContentScriptResources", true);
user_pref("privacy.fingerprintingProtection", true);
user_pref("privacy.globalprivacycontrol.enabled", true);
user_pref("privacy.query_stripping.enabled", true);
user_pref("privacy.query_stripping.enabled.pbmode", true);
user_pref("privacy.bounceTrackingProtection.mode", 1);
user_pref("privacy.history.custom", true);
user_pref("privacy.clearOnShutdown_v2.formdata", true);

// ----------------------------------------------------------------------------
//  SECURITY - HTTPS only, no remote download scanning, no OCSP round trips
// ----------------------------------------------------------------------------
user_pref("dom.security.https_only_mode", true);
user_pref("dom.security.https_only_mode_ever_enabled", true);
user_pref("dom.security.https_only_mode_error_page_user_suggestions", true);
user_pref("browser.safebrowsing.downloads.remote.enabled", false); // keeps the local blocklist, drops the Google ping
user_pref("security.OCSP.enabled", 0);                             // no per-connection revocation lookup (see DECISIONS)
user_pref("security.ssl.treat_unsafe_negotiation_as_broken", true);
user_pref("security.tls.enable_0rtt_data", false);
user_pref("security.csp.reporting.enabled", false);
user_pref("network.IDN_show_punycode", true);                      // defeats lookalike-domain homograph attacks
user_pref("pdfjs.enableScripting", false);                         // no JS inside PDFs

// ----------------------------------------------------------------------------
//  NO PHONE-HOME - telemetry, studies, crash reports, password capture off
// ----------------------------------------------------------------------------
user_pref("datareporting.healthreport.uploadEnabled", false);
user_pref("datareporting.policy.dataSubmissionEnabled", false);
user_pref("datareporting.usage.uploadEnabled", false);
user_pref("app.shield.optoutstudies.enabled", false);
user_pref("toolkit.coverage.opt-out", true);
user_pref("toolkit.coverage.endpoint.base", "");
user_pref("browser.tabs.crashReporting.sendReport", false);
user_pref("breakpad.reportURL", "");
user_pref("browser.discovery.enabled", false);
user_pref("browser.uitour.enabled", false);
user_pref("extensions.getAddons.showPane", false);
user_pref("extensions.htmlaboutaddons.recommendations.enabled", false);
user_pref("signon.rememberSignons", false);              // passwords are not stored by Firefox
user_pref("signon.formlessCapture.enabled", false);
user_pref("signon.privateBrowsingCapture.enabled", false);
user_pref("signon.management.page.breach-alerts.enabled", false);
user_pref("extensions.formautofill.creditCards.enabled", false);
user_pref("dom.forms.autocomplete.formautofill", true);

// ----------------------------------------------------------------------------
//  NETWORK - no prefetch of pages/DNS, less referrer leakage
// ----------------------------------------------------------------------------
user_pref("network.dns.disablePrefetch", true);
user_pref("network.prefetch-next", false);
user_pref("network.http.speculative-parallel-limit", 0);
user_pref("network.http.referer.XOriginTrimmingPolicy", 2);
user_pref("network.http.referer.disallowCrossSiteRelaxingDefault.top_navigation", true);
user_pref("network.auth.subresource-http-auth-allow", 1);

// ----------------------------------------------------------------------------
//  PERFORMANCE - 1 GB disk cache, warm content processes, instant first paint
//  These are the measured part of the config (see docs/DECISIONS.md).
// ----------------------------------------------------------------------------
user_pref("browser.cache.disk.capacity", 1048576);        // 1 GiB
user_pref("browser.cache.disk.smart_size.enabled", false); // else Firefox resizes it back down
user_pref("browser.sessionstore.interval", 300000);        // write the session every 5 min, not every 15 s
user_pref("browser.tabs.remote.warmup.maxTabs", 10);
user_pref("browser.tabs.remote.warmup.unloadDelayMs", 60000);
user_pref("dom.ipc.processCount.webIsolated", 8);
user_pref("browser.sessionstore.restore_pinned_tabs_on_demand", true);
user_pref("nglayout.initialpaint.delay", 0);
user_pref("nglayout.initialpaint.delay_in_oopif", 0);
user_pref("content.notify.interval", 100000);
user_pref("network.http.max-connections", 1800);
user_pref("network.http.max-persistent-connections-per-server", 10);
user_pref("network.http.max-urgent-start-excessive-connections-per-host", 5);
user_pref("network.http.request.max-start-delay", 5);
user_pref("network.buffer.cache.count", 48);
user_pref("network.buffer.cache.size", 65535);
user_pref("network.dnsCacheEntries", 1000);
user_pref("network.dnsCacheExpiration", 3600);
user_pref("media.cache_readahead_limit", 3600);
user_pref("media.cache_resume_threshold", 1800);
user_pref("media.memory_cache_max_size", 65536);
user_pref("image.mem.decode_bytes_at_a_time", 32768);
user_pref("browser.privatebrowsing.forceMediaMemoryCache", true);
user_pref("gfx.canvas.accelerated.cache-size", 512);
user_pref("gfx.content.skia-font-cache-size", 64);
user_pref("media.av1.enabled", false);                    // no AV1 decode: on Apple Silicon it costs battery and buys nothing
user_pref("general.smoothScroll", true);
user_pref("general.smoothScroll.msdPhysics.enabled", true);
user_pref("mousewheel.default.delta_multiplier_y", 300);
user_pref("svg.context-properties.content.enabled", true);

// ----------------------------------------------------------------------------
//  FULLSCREEN - instant, no "press ESC" overlay
// ----------------------------------------------------------------------------
user_pref("full-screen-api.transition-duration.enter", "0 0");
user_pref("full-screen-api.transition-duration.leave", "0 0");
user_pref("full-screen-api.warning.timeout", 0);

// ----------------------------------------------------------------------------
//  TYPOGRAPHY - macOS families; drop this block on Linux/Windows
// ----------------------------------------------------------------------------
user_pref("font.default.x-western", "sans-serif");
user_pref("font.minimum-size.x-western", 12);
user_pref("font.size.variable.x-western", 17);
user_pref("font.name.sans-serif.x-western", "Helvetica Neue");
user_pref("font.name-list.sans-serif.x-western", "Helvetica Neue, Helvetica, Arial");
user_pref("font.name.serif.x-western", "Georgia");
user_pref("font.name-list.serif.x-western", "Georgia, Charter, Times New Roman");
user_pref("font.name.monospace.x-western", "Menlo");
user_pref("font.name-list.monospace.x-western", "Menlo, Monaco, Courier New");
user_pref("gfx.font_rendering.coretext.enabled", true);

// ----------------------------------------------------------------------------
//  DOWNLOADS
// ----------------------------------------------------------------------------
user_pref("browser.download.start_downloads_in_tmp_dir", true);
user_pref("browser.download.open_pdf_attachments_inline", true);
user_pref("browser.download.manager.addToRecentDocs", false);
user_pref("editor.truncate_user_pastes", false);
user_pref("browser.bookmarks.openInTabClosesMenu", false);

// ----------------------------------------------------------------------------
//  EXTENSIONS - the prefs the installer needs to sideload signed AMO builds
//  (see extensions/README.md; remove these two lines if you install by hand)
// ----------------------------------------------------------------------------
user_pref("extensions.autoDisableScopes", 0);
user_pref("extensions.sideloadScopes", 0);
