import 'package:chronos/local_server.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('cheia de cache e stabilă și diferă între intrări', () {
    expect(cacheKey('ro:Bătălia de la Lowestoft'), cacheKey('ro:Bătălia de la Lowestoft'));
    expect(cacheKey('a'), isNot(cacheKey('b')));
    expect(cacheKey('x').length, 16);
  });
  test('tipuri MIME pentru fișierele atlasului', () {
    expect(mimeFor('/index.html'), startsWith('text/html'));
    expect(mimeFor('/maps/1650.json'), startsWith('application/json'));
    expect(mimeFor('/fonts/inter.woff2'), 'font/woff2');
  });
}
