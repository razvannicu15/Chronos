import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_android/webview_flutter_android.dart';

import 'local_server.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
  runApp(const ChronosApp());
}

class ChronosApp extends StatelessWidget {
  const ChronosApp({super.key});

  @override
  Widget build(BuildContext context) {
    return const MaterialApp(
      title: 'World History',
      debugShowCheckedModeBanner: false,
      home: AtlasScreen(),
    );
  }
}

class AtlasScreen extends StatefulWidget {
  const AtlasScreen({super.key});

  @override
  State<AtlasScreen> createState() => _AtlasScreenState();
}

class _AtlasScreenState extends State<AtlasScreen> with WidgetsBindingObserver {
  WebViewController? _web;
  late final LocalServer _server = LocalServer(onUi: _setUi);
  Color _bg = Colors.white;
  bool _dark = false;
  bool _ready = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    final dark = WidgetsBinding.instance.platformDispatcher.platformBrightness == Brightness.dark;
    _setUi(dark, dark ? '#171A21' : '#FFFFFF');
    _boot();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed && _web != null) _server.syncUi();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  Future<void> _boot() async {
    await _server.start();
    _server.onUiUpdated = () => _web?.reload();
    final c = WebViewController();
    await c.clearCache(); // codul atlasului vine din APK; nu păstra versiuni vechi
    c
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(_bg)
      ..setNavigationDelegate(NavigationDelegate(
        onNavigationRequest: (req) {
          if (req.url.startsWith(_server.origin)) return NavigationDecision.navigate;
          final u = Uri.tryParse(req.url);
          if (u != null) launchUrl(u, mode: LaunchMode.externalApplication);
          return NavigationDecision.prevent;
        },
        onPageFinished: (_) {
          setState(() => _ready = true);
          _sendInsets();
        },
      ));
    final p = c.platform;
    if (p is AndroidWebViewController) {
      await p.setMediaPlaybackRequiresUserGesture(false);
      await p.setTextZoom(100); // dimensiunea fontului din sistem nu strică layout-ul
    }
    await c.loadRequest(Uri.parse('${_server.origin}/index.html'));
    setState(() => _web = c);
  }

  void _setUi(bool dark, String bg) {
    final hex = bg.replaceAll('#', '').trim();
    final color = hex.length == 6 ? Color(int.parse('FF$hex', radix: 16)) : (dark ? const Color(0xFF171A21) : Colors.white);
    SystemChrome.setSystemUIOverlayStyle(SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      systemNavigationBarContrastEnforced: false,
      statusBarIconBrightness: dark ? Brightness.light : Brightness.dark,
      statusBarBrightness: dark ? Brightness.dark : Brightness.light,
      systemNavigationBarColor: Colors.transparent,
      systemNavigationBarIconBrightness: dark ? Brightness.light : Brightness.dark,
    ));
    if (mounted) {
      setState(() {
        _bg = color;
        _dark = dark;
      });
    } else {
      _bg = color;
      _dark = dark;
    }
  }

  /// Barele sistemului desenate peste pagină: îi spunem atlasului cât spațiu să lase.
  void _sendInsets() {
    final c = _web;
    if (c == null || !mounted) return;
    final p = MediaQuery.of(context).viewPadding;
    c.runJavaScript("document.documentElement.style.setProperty('--sat','${p.top}px');"
        "document.documentElement.style.setProperty('--sab','${p.bottom}px');"
        "window.dispatchEvent(new Event('resize'));");
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _sendInsets();
  }

  Future<void> _back() async {
    final c = _web;
    if (c == null) return SystemNavigator.pop();
    try {
      final r = await c.runJavaScriptReturningResult('window.chronosBack ? window.chronosBack() : false');
      if (r == true || r.toString() == 'true') return;
    } catch (_) {}
    await SystemNavigator.pop();
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _back();
      },
      child: Scaffold(
        backgroundColor: _bg,
        body: SizedBox.expand(
          child: Stack(children: [
            if (_web != null) WebViewWidget(controller: _web!),
            if (!_ready)
              Center(
                child: Text('World History',
                    style: TextStyle(
                      fontSize: 34,
                      fontWeight: FontWeight.w600,
                      color: _dark ? const Color(0xFFE8B44A) : const Color(0xFFA0670A),
                      letterSpacing: .5,
                    )),
              ),
          ]),
        ),
      ),
    );
  }
}
