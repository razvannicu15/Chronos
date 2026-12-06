// Ajustează folderul android/ generat de `flutter create`:
// internet + trafic local (server 127.0.0.1), numele aplicației, aceeași cheie de
// semnare la fiecare build (APK-ul nou se instalează peste cel vechi).
// Se poate rula de mai multe ori:  dart run tool/patch_platforms.dart
import 'dart:io';

void patch(String path, String Function(String) change) {
  final f = File(path);
  if (!f.existsSync()) return;
  final before = f.readAsStringSync();
  final after = change(before);
  if (after != before) {
    f.writeAsStringSync(after);
    stdout.writeln('patched $path');
  }
}

void main() {
  final pro = File('android/app/proguard-rules.pro');
  if (Directory('android/app').existsSync()) {
    pro.writeAsStringSync('''-keep class com.google.mlkit.** { *; }
-keep class com.google.android.gms.internal.mlkit_translate.** { *; }
-keep class com.google_mlkit_translation.** { *; }
-keep class com.google_mlkit_commons.** { *; }
-dontwarn com.google.mlkit.**
''');
  }
  patch('android/app/src/main/AndroidManifest.xml', (s) {
    const perms = ['android.permission.INTERNET', 'android.permission.ACCESS_NETWORK_STATE'];
    final block = perms.where((p) => !s.contains(p)).map((p) => '    <uses-permission android:name="$p"/>\n').join();
    if (block.isNotEmpty) {
      final m = RegExp(r'<manifest[^>]*>\s*\n').firstMatch(s);
      if (m != null) s = s.replaceRange(m.end, m.end, block);
    }
    if (!s.contains('usesCleartextTraffic')) {
      s = s.replaceFirst('<application', '<application\n        android:usesCleartextTraffic="true"');
    }
    return s.replaceFirst(RegExp(r'android:label="[^"]*"'), 'android:label="World History"');
  });

  patch('android/app/build.gradle.kts', (s) {
    s = s.replaceFirst(RegExp(r'minSdk = [^\n]+'), 'minSdk = 24');
    if (!s.contains('tool/debug.keystore')) {
      s = s.replaceFirst('android {',
          'android {\n    signingConfigs {\n        getByName("debug") {\n            storeFile = file("../../tool/debug.keystore")\n        }\n    }');
    }
    // R8 strică înregistrarea pluginului ML Kit (MissingPluginException la traducere):
    // fără micșorare în release + reguli de păstrare, pentru siguranță.
    if (!s.contains('chronos-noshrink')) {
      s = s.replaceFirst('signingConfig = signingConfigs.getByName("debug")',
          'signingConfig = signingConfigs.getByName("debug")\n            // chronos-noshrink\n            isMinifyEnabled = false\n            isShrinkResources = false\n            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")');
    }
    return s;
  });
  patch('android/app/build.gradle', (s) => s.replaceFirst(RegExp(r'minSdk(Version)? [^\n]+'), 'minSdkVersion 24'));

  // Unele pluginuri compilează pe un API vechi; Flutter cere 36+.
  patch('android/build.gradle.kts', (s) {
    if (s.contains('chronos-compileSdk')) return s;
    return '''$s
// chronos-compileSdk: ridică pluginurile vechi la API-ul cerut de Flutter.
subprojects {
    plugins.withId("com.android.library") {
        extensions.configure<com.android.build.api.variant.LibraryAndroidComponentsExtension> {
            finalizeDsl { ext ->
                if ((ext.compileSdk ?: 0) < 36) ext.compileSdk = 36
            }
        }
    }
    // Lint-ul de release al unor pluginuri se blochează (bug lint); nu afectează APK-ul.
    tasks.matching { it.name.startsWith("lintVital") }.configureEach { enabled = false }
}
''';
  });
}
