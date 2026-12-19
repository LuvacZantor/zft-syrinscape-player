# Development handoff

See PROJECT_STATUS.md for baseline and remote source state.

## Scope
Player-first operation. Preserve the original ZIP (no alterations) and MIT license, with the vendor files byte-for-byte. Correct runtime module ID references; predecessor names remain only where required to read legacy data. Source workflow is retained in docs/history as reference; it is not enabled for automatic release. Source includes upstream development tools and assets; no repository promotion or installation occurred.

## Live acceptance on Foundry 14.371
- **Load:** Enable only the new module in an isolated world. Missing token should produce a GM warning without disabling normal Foundry audio. With an authorized token, unlock browser audio and confirm [ZFT] connection active.
- **Volume:** Check Playlists sidebar and package settings as GM/player. Set 0%, 50%, 100% and move native ambient volume independently. Verify audible difference and persistence after reload, absence of duplicate sliders, popout/partial rerender behavior.
- **Legacy:** In an isolated V14 world that already contains predecessor data, confirm existing playlists, macros, folder and local setting still work, including zero volume; compare original flags/IDs before/after. Do not copy V13 data into V14.
- **Browser:** Empty cache: browser opens and allows Refresh Listing. Check filter tag input, library refresh, multiple selected sounds, old macros, playlist creation, drag to hotbar and to playlist.
- **Authority:** With two GMs and two players, trigger one mood, then a one-shot from a playlist and macro. Verify one outbound request per action on active GM, no duplicate audible trigger; check GM handoff and clients joining late.
- **State:** Check mood and element icons for local, playlist, macro and remote-started sounds; stop all and verify state. Test a repeating element and overlapping one-shots. Playback state is event/snapshot-based; real backend semantics remain unverified.
- **Recovery:** disconnect/reconnect network, verify vendor socket backoff and renewed state; confirm session setting reaches other clients; reload if necessary. Verify error notification after failed playback or refresh and prior cached listing survives a failed refresh.
- **Ordinary audio regression:** normal native playlist, ambient, interface sound unchanged. Note any error or unusual behavior in browser console, but never share actual tokens.
- **Rollback:** disable new module and re-enable predecessor only in the original appropriate environment. No previous data is intentionally removed. For V14 use existing V14 test backup; do not copy V13 worlds.

Owner-reported sidebar volume PASS: older fork disabled, then only new player volume slider remained and worked. Other live cases NOT TESTED. Local tests use mocks, no live Syrinscape account/network. Optional favorites/search enhancements, ducking, output device selection are deferred. Remote browser launch remains legacy convenience, not a development focus.

Build: run `python3 tools/build.py <output-dir>` with Node.js available to create manual package and build evidence. No version-specific release URLs until authorized publishing.

Separate future project: GM-only client audio level monitoring/management across Foundry channels and optional Syrinscape support. Discussed, not implemented or authorized here.
