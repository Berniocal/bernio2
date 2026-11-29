# Bernio 2

Samostatná PWA vědecká kalkulačka ve stylu fx-82CE X, se společným Bernio Teacher. Web: https://bernio.cz/bernio2/.

## Přesun

Aplikace přenesena z Berniocal/Bernio/test/fx-82ce-x. Registrace vlastního SW automaticky, vlastní cache `bernio2-pwa-`, ikony PNG 192/512 a maskable, SVG, zachována kompatibilita s učitelským serverem a lokálními daty. Instalace přes nabídku prohlížeče. Testy: `node tests.cjs`, `node exam-tests.cjs`. Historický vývojový deník níže; staré odkazy v něm jsou historické. Skutečné nasazení a kamera vyžadují ověření na zařízení.

# Bernio 82 CE X — samostatná vývojová varianta

Referenční model: Casio fx-82CE X, nikoli fx-991CE X ani fx-82CW.
Oficiální český manuál: https://wes.casio.com/manual/cs/fx82cex/
Specifikace: https://www.casio.com/europe/scientific-calculators/product.FX-82CEX/
Zdroj kopie: index.html původní aplikace, blob 35cdae4533091e978cd392aa911d691853dfc807.

## Zásady
- Neměnit produkční index.html, manifest, sw.js ani rozcestník.
- Zkouškový režim byl na výslovný požadavek doplněn a používá stejnou službu jako původní Bernio. Během automatizovaných testů výhradně simulovat server; nevytvářet falešné účastníky v ostrých místnostech.
- Nastavení ukládat odděleně pod bernio82.test.*.
- Nedokončené funkce neoznačovat za hotové. Nezaručovat shodu výsledků bez testování.
- Při každém kroku kontrolovat výpočetní jádro, klávesové sekvence a rozložení na mobilu.

## Stav a plán
- [x] Samostatná kopie, oddělení lokálních nastavení, vlastní testovací service worker. Vstup do zkouškového režimu byl později výslovně obnoven (viz etapa 12).
- [x] První rozložení 47 tlačítek ve správných řadách podle fotografie; české tg a desetinná čárka. Ještě ověřit vizuální detaily proti zařízení.
- [x] Základní adaptace SHIFT/ALPHA, MENU, OPTN, STO/RECALL, S⇔D, ON/OFF, kombinací a permutací. Ověřit každou sekvenci v prohlížeči.
- [x] První vnořitelné šablony zlomků, kurzor nahoru/dolů/vlevo/vpravo a základní mazání; přesná racionální aritmetika a součty odmocnin s omezeným rozsahem.
- [x] Syntaktická kontrola všech skriptů a devět testů výpočetního jádra.
- [ ] Vizuální a dotyková kontrola skutečného mobilního rozhraní (zatím neprovedena).
- [ ] Dokončit editor smíšených zlomků, odmocnin, obecného logaritmu, exponentů a kurzoru v šablonách.
- [ ] Rozšířit přesné výsledky: π, přesné trigonometrické hodnoty, racionalizace složitějších jmenovatelů, přesný Ans a pravidla přechodu na desetinný výstup.
- [ ] Sjednotit ikony, indikátory, historii výpočtů, chyby a chování při opakovaném =.
- [ ] Dokončit MENU/SETUP/OPTN včetně pořadí, všech nastavení, úhlových jednotek, formátu čísel, statistik, formátů vstupu a výstupu, resetu a perzistence.
- [ ] Statistický editor jako tabulka, frekvence, všechny regrese, menu statistických výsledků – implementován, čeká kontrola kláves a mobilního rozhraní.
- [ ] Tabulka hodnot f(x), g(x), začátek, konec, krok, navigace v tabulce.
- [ ] CONST/CONV podle seznamu v manuálu, FACT, RanInt, INS/UNDO, posuny ENG, úplný RESET, QR.
- [ ] Přesně ověřit všechny popisky, zvláštní funkce, jejich limity a všechny kombinace SHIFT/ALPHA.
- [ ] Vlastní manifest, service worker s oddělenou cache a offline test; až po funkční kontrole.
- [ ] Porovnávací testy se skutečnou fyzickou fx-82CE X, teprve poté případné přidání do rozcestníku.

## Výsledky provedených testů jádra
Testy byly spuštěny nad JavaScriptem ze souboru, nikoli v prohlížeči. Všechny prošly při commitu b21a8f408224b263ceb292a3e2eabee07077e65a.

| Vstup | Očekávaný výsledek |
|---|---|
| 1/3 + 1/6 | 1/2 |
| 3√3/2 + √2/3 | (9√3+2√2)/6 |
| √8 | 2√2 |
| −2² | −4 |
| 2^(−2) | 1/4 |
| 5 nCr 2 | 10 |
| log₂(8) | 3 |
| sin(30°) | 0,5 numericky |
| 2(3+4) | 14 |

Další akceptační testy v uživatelském rozhraní: zadat zlomek pomocí tlačítka a šipek, převést S⇔D a zpět, ověřit SHIFT MENU → Úhlová jednotka, uložit číslo do A a vyvolat jej, vyzkoušet editaci po výsledku, vypnutí/zapnutí, chybu dělení nulou, zobrazení na telefonu a nezávislost uložených nastavení. Nejde o potvrzení, že tyto testy již prošly.

## Vývojový deník – pokračování 29. 11. 2026

**Stav: implementační průchod 2–10, nikoli hotová emulace.** Původní aplikace se nemění. Každý krok je samostatný commit.

| Etapa | Stav | Commit / testy |
|---|---|---|
| 1. Izolovaná kopie a klávesnice | základ hotový | původní dva commity |
| 2. Matematický editor | implementováno 8 druhů šablon; dotykový test a řádkové režimy zbývají | 1da5a5f – 12 výpočetních testů + odmítnutí prázdného pole |
| 3. Přesné výsledky | racionální výsledky, jednoduché násobky π, standardní úhly, jednoduché usměrnění, přesný Ans | b7fc221 – 12 testů |
| 4. Historie, UNDO, INS | základ implementován; INS je zatím přepnutí vkládání/přepisu, vyžaduje porovnání s fyzickým modelem | 89c2819 – 4 testy stavu |
| 5. SETUP | dva matematické formáty, úhlová jednotka, formát čísel, zlomky, uložení voleb; zbývají řádkové formáty, jazyky a některá nastavení | be11c67 – 5 testů stavu včetně resetu |
| 6. FACT, RanInt, ENG, RESET | základ funkční; ověřit limity a klávesové sekvence na zařízení | e8ea382, be11c67 – 11 testů funkcí |
| 7. CONST/CONV | 47 konstant CODATA 2014, 38 převodů, kategorie a klávesy dle návodu; hodnoty a ovládání porovnat s přístrojem | a332d09 – 73 kontrol |
| 8. Statistika | editor, četnosti, 7 typů regrese, výsledky a odhady; kontrola UI zbývá | d591023, 4459cba – 30 kontrol jádra |
| 9. Tabulka hodnot | f(x), g(x), rozsah, krok, editace x, limit 45/30; kontrola UI zbývá | 4343761 – 15 kontrol jádra |
| 10. PWA a QR | samostatné offline soubory připraveny, opt-in aktivace; QR kompatibilní s Casio chybí | b34d0cd – 14 simulovaných SW kontrol |
| 11. Porovnání s kalkulátorem | test v prohlížeči, Android, fyzické zařízení | čeká |

### Regresní testy

Soubor `tests.cjs` umožňuje opakovat testy výpočetního jádra příkazem `node tests.cjs` v této složce. Syntaktická kontrola skriptů, dílčí testy a závěrečný průchod 20 výpočtů nad nejnovější verzí proběhly v JS prostředí. Nejde o potvrzení spuštění v mobilním prohlížeči. Testovací skript byl syntakticky ověřen; celý Node runner zatím nebyl spuštěn v Node.

### Známé mezery a další pořadí

1. Ověřit současné ovládání v reálném prohlížeči (zejména šablony, historie, stavové indikátory, S⇔D, ENG, RESET). Opravit nalezené regrese před přidáváním dalšího rozsahu.
2. Dokončit příkazy CONST/CONV: přesné skupiny, čísla a symboly podle českého PDF návodu https://dwn.alza.cz/manual/137218. V české distribuci jsou tyto funkce uvedeny; evropská produktová stránka uvádí odlišný počet funkcí, proto má přednost CE návod a klávesnice.
3. Dokončit více výrazů oddělených dvojtečkou, řádkové režimy a přesné výsledky mimo současný omezený symbolický rozsah (např. π² není dosud symbolicky podporováno).
4. Statistický editor a funkční tabulka; teprve poté QR, PWA a porovnání s fyzickou kalkulačkou. Neoznačovat vývojové zástupné položky jako hotové.

## Vývojový deník – etapy 7 až 9

- **CONST/CONV:** všechny položky z referenční tabulky manuálu (str. 25) jsou v aplikaci. Použity hodnoty CODATA 2014, nikoli nové definice SI. Faktory převodů vycházejí z NIST SP 811 a definic jednotek. Jednotlivé numerické hodnoty ještě porovnat s displejem fyzického modelu, zejména zaokrouhlení a veličiny s více možnými konvencemi (např. Vₘ, hp, cal). Kategorie, stránkování a písmenkové zkratky jsou implementovány; vzhled menu zatím není přesnou kopií LCD.
- **Statistika:** nové výpočetní jádro s váženými součty, průměrem, rozptyly, směrodatnými odchylkami, mediánem a kvartily, sedm regresních modelů včetně predikce a inverze. Nový editor používá 160/80/53 řádků podle počtu sloupců. Připojeno MENU 2, OPTN, editace buněk, mazání a vkládání řádků. Statistická proměnná se zatím vkládá jako číselná hodnota a odhad se vyhodnotí okamžitě do výrazu; přesnou symbolickou a klávesovou shodu ještě ověřit. Některé podnabídky potřebují přesné stránkování.
- **Tabulka hodnot:** MENU 3, zadání f(x) a volitelně g(x), výběr začátku, konce a kroku, 45/30 řádků, šipky, editace x, přepočet příslušného řádku, neplatná hodnota a chybný rozsah. Zatím bez prohlížečového ověření.
- **Regrese:** tests.cjs rozšířen; 120 kontrol prošlo v JS prostředí s náhradou Node fs/path/assert. Nejde o test v reálném prohlížeči ani na zařízení. Commit f6d38fa.

### Následující pořadí (aktuální, má přednost před staršími poznámkami)

1. Ověřit stránku v prohlížeči a projít fyzické klávesové sekvence: CONST/CONV, MENU 2/3, OPTN, tabulkový editor, RESET, SETUP, S⇔D a historie. Zkontrolovat správnost menu, přepínání obrazovek, zobrazení a návraty AC. Opravit případné chyby před aktivací offline cache.
2. Dokončit řádkový režim, více výrazů oddělených dvojtečkou, kontrast, formát a stavové indikátory. Přesné výsledky mimo současný rozsah, další detaily statistického editoru a přesná znaménka/chybové stavy.
3. Vlastní manifest a izolovaný service worker. Žádné sdílení produkční cache; zkouškový server je na výslovný požadavek společný. QR musí používat skutečný podporovaný formát, jinak zůstat označen jako nedokončený.
4. Porovnat se skutečnou fx-82CE X, ověřit mobilní dotykové ovládání a případně teprve poté přidat do rozcestníku.

Zdroje: https://dwn.alza.cz/manual/137218 (str. 15–19, 25); https://zenodo.org/records/22826/files/CODATA_Recommended_Values_for_Fundamental_Physical_Constants_2014.pdf ; https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 .

## Vývojový deník – etapa 10: ovládání a offline prototyp

Zdroj: český návod https://dwn.alza.cz/manual/137218, str. 5–10 (formáty, priorita, INS/UNDO, více výrazů, nastavení), https://wes.casio.com/manual/cs/fx82cex/.

| Bod | Výsledek | Commit |
|---|---|---|
| 10a Matematické šablony | převzetí již zadaného čitatele, INS obalení následujícího argumentu, SHIFT šipky, UNDO/REDO; priorita implicitního násobení, dovření koncových závorek; odstraněn zahřívací výpočet v historii | aa1bda1 – 10 kontrol |
| 10b Řádkové režimy | 4 formáty vstupu/výstupu, lineární zlomky, malé písmo, dvojtečka/nový řádek a sekvenční =, indikátory | 58019e5 – 8 kontrol |
| 10c SETUP | stránkování po čtyřech položkách, Kontrast přes poslední stránku (SHIFT MENU ▲ 3), Fix/Sci/Norm, RESET =/AC; kontrast zachován při resetu | e2a72c4 |
| 10d Offline | vlastní manifest, SVG ikony a SW omezený na testovací scope; registrace pouze na URL ?offline=1, bez mazání produkční cache | b34d0cd – 14 simulovaných kontrol |
| Regrese | tests.cjs rozšířen: 133/133 kontrol prošlo v JS prostředí s náhradou Node fs/path/assert | f98201c |
| Test skutečného mobilního UI | browser-smoke.cjs připraven pro Playwright (10 testů + volitelný offline test), zatím nespuštěn – přímá síťová dostupnost webu i raw souboru z pracovního prostředí selhala | 80fc52d |

### Spuštění a kontrola

- Běžná testovací stránka: https://bernio.cz/Bernio/test/fx-82ce-x/
- Výslovný offline prototyp: https://bernio.cz/Bernio/test/fx-82ce-x/?offline=1. Po první úspěšné registraci ověřit reload bez sítě; registrace zůstane v tomto scope, dokud není odstraněna v nastavení webu/prohlížeče.
- Lokálně v testovacím prostředí: `node tests.cjs`. Pro reálný browser test nainstalovat Playwright, spustit HTTP server v kořeni repozitáře a pak z této složky `node browser-smoke.cjs http://localhost:8000/test/fx-82ce-x/`. Přepínač `--offline` rozšíří kontrolu o odpojení sítě.
- Simulace SW prověřila 4 precache položky, síťové a offline načtení, nedotčené produkční cache a ignorování cizího originu, sousední složky, neznámé cesty a POST. Nejde o potvrzení skutečné instalace PWA v prohlížeči.

### Aktuální zbývající úkoly (mají přednost před staršími seznamy)

- [ ] Spustit browser-smoke.cjs v reálném prohlížeči, opravit zjištěné chyby a otestovat na Androidu. Ověřit konkrétní nasazení na bernio.cz. Poté potvrdit offline cache a instalovatelnost; případně doplnit PNG ikony pro iOS a další prohlížeče.
- [ ] Dokončit QR (SHIFT OPTN): ověřit a implementovat skutečný datový formát a kompatibilitu s Casio službou, ne náhradní QR s pouhým textem. Nastavení verze 3/11 již existuje, samotné generování zatím ne.
- [ ] Porovnat všechny klávesové sekvence na fyzickém fx-82CE X, zejména INS u složitějšího argumentu, lineární šablony log/root, víceřádkový režim, chybové stavy a přesné limity, ALT/SHIFT, menu statistiky a návraty AC. Výpočetní jádro má stále omezenou přesnou symbolickou podporu (např. obecné mocniny π a složitější odmocniny).
- [ ] Dokončit lokalizaci menu pro další jazyky a doladit vzhled displeje a ikon. Doplnit porovnávací testy všech konstant a převodů proti přístroji.
- [ ] Přidat kalkulačku do hlavního rozcestníku až po potvrzení shody a uživatelském ověření.

## Etapa 12 – Bernio Teacher (výslovný požadavek uživatele)

**Implementováno v testovací variantě; živé nasazení s reálnou kamerou a serverem zatím nepotvrzeno.** Zdroj protokolu: původní `index.html` a `teacher.html` repozitáře Berniocal/Bernio. Učitelský vstup: https://bernio.cz/bernio-teacher.

- Pět skutečných po sobě jdoucích stisků AC, mezera nejvýše 1,5 s, otevře kameru a START skener. Vnitřní volání AC, běžné přepínání menu a reset se nepočítají. Po aktivaci testu nelze spustit druhý sken.
- Stejný formát QR `{payload: JSON.stringify(inner)}`, validace kódu a platnosti, přezdívka, potvrzení připnutí Android / asistovaného přístupu iOS; přihlášení do stejné místnosti přes `api/join` s `{code,name}`, heartbeat `api/beat` 1×/s, události `api/event`.
- Zachováno zbarvení podle kódu, časovač, detekce skrytí stránky, pagehide, výpadku sítě a změny viewportu/fullscreen. Při porušení se zastaví heartbeat a zablokuje opakované použití tokenu. Tokenová evidence je záměrně společná s původním Bernio (`bernio.exam.usedTokens.v1`); nastavení kalkulačky a offline cache zůstávají oddělené. QR čtečka uvolňuje kameru při ukončení skenu, neslouží k monitoringu žáků.
- Opraveno rekurzivní volání původního Wake Lock fallbacku, dvojité spuštění při čekání na připojení a závody při zavření kamery. Wake Lock je dostupný jen tam, kde jej dovolí prohlížeč. Potvrzení připnutí je uživatelské, web ho nemůže spolehlivě ověřit ani vynutit; detekce změny viewportu není důkaz podvádění.
- Učitelský zdroj nyní generuje pouze START QR. Neověřenou cestu END (původní klient akceptoval libovolný END) jsme v nové variantě nepovolili. QR výpočtu Casio přes SHIFT OPTN je samostatná dosud nedokončená funkce.
- Commity: 87b76d0 (integrace), b25191c (kamera a vstup), 0eecb14 (simulované testy). `node exam-tests.cjs` – 28/28 kontrol v simulovaném prostředí. `node tests.cjs` – 133/133 dosavadních kontrol prošlo po integraci. Žádné skutečné požadavky na ostrý Worker při testech.

### Akceptační test na telefonu

1. Otevřít aktuální testovací verzi online, 5× AC, povolit kameru, naskenovat nový START QR z učitelské stránky (samostatná zkušební místnost, nikoliv skutečný test).
2. Zadat přezdívku a potvrdit připnutí; ověřit kód/barvu/čas na displeji a zelený stav v Bernio Teacher.
3. Během testu ověřit výpočty a změny MENU, poté záměrně opustit aplikaci; ověřit červený stav učitele, blokaci a nepoužitelnost stejného QR v obou kalkulačkách ve stejném prohlížeči.
4. Zopakovat s novým QR při ztrátě sítě nebo změně rozměrů okna. Ověřit, že kamera po skenu neběží a produkční Bernio funguje nezměněné.

Před nasazením pro ostré zkoušky je nutné provést tento end-to-end test. Další nedokončené úkoly z etapy 10 zůstávají v platnosti.

## Oprava matematických šablon – mocniny a ×10ˣ

- Obecná mocnina bez základu vloží dvě editovatelná pole (základ a exponent); kurzor začíná v základu a šipka nahoru/vpravo přejde do exponentu. Za již zadaným základem vloží pouze horní pole. Po výsledku zachovává Ans. Prázdný základ po stisku x² nebo x³ dostane samostatné pole s pevným exponentem.
- SHIFT + log a SHIFT + ln zobrazují 10 a e s editovatelným horním indexem v matematickém režimu. ×10ˣ zobrazuje vědecký zápis s horním indexem místo interního E; exponent je zatím omezen na celé číslo. ALPHA + ×10ˣ vkládá symbol e, nikoli jeho desetinné rozepsání. Lineární režim zachovává vlastní zápis.
- 146/146 regresních kontrol prošlo v JS prostředí (včetně vykreslovacího HTML, kurzoru, výpočtů a prázdných polí). Fyzické dotykové ovládání zatím nebylo potvrzeno. Commity 643fbc1, 0ba5d42, 488a630.

## Bernio 2 – zveřejnění v rozcestníku

Na žádost uživatele odstraněny oba horní nápisy, zvětšeno písmo vstupu a výsledku, zmenšeny minimální výšky řádků a doplněno přizpůsobení výšce složitějšího výrazu. Název stránky i manifestu Bernio 2; aktualizována izolovaná cache. Rozcestník bernio.cz: Matematika → společné nástroje, vedle původního Bernio (commit 7551272 v Berniocal.github.io). URL kalkulačky zůstává stejná. Regresní sada 146/146; vizuální výsledek na telefonu a nasazení nebyly nezávisle ověřeny.

## Pevný displej a celá výška telefonu

Rozložení používá plnou dostupnou výšku viewportu a pevný podíl 26 % pro LCD (29 % na nízkých obrazovkách); oba LCD řádky mají vyhrazenou stejnou výšku. Klávesnice vyplní zbytek. Odstraněno škálování kalkulačky při změně výrazu. Běžné zlomky používají velké písmo, u hlubokého vnoření se zmenší pouze dotčený řádek a dlouhé výrazy lze posouvat. 146/146 výpočetních a 28/28 simulovaných zkouškových kontrol prošlo; 4 simulované kontroly přizpůsobení písma prošly. Přidán skutečný browser test geometrie, zatím nespuštěn. Commit 0d1def9. PWA cache zvýšena.

## DEL – mazání viditelných jednotek

Mocniny x², x³ a x⁻¹ v matematickém režimu používají stejnou editovatelnou šablonu jako obecná mocnina. DEL/Backspace sdílejí jednu funkci, která přeskočí interní značky, maže číslice a názvy funkcí jako viditelné jednotky a zachovává prázdná pole. 8² → 8^□ → prázdný výraz. 26 nových kontrol, celkem 172/172 regresních a 28/28 simulovaných zkouškových kontrol. Skutečné dotykové ovládání zatím neověřeno. PWA cache zvýšena. Commit 3b735a0.

## Šipky a popisky kláves

Horizontální pohyb používá stejné vizuální jednotky jako vykreslení funkcí (log, ln, trig, Ans, RanInt a další). Přechod do vyplněného pole exponentu přeskočí neviditelnou hranici a přejde přes viditelnou číslici; prázdná pole a pozice pro vložení operátoru mimo šablonu zůstávají dostupné. 33 kláves s legendami má samostatný horní řádek, adaptivní velikost textu a minimální mezeru. Klávesy bez legend jsou centrované. 202/202 regresních kontrol, 28/28 simulovaných zkouškových kontrol. Browser test rozložení připraven, zatím nespuštěn. PWA cache aktualizována. Commity 83a9a29, 5d85f83.
