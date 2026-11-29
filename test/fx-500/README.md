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
- [ ] 2. Z velké části implementováno; dopřesnit základní klávesovou stavovou mašinu podle str. 4–16: změna operátoru, C po chybě vstupu i mezivýsledku, konstantní výpočty a indikátor K, šest úrovní zásobníku / hranice ověřit, paměť a výměny X↔Y / X↔M, přesná sémantika EXP/π, znaménko exponentu, procenta, přetečení, chybové indikátory -E-/-L-, formát zobrazení, deset míst mantisy + dvě exponentu, NORM 1/2, zlomky a smíšené zlomky, d/c. Nejprve ověřit sekvence z návodu, poté implementovat.
- [ ] 3. Z velké části implementováno; vědecké funkce (str. 17–21): DMS ↔ desetinné stupně a zpětná klávesa, hyp/inverzní hyp, goniometrie (včetně singularit), mocniny a obecné odmocniny (ověřit pořadí operandů x√y), RND, RAN#, ENG oběma směry, R→P / P→R a výměna výsledků. Přesné limity, zaokrouhlení a chybové stavy.
- [ ] 4. SD (str. 22–24), implementační průchod hotový, zbývá potvrzení klávesových sekvencí: MODE .; DATA, DEL a SAC, četnost vstupu podle návodu, x̄, σn, σn−1, Σx², Σx, n; odmítnutí prázdných/degenerovaných dat podle originálu. Bez moderních regresí, které model nemá.
- [ ] 5. Implementováno, čeká kontrola na přístroji: QUAD (str. 25–26): MODE 1, zadání a,b,c pomocí M+, výpočet a procházení výsledků, opakovaný/dvojitý kořen, nemožné řešení, oprava koeficientů. Ověřit přesnou podporu komplexních kořenů v návodu (nepřidávat automaticky).
- [ ] 6. Implementováno, čeká kontrola na přístroji: SIMUL(2) (str. 27–28): MODE 2, dvě rovnice, 6 koeficientů, výstupy x/y, chyby a opravy.
- [ ] 7. Implementováno, čeká kontrola na přístroji: SIMUL(3) (str. 29–32): MODE 3, tři rovnice, 12 koeficientů, výstupy x/y/z, singulární soustavy a změna zadané hodnoty. U rovnic ověřit přesnost 6 platných číslic a omezení hodnot.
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

## Další vývoj – etapy 2–4

- LCD zmenšeno na clamp(70px,13dvh,112px), na nízké obrazovce 60 px. Větší klávesnice a popisky, pevná geometrie. Dlouhý řádek se zmenšuje podle šířky. Commit 5292d22, c3acb67.
- Zlomky, smíšená čísla, d/c, desetinný výstup, EXP a SHIFT π, základ konstantních výpočtů K, X↔M, X↔Y, procenta včetně přirážky/slevy, hyp/inverzní hyp, DMS, ENG, limity a levá asociativita mocnin. Zlomkový výstup používá omezenou racionální aproximaci, nikoli libovolně přesnou symbolickou aritmetiku. Přesná shoda některých klávesových sekvencí, smíšené operace s desetinnými čísly, všechny limity, změna operátoru se zachováním původní priority a převody souřadnic zbývají. Commity babe3a2, 4c02dbd.
- SD: MODE ., DATA M+, DEL SHIFT M+, SAC SHIFT AC, opakovaný DATA, vážený vstup x × n DATA, šest statistických výsledků, AC zachovává data. Ověřeno proti numerickým příkladům z návodu, přesné klávesové sekvence ještě porovnat s přístrojem (OCR je místy nečitelný). Commit 8b043ce.
- Regresní sada nyní 60/60 úspěšných kontrol v JS prostředí (náhrada Node assert). Testy 903f5e3 a 2f8de09. Reálný prohlížeč, fyzický přístroj a nasazení neověřeny.
- Příště: nejprve R→P/P→R a zbývající detaily etap 2–4, následně QUAD, SIMUL(2), SIMUL(3). Bernio Teacher a PWA stále až po základním ověření.

## Etapy 3 a 5–7: souřadnice a rovnice

- R→P a P→R: první hodnota, SHIFT + nebo SHIFT −, druhá hodnota, =. SHIFT ( přepíná obě souřadnice; DEG/RAD/GRA. Numerické příklady z návodu ověřeny, přesná sekvence je zatím návrh kvůli nečitelným značkám OCR.
- QUAD, SIMUL(2), SIMUL(3): MODE 1/2/3, M+ potvrzuje koeficienty a prochází výsledky, SHIFT M+ zpět, SHIFT AC nuluje koeficienty; AC návrat na první koeficient. Zlomkové koeficienty, MR, šest platných číslic pro číselný vstup, šest pro desetinný výstup, racionální aproximace pro zlomkový výstup. Bez komplexních kořenů. Singulární soustavy a nemožné výsledky hlásí -E-. Numerické jádro používá JS double, nikoli přesnou původní 12místnou aritmetiku; velmi špatně podmíněné soustavy mohou být odmítnuty.
- Ověřeno proti příkladům QUAD 2x²+x−10=0, SIMUL(2) 2x+3y=8, 3x+5y=14, SIMUL(3) 4x+y−2z=−1, x+6y+3z=1, −5x+4y+z=−7. Celkem 95/​95 kontrol jádra v JS prostředí. LCD indikátory a nápověda pro zadávání napojeny. Fyzický přístroj a mobilní prohlížeč neověřeny. Zdroj: https://manualzz.com/doc/54718797/casio-fx-500--fx-95-manual (oddíly 8-7, 10-1 až 10-3).
- Další: audit klávesových sekvencí, zaokrouhlování, segmentový LCD, browser testy, poté PWA a Teacher. Původní Bernio 2 beze změn.

## Etapa 8 – audit čísel a segmentový LCD

- Opraven NORM 2 (desetinný výstup i pod 10⁻⁶ až po 10⁻⁹), SCI (počet platných míst včetně koncových nul), FIX a přetečení mantisy, EXP s =, dokončení výrazu při M+ / Min. Přidán příklad paměťových výpočtů z návodu (210,75). Zdroj: oddíly 1-3 až 1-5, 7-3, 8-6.
- Vlastní vektorové sedmisegmentové číslice, zlomkové a DMS značky, menší dvouciferný exponent. Přístupný textový ekvivalent, bezpečný textový fallback; LCD nadále pevně jednořádkový. Automatické vypnutí přibližně po 6 minutách nečinnosti, AC obnoví provoz a zachová nastavení a nezávislou paměť.
- 142/142 kontrol jádra a vykreslovacího kódu ve V8 s náhradou Node assert. Skutečné rozmístění SVG v mobilním prohlížeči a úplná shoda se starým Casio neověřeny. Zbývá audit konstant (zejména nekomutativní operace), úplné limity, některé sekvence, vizuální testy; poté izolovaná PWA a Teacher.

## Etapa 9 – testovací PWA a Teacher

- Vlastní manifest, červenohnědá ikona s číslicí 3 (SVG 192 a 512), oddělená cache bernio3-test-, automatická registrace v testovací složce. Offline výpočty; QR sken vyžaduje internet. Nepřepisuje cache Bernio 2. PNG ikony se nepodařilo uložit přes dostupné rozhraní GitHub; kompatibilita instalace na iOS ještě vyžaduje ověření.
- Pět běžných AC (bez SHIFT, nejvýše 1,5 s mezi stisky), START QR, stejný server a lokální tokenová evidence, přezdívka, potvrzení připnutí, heartbeat, časovač, barvy, Wake Lock, blokace odchodu a změny viewportu. Při vstupu se vyčistí paměť, data SD a rovnic. OFF/automatické vypnutí během testu zakázány. Web nedokáže vynutit připnutí OS. 28 simulovaných kontrol, žádné ostré záznamy.
- Opraveny konstantní odčítání a dělení, změna operátoru u rozpracovaného výrazu a opakované = po novém vstupu; 146 regresních kontrol. Přesná sekvence některých funkcí a limity vyžadují srovnání s přístrojem.
- `node pwa-tests.cjs`: 22 simulovaných kontrol cache a vstupního adaptéru. `node exam-tests.cjs`: 28 simulovaných kontrol. `node tests.cjs`: 146 výpočetních/LCD kontrol. Skutečné spuštění Playwright, kamera, instalace/offline na telefonu a finální migrace do bernio3 čekají.
- Zůstává testovací adresa, žádné přidání do rozcestníku před ověřením. Kořen Bernio 2 nezměněn.

## TEST 7 – závěrečný audit funkčnosti

- Znovu porovnány kategorie funkcí a ovládání s originálním návodem (sekce 1–4, 6–10). Všechny základní rodiny funkcí z návodu mají implementaci. Nejde o bitově přesnou emulaci: některé klávesové sekvence z OCR, mezní hodnoty, zaokrouhlování, chování při opětovné volbě režimu a výpočetní přesnost vyžadují srovnání s fyzickým přístrojem.
- Opraveno: změna operátoru zachová původní prioritu, konstantní mocniny/odmocniny, DMS (hlavní klávesa převádí zadané stupně/minuty/sekundy na desetinné číslo, SHIFT zpět), záporné smíšené zlomky a neplatné jmenovatele, malé hodnoty a nepřesná zlomková aproximace, dvojitý kořen při zaokrouhlení, 0^0 a nulový index odmocniny, opakované = po C nebo vědecké funkci, některé funkční limity, RAN# se třemi desetinnými místy a FIX na desetinných půlkách.
- `node tests.cjs`: 175/175 jádro/LCD. `node audit-tests.cjs`: 399/399 simulované DOM/klávesové kontroly, všech 38 kláves, včetně 300 deterministicky generovaných výrazů s nezávislou referencí. `node exam-tests.cjs`: 28/28 simulovaných zkouškových kontrol. `node pwa-tests.cjs`: 22/22 simulovaných kontrol cache a vstupního adaptéru. Celkem 624/624 (sady se částečně překrývají). Vše provedeno v JS/V8 s náhradou Node assert a DOM; žádná živá data žáků.
- PWA cache v2, core.js?v=7. Reálný mobilní prohlížeč, fyzická kalkulačka, živá kamera/Teacher a instalace/offline na telefonu nejsou ověřeny; DNS/přístup na publikovaný web z testovacího prostředí selhal. Zůstává SVG ikona. Původní Bernio 2 ponecháno.
