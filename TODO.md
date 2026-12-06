# Chronos – de făcut la următorul build

Se adună aici; build-ul se face doar când spune Răzvan.

## Bug-uri
- [ ] **Atlas: la Play granițele nu se schimbă în timp real** (la Evenimente merge).
      Cauză găsită: `ensureSnap()` folosește debounce (`clearTimeout` la fiecare `setT`); în timpul animației
      `setT` vine la ~16 ms, deci timer-ul de 30 ms nu apucă să ruleze și harta se schimbă abia la oprire.
      Fix: în timpul Play folosește throttle (încarcă harta când se trece pragul unei noi hărți), nu debounce;
      eventual preîncărcarea următoarelor 2 hărți din direcția de mers.

## Îmbunătățiri
- [ ] **Viteza implicită la Play: ½×** (acum 1× e prea rapid ca să apuci să vezi ce se schimbă).
      În `app.js`: `speed:.5` în starea inițială și eticheta butonului „½×” la pornire.
