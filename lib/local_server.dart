// Server HTTP local (127.0.0.1) care servește atlasul din assets, pachetele
// descărcate și un cache pentru Wikipedia și imagini. WebView-ul încarcă
// totul de aici, deci aplicația merge offline cu tot ce a fost descărcat.
import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter/services.dart' show rootBundle;
import 'package:google_mlkit_translation/google_mlkit_translation.dart';
import 'package:http/http.dart' as http;
import 'package:path_provider/path_provider.dart';
import 'package:url_launcher/url_launcher.dart';

const appVersion = String.fromEnvironment('BUILD', defaultValue: 'dev');
const buildDate = String.fromEnvironment('BUILD_DATE', defaultValue: '');
const userAgent = 'ChronosAtlas/1.0 (Android; https://github.com/razvannicu15/Chronos)';
const _packIdRe = r'^[a-z]{2}-[a-z]{3,4}$';

/// Două FNV-1a pe 32 de biți: nume de fișier stabil pentru cache.
String cacheKey(String s) {
  var a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995;
  for (final c in utf8.encode(s)) {
    a = ((a ^ c) * 0x01000193) & 0xFFFFFFFF;
    b = ((b ^ c) * 0x01000193 + 0x9e37) & 0xFFFFFFFF;
  }
  return a.toRadixString(16).padLeft(8, '0') + b.toRadixString(16).padLeft(8, '0');
}

String mimeFor(String path) {
  final ext = path.contains('.') ? path.substring(path.lastIndexOf('.') + 1).toLowerCase() : '';
  return const {
        'html': 'text/html; charset=utf-8',
        'js': 'application/javascript; charset=utf-8',
        'json': 'application/json; charset=utf-8',
        'css': 'text/css; charset=utf-8',
        'svg': 'image/svg+xml',
        'png': 'image/png',
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'webp': 'image/webp',
        'gif': 'image/gif',
        'woff2': 'font/woff2',
      }[ext] ??
      'application/octet-stream';
}

class LocalServer {
  LocalServer({required this.onUi});

  /// Tema paginii s-a schimbat: (întunecat?, culoarea barei de sus).
  final void Function(bool dark, String bg) onUi;

  HttpServer? _server;
  int port = 0;
  late Directory _packs, _cache;
  late File _settings;
  final Map<String, double> _progress = {};
  final _client = http.Client();
  bool auto = true;
  String _base = 'https://github.com/razvannicu15/Chronos/releases/download/data/';

  String get origin => 'http://127.0.0.1:$port';

  // ---------- traducere EN → RO pe telefon (Google ML Kit) ----------
  OnDeviceTranslator? _translator;
  bool _trReady = false, _trBusy = false;
  String _trError = '';
  final Map<String, String> _trCache = {};
  late File _trFile;
  Timer? _trSave;

  Future<void> _trInit() async {
    _trFile = File('${_cache.parent.path}/translations.json');
    if (_trFile.existsSync()) {
      try {
        (jsonDecode(_trFile.readAsStringSync()) as Map).forEach((k, v) => _trCache[k as String] = v as String);
      } catch (_) {}
    }
    try {
      _trReady = await OnDeviceTranslatorModelManager().isModelDownloaded(TranslateLanguage.romanian.bcpCode);
    } catch (_) {}
  }

  /// Descarcă modelul de română (~30 MB). Pe date mobile doar dacă utilizatorul a cerut explicit.
  /// Engleza e inclusă în ML Kit, nu se descarcă separat.
  Future<void> _trDownload({required bool force}) async {
    if (_trReady || _trBusy) return;
    if (!force && !await _wifi()) {
      _trError = 'wifi';
      return;
    }
    _trBusy = true;
    _trError = '';
    final mm = OnDeviceTranslatorModelManager();
    final code = TranslateLanguage.romanian.bcpCode;
    try {
      var ok = false;
      try {
        ok = await mm.downloadModel(code, isWifiRequired: false).timeout(const Duration(minutes: 6));
      } catch (e) {
        _trError = 'download: $e';
      }
      if (!ok) ok = await mm.isModelDownloaded(code);
      if (!ok) {
        // a doua cale: traducerea descarcă singură modelele care lipsesc
        _translator ??= OnDeviceTranslator(sourceLanguage: TranslateLanguage.english, targetLanguage: TranslateLanguage.romanian);
        try {
          await _translator!.translateText('History').timeout(const Duration(minutes: 6));
        } catch (e) {
          _trError = '$_trError | translate: $e';
        }
        ok = await mm.isModelDownloaded(code);
      }
      _trReady = ok;
      if (ok) _trError = '';
      if (!ok && _trError.isEmpty) _trError = 'Modelul nu s-a descărcat (verifică internetul și Google Play Services).';
    } catch (e) {
      _trError = '$e';
    } finally {
      _trBusy = false;
    }
  }

  Future<List<String?>> _translate(List<String> texts) async {
    _translator ??= OnDeviceTranslator(sourceLanguage: TranslateLanguage.english, targetLanguage: TranslateLanguage.romanian);
    final out = <String?>[];
    for (final t in texts) {
      final hit = _trCache[t];
      if (hit != null) {
        out.add(hit);
        continue;
      }
      try {
        final r = await _translator!.translateText(t);
        _trCache[t] = r;
        out.add(r);
      } catch (_) {
        out.add(null);
      }
    }
    _trSave?.cancel();
    _trSave = Timer(const Duration(seconds: 2), () {
      try {
        _trFile.writeAsStringSync(jsonEncode(_trCache));
      } catch (_) {}
    });
    return out;
  }

  Future<void> start() async {
    final dir = await getApplicationSupportDirectory();
    _packs = Directory('${dir.path}/packs')..createSync(recursive: true);
    _cache = Directory('${dir.path}/cache')..createSync(recursive: true);
    _settings = File('${dir.path}/settings.json');
    if (_settings.existsSync()) {
      try {
        auto = (jsonDecode(_settings.readAsStringSync()) as Map)['auto'] != false;
      } catch (_) {}
    }
    try {
      final man = jsonDecode(await rootBundle.loadString('atlas/data/manifest.json')) as Map;
      if (man['base'] is String) _base = man['base'] as String;
    } catch (_) {}
    // Port fix: localStorage din WebView ține de origine (setări, salvate).
    for (final p in [47811, 47812, 47813, 0]) {
      try {
        _server = await HttpServer.bind(InternetAddress.loopbackIPv4, p);
        break;
      } catch (_) {}
    }
    port = _server!.port;
    await _trInit();
    if (!_trReady) unawaited(_trDownload(force: false));
    _server!.listen((r) => _handle(r).catchError((Object e) {
          try {
            r.response.statusCode = 500;
            r.response.close();
          } catch (_) {}
        }));
  }

  Future<void> _json(HttpRequest r, Object body) async {
    r.response.headers.contentType = ContentType.json;
    r.response.headers.set('Cache-Control', 'no-store');
    r.response.write(jsonEncode(body));
    await r.response.close();
  }

  Future<void> _notFound(HttpRequest r) async {
    r.response.statusCode = 404;
    await r.response.close();
  }

  Future<void> _handle(HttpRequest r) async {
    final path = r.uri.path;
    final q = r.uri.queryParameters;
    if (path == '/api/ping') return _json(r, {'native': true, 'version': appVersion, 'date': buildDate, 'auto': auto});
    if (path == '/api/packs') return _json(r, await _status());
    if (path == '/api/translate/status') return _json(r, {'ready': _trReady, 'busy': _trBusy, 'error': _trError, 'cached': _trCache.length});
    if (path == '/api/translate/download') {
      unawaited(_trDownload(force: q['force'] == '1'));
      return _json(r, {'ok': true});
    }
    if (path == '/api/translate') {
      final body = await utf8.decoder.bind(r).join();
      final texts = ((jsonDecode(body) as Map)['t'] as List).map((e) => '$e').take(60).toList();
      if (!_trReady) {
        unawaited(_trDownload(force: false));
        return _json(r, {'ready': false, 'busy': _trBusy});
      }
      return _json(r, {'ready': true, 't': await _translate(texts)});
    }
    if (path == '/api/packs/download') {
      final id = q['id'] ?? '';
      if (!RegExp(_packIdRe).hasMatch(id)) return _notFound(r);
      unawaited(_download(id));
      return _json(r, {'ok': true});
    }
    if (path == '/api/packs/delete') {
      final id = q['id'] ?? '';
      if (RegExp(_packIdRe).hasMatch(id)) {
        for (final ext in ['json', 'meta']) {
          final f = File('${_packs.path}/$id.$ext');
          if (f.existsSync()) f.deleteSync();
        }
      }
      return _json(r, {'ok': true});
    }
    if (path == '/api/cache/clear') {
      if (_cache.existsSync()) _cache.deleteSync(recursive: true);
      _cache.createSync(recursive: true);
      return _json(r, {'ok': true});
    }
    if (path == '/api/settings') {
      if (q['auto'] != null) auto = q['auto'] == '1';
      _settings.writeAsStringSync(jsonEncode({'auto': auto}));
      return _json(r, {'ok': true});
    }
    if (path == '/api/open') {
      final u = Uri.tryParse(q['u'] ?? '');
      if (u != null && (u.scheme == 'https' || u.scheme == 'http')) {
        unawaited(launchUrl(u, mode: LaunchMode.externalApplication));
      }
      return _json(r, {'ok': true});
    }
    if (path == '/api/ui') {
      onUi(q['dark'] == '1', q['bg'] ?? '#FFFFFF');
      return _json(r, {'ok': true});
    }
    if (path.startsWith('/packs/')) {
      final id = path.substring(7).replaceAll('.json', '');
      final f = File('${_packs.path}/$id.json');
      if (!RegExp(_packIdRe).hasMatch(id) || !f.existsSync()) return _notFound(r);
      r.response.headers.contentType = ContentType.json;
      await r.response.addStream(f.openRead());
      return r.response.close();
    }
    if (path.startsWith('/wiki/')) return _wiki(r, path);
    if (path == '/img') return _img(r, q['u'] ?? '');
    return _asset(r, path);
  }

  Future<void> _asset(HttpRequest r, String path) async {
    var p = path == '/' ? '/index.html' : path;
    p = Uri.decodeComponent(p);
    if (p.contains('..')) return _notFound(r);
    try {
      final data = await rootBundle.load('atlas$p');
      r.response.headers.set('Content-Type', mimeFor(p));
      r.response.headers.set('Cache-Control', 'no-store'); // după actualizare se încarcă mereu fișierele noi
      r.response.add(data.buffer.asUint8List(data.offsetInBytes, data.lengthInBytes));
      await r.response.close();
    } catch (_) {
      await _notFound(r);
    }
  }

  Future<bool> _wifi() async {
    try {
      final c = await Connectivity().checkConnectivity();
      return c.contains(ConnectivityResult.wifi) || c.contains(ConnectivityResult.ethernet);
    } catch (_) {
      return false;
    }
  }

  int _dirSize(Directory d) {
    var n = 0;
    if (!d.existsSync()) return 0;
    for (final f in d.listSync(recursive: true)) {
      if (f is File) n += f.lengthSync();
    }
    return n;
  }

  Future<Map<String, Object>> _status() async {
    final inst = <String, Object>{};
    for (final f in _packs.listSync()) {
      if (f is File && f.path.endsWith('.meta')) {
        try {
          final m = jsonDecode(f.readAsStringSync()) as Map;
          inst[m['id'] as String] = m;
        } catch (_) {}
      }
    }
    return {'installed': inst, 'progress': _progress, 'wifi': await _wifi(), 'cache': _dirSize(_cache), 'auto': auto};
  }

  Future<void> _download(String id) async {
    if (_progress.containsKey(id)) return;
    _progress[id] = 0;
    final tmp = File('${_packs.path}/$id.gz.part');
    try {
      final req = http.Request('GET', Uri.parse('$_base$id.json.gz'))..headers['User-Agent'] = userAgent;
      final res = await _client.send(req).timeout(const Duration(seconds: 30));
      if (res.statusCode != 200) throw HttpException('HTTP ${res.statusCode}');
      final total = res.contentLength ?? 0;
      var got = 0;
      final sink = tmp.openWrite();
      await for (final chunk in res.stream) {
        sink.add(chunk);
        got += chunk.length;
        if (total > 0) _progress[id] = (got / total).clamp(0, .99).toDouble();
      }
      await sink.close();
      final raw = gzip.decode(await tmp.readAsBytes());
      final parsed = jsonDecode(utf8.decode(raw)) as Map; // validează înainte de a instala
      await File('${_packs.path}/$id.json').writeAsBytes(raw, flush: true);
      await File('${_packs.path}/$id.meta').writeAsString(jsonEncode({
        'id': id,
        'gen': parsed['gen'],
        'bytes': got,
        'n': (parsed['items'] as List).length,
      }));
    } catch (_) {
      // rămâne neinstalat; utilizatorul poate reîncerca
    } finally {
      if (tmp.existsSync()) tmp.deleteSync();
      _progress.remove(id);
    }
  }

  Future<void> _wiki(HttpRequest r, String path) async {
    final parts = path.split('/'); // ['', 'wiki', lang, title]
    if (parts.length < 4 || !RegExp(r'^[a-z]{2,3}$').hasMatch(parts[2])) return _notFound(r);
    final lang = parts[2];
    final title = parts.sublist(3).join('/');
    final f = File('${_cache.path}/wiki_${lang}_${cacheKey(title)}.json');
    final fresh = f.existsSync() && DateTime.now().difference(f.lastModifiedSync()).inDays < 30;
    if (!fresh) {
      try {
        final res = await _client
            .get(Uri.parse('https://$lang.wikipedia.org/api/rest_v1/page/summary/$title'), headers: {'User-Agent': userAgent})
            .timeout(const Duration(seconds: 8));
        if (res.statusCode == 200) await f.writeAsBytes(res.bodyBytes, flush: true);
      } catch (_) {}
    }
    if (!f.existsSync()) return _notFound(r);
    r.response.headers.contentType = ContentType.json;
    await r.response.addStream(f.openRead());
    await r.response.close();
  }

  Future<void> _img(HttpRequest r, String u) async {
    final uri = Uri.tryParse(u);
    if (uri == null || uri.scheme != 'https' || !(uri.host.endsWith('wikimedia.org') || uri.host.endsWith('wikipedia.org'))) {
      return _notFound(r);
    }
    final f = File('${_cache.path}/img_${cacheKey(u)}');
    final type = File('${f.path}.type');
    if (!f.existsSync()) {
      try {
        final res = await _client.get(uri, headers: {'User-Agent': userAgent}).timeout(const Duration(seconds: 12));
        if (res.statusCode == 200) {
          await f.writeAsBytes(res.bodyBytes, flush: true);
          await type.writeAsString(res.headers['content-type'] ?? 'image/jpeg');
        }
      } catch (_) {}
    }
    if (!f.existsSync()) return _notFound(r);
    r.response.headers.set('Content-Type', type.existsSync() ? type.readAsStringSync() : 'image/jpeg');
    r.response.headers.set('Cache-Control', 'max-age=2592000');
    await r.response.addStream(f.openRead());
    await r.response.close();
  }
}
