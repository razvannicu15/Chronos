# Chronos — project context

Verified against main 6b5efbc510f255654216279b17fa521a5e1eb861; update this document in the same PR when a contract changes. Git/PR history is the changelog.

## Architecture and compatibility
- Shared atlas UI: atlas/index.html, atlas/app.js (d3), maps and data; runs in browser and Flutter WebView. Preserve RO/EN, map/timeline/search, native vs browser behavior.
- Android: lib/main.dart hosts WebView and lib/local_server.dart serves loopback 127.0.0.1 assets, cached UI/data, pack and Wikipedia/image APIs. Native pack downloads from release data; bundled assets remain fallback. Keep API paths and JSON compatibility with shipped APKs. A push to main touching atlas/** triggers web.yml; installed APKs can apply the deployed UI at their next successful syncUi without installing a new APK. Treat web changes as production changes for both browser users and installed apps: new JS must remain compatible with the Dart server already shipped.
- UI asset updates (not APK binary installation): LocalServer.syncUi fetches files.json from web, checks MD5 of downloaded files; keep staging/fallback and manifest contract. tool/files_manifest.py generates manifest at build/deploy, excluding sw.js, .htaccess, files.json, version.txt, data/core.json, data/manifest.json, data/polity_ro.json and packs/. Never commit manifest.
- Data updates: tool/build_data.py → release data (core/manifest/packs); LocalServer uses separate data files and writes manifest last to mark completed update. Web deploy overlays downloaded data and rejects a core with counts below 85% of repo baseline for events/people/cities/spans. Preserve schemas, pack IDs, source attribution and offline fallback.
- Web offline: atlas/sw.js network-first page/JS/manifest with cache fallback, maps cache-first by map fingerprint, data/packs stale-while-revalidate, Wikipedia/Wikimedia bounded cache. Web deployment substitutes version/map hash and version.txt; missing non-navigation assets must not return HTML as success. atlas/app.js offlineAll includes map chunks and packs, plus data and manifest-listed paths under data/ (including data/trasee/), maps/, fonts/ and lib/. The first load after a deploy may still show previous data while stale-while-revalidate refreshes the cache.
- Sources/licenses: see README; Wikidata CC0, Wikipedia CC BY-SA, Cliopatria CC BY 4.0, Natural Earth public domain. Preserve attribution.

## Tests and releases
- node --check atlas/app.js; flutter analyze --no-fatal-infos --no-fatal-warnings; flutter test; existing build CI. For UI/data changes test browser + Android, offline after cache/pack download, locale/theme, relevant map/timeline features, upgrades on installed app; record actual results.
- build.yml runs on main pushes, v* tags, PRs and manual dispatch; PR skips publication, current manual dispatch guard is too broad (separate hardening proposal). APK is Chronos-android.apk in latest or version release. web.yml deploys atlas via FTP on atlas changes on main or dispatch. data.yml builds/publishes data and dispatches web on main. Existing bot ownership and restrictions: PROTOCOL.md. No fixed deploy-time guarantee.
- Decisions: governance and continuity discussion in PR #1; durable cross-task decisions in Issues labelled decision. See PR/Issue links for rationale, not private chat.

Review this context against actual code before accepting; it describes current contracts, not claimed end-to-end testing.
