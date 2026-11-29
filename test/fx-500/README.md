# Bernio 3 — fx-500 EQUATION (test)
 
Cíl: co nejvěrnější funkční napodobení původní Casio fx-500 EQUATION (1994–1996), nikoli fx-500ES. Vzhled v duchu Bernio, plná výška telefonu, pevná geometrie, původní pořadí a význam kláves. Testovací adresa: https://bernio.cz/bernio2/test/fx-500/ . Nezařazovat do rozcestníku, neinstalovat vlastní SW ani nepřipojovat ostrý Bernio Teacher, dokud není ověřeno základní ovládání. Kořen Bernio 2 neměnit.
 
## Referenční materiály
- Společný originální návod fx-95 / fx-500, 34 stran: https://www.manualslib.com/manual/358116/Casio-Fx-500.html
- Textový přepis (OCR obsahuje chyby): https://manualzz.com/doc/54718797/casio-fx-500--fx-95-manual
- Muzeum: https://calculator-museum.nl/calculators/casio-fx500-body.html
- Celá fotografie klávesnice: https://calculator-museum.nl/calculators/pictures/casio-fx500.png
- Fotografie uživatele: původní Casio fx-500 EQUATION. Chybějící spodní řada ověřena muzeem: 0, ., EXP, =, M+.
 
## Checklist (stav 29. 11. 2026)
 
- [x] 0. Identifikace správného modelu, zdroje, soupis kláves (3×6 + 4×5 = 38).
- [x] 1a. Izolovaná složka, pevná geometrie LCD a klávesnice, 4×3 tabulka režimů, barvy a horní popisky. Zatím záměrně čitelný monospace, nikoli sedmisegmentový font.
- [x] 1b. První výpočetní jádro: číslice, desetinná tečka, základní binární operace, priorita, závorky, základní C/AC, OFF/ON, SHIFT/MODE, úhlové jednotky, sin/cos/tan, inverzní goniometrie, log/ln/antilog, sqrt/x², znaménko/cbrt, převrácená hodnota, faktoriál, základní Min/MR/M+/M−, EXP/π, první FIX/SCI/NORM, opakované =. 20 cílených kontrol. Toto není potvrzení všech klávesových sekvencí ani přesnosti originálu.
- [ ] 2. Dopřesnit základní klávesovou stavovou mašinu podle str. 4–16: změna operátoru, C po chybě vstupu i mezivýsledku, konstantní výpočty a indikátor K, šest úrovní zásobníku / hranice ověřit, paměť a výměny X↔Y / X↔M, přesná sémantika EXP/π, znaménko exponentu, procenta, přetečení, chybové indikátory -E-/-L-, formát zobrazení, deset míst mantisy + dvě exponentu, NORM 1/2, zlomky a smíšené zlomky, d/c. Nejprve ověřit sekvence z návodu, poté implementovat.
- [ ] 3. Vědecké funkce (str. 17–21): DMS ↔ desetinné stupně a zpětná klávesa, hyp/inverzní hyp, goniometrie (včetně singularit), mocniny a obecné odmocniny (ověřit pořadí operandů x√y), RND, RAN#, ENG oběma směry, R→P / P→R a výměna výsledků. Přesné limity, zaokrouhlení a chybové stavy.
- [ ] 4. SD (str. 22–24): MODE .; DATA, DEL a SAC, četnost vstupu podle návodu, x̄, σn, σn−1, Σx², Σx, n; odmítnutí prázdných/degenerovaných dat podle originálu. Bez moderních regresí, které model nemá.
- [ ] 5. QUAD (str. 25–26): MODE 1, zadání a,b,c pomocí M+, výpočet a procházení výsledků, opakovaný/dvojitý kořen, nemožné řešení, oprava koeficientů. Ověřit přesnou podporu komplexních kořenů v návodu (nepřidávat automaticky).
- [ ] 6. SIMUL(2) (str. 27–28): MODE 2, dvě rovnice, 6 koeficientů, výstupy x/y, chyby a opravy.
- [ ] 7. SIMUL(3) (str. 29–32): MODE 3, tři rovnice, 12 koeficientů, výstupy x/y/z, singulární soustavy a změna zadané hodnoty. U rovnic ověřit přesnost 6 platných číslic a omezení hodnot.
- [ ] 8. Vizuální shoda: originální segmentový displej s indikátory SHIFT MODE M K DEG RAD GRA FIX SCI SD QUAD SIMUL, ? a symboly koeficientů/výsledků, exponenty, zlomkové značky; pevná geometrie, čitelné legendy bez překryvu. Automatizovaný browser test a skutečný Android/iOS.
- [ ] 9. Bernio specifické funkce: samostatná PWA, odlišná ikona a cache, offline test, 5× AC → kamera → START QR Bernio Teacher, společný protokol, přezdívka, heartbeat, časovač, barvy a porušení. Přenést ověřený mechanismus z Bernio 2 až v této etapě; testovat na simulovaném serveru. Žádné skutečné falešné záznamy žáků.
- [ ] 10. Celkové porovnání s fyzickým fx-500 nebo fx-95 a ručními příklady z návodu; po schválení samostatný repozitář bernio3, Pages, rozcestník.
 
## Mapa kláves (horní / hlavní)
 
| Řádek | Klávesy zleva doprava |
|---|---|
| 1 | SHIFT · MODE · √ / x² · log / 10ˣ · ln / eˣ · OFF |
| 2 | a b/c / d/c · °′″ / ← · hyp · sin / sin⁻¹ · cos / cos⁻¹ · tan / tan⁻¹ |
| 3 | +/− / ³√ · ENG / ← · ( / X↔Y · ) / X↔M · Min / 1/x · MR / x! |
| 4 | 7 / x̄ · 8 / σn · 9 / σn−1 · C · AC / SAC (ON) |
| 5 | 4 / Σx² · 5 / Σx · 6 / n · × / xʸ · ÷ / x√y |
| 6 | 1 · 2 · 3 · + / R→P · − / P→R |
| 7 | 0 / RND · . / RAN# · EXP / π · = / % · M+ / M− (DATA / DEL) |
 
MODE: . SD, 0 COMP, 1 QUAD, 2 SIMUL(2), 3 SIMUL(3), 4 DEG, 5 RAD, 6 GRA, 7 FIX, 8 SCI, 9 NORM.
 
## Průběžné testy
 
`node tests.cjs` – čisté jádro; aktuálně 20/20 kontrol ve V8 s náhradou Node assert. HTML skript syntakticky ověřen. Reálný mobilní prohlížeč, nasazení Pages a fyzický přístroj zatím neověřeny. Funkce označené „plánovaná etapa“ nejsou hotové; některé SHIFT varianty dosud vyžadují doplnění. RND, konstantní výpočet, C a limity mají prozatím zjednodušené chování. Nezaměňovat funkční prototyp s přesnou emulací.
 
## Deník
 
- 29. 11. 2026: e614218 — core.js; 738f203 — index.html; 9763ae9 — tests.cjs. Další krok je etapa 2, nikoli plošné přidávání funkcí bez testů.
