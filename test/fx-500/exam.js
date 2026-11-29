/* Bernio 3: Teacher protocol ported from Bernio 2. Camera only reads START QR. */
const state={examActive:false,examCode:'',examLocked:false};
const API_BASE="https://examqr.jendabernard.workers.dev";
function API(p){return API_BASE+'/'+p.replace(/^\/+/, '');}
function confirmPinnedMode(){
  return new Promise(resolve => {
    const overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.inset = '0';
    overlay.style.background = 'rgba(0,0,0,0.6)';
    overlay.style.zIndex = '9999';
    overlay.style.display = 'flex';
    overlay.style.alignItems = 'center';
    overlay.style.justifyContent = 'center';

    const box = document.createElement('div');
    box.style.background = '#0f172a';
    box.style.color = '#e5edff';
    box.style.padding = '20px 22px';
    box.style.borderRadius = '12px';
    box.style.maxWidth = '420px';
    box.style.fontFamily = 'system-ui, sans-serif';
    box.style.boxShadow = '0 20px 50px rgba(0,0,0,.6)';

box.innerHTML = `
  <div style="font-size:16px;font-weight:700;margin-bottom:10px">
    Před zahájením testu
  </div>
  <div style="font-size:14px;line-height:1.5;margin-bottom:14px">
    Musí být zapnutý:
    <ul style="margin:8px 0 8px 18px">
      <li>
        <b>Android:</b> Připnutí aplikace<br>
        <span style="font-size:13px;opacity:.9">
          – zapnuté <b>„Zamknout telefon po odepnutí“</b>
        </span>
      </li>
      <li style="margin-top:6px">
        <b>iPhone / iPad:</b> Asistovaný přístup<br>
        <span style="font-size:13px;opacity:.9">
          – <b>zapnutý kód (Passcode)</b><br>
          – <b>vypnutý časovač</b>
        </span>
      </li>
    </ul>
    Návod najdeš
    <a href="https://bernio.cz/Bernio/navod.html"
       target="_blank"
       style="color:#38bdf8;text-decoration:underline">zde</a>.
  </div>
  <div style="display:flex;gap:10px;justify-content:flex-end">
    <button id="pin-no"
      style="padding:8px 12px;border-radius:8px;border:none;
             background:#334155;color:#e5edff">
      Nemám zapnuto
    </button>
    <button id="pin-yes"
      style="padding:8px 12px;border-radius:8px;border:none;
             background:#22c55e;color:#022c22;font-weight:700">
      Mám zapnuto
    </button>
  </div>
`;


    overlay.appendChild(box);
    document.body.appendChild(overlay);

    box.querySelector('#pin-yes').onclick = () => {
      overlay.remove();
      resolve(true);
    };
    box.querySelector('#pin-no').onclick = () => {
      overlay.remove();
      resolve(false);
    };
  });
}





function updateExamUI(){
  document.body.classList.toggle('exam-on', !!state.examActive);

  const badgeCode = document.getElementById('bExamCode');
  const badgeTimer = document.getElementById('bExamTimer');

  // kód z QR
  if (badgeCode) {
    if (state.examActive && state.examCode){
      badgeCode.textContent = state.examCode.toUpperCase();
      badgeCode.classList.add('on');
    } else {
      badgeCode.textContent = '';
      badgeCode.classList.remove('on');
    }
  }

  // timer vlevo – jen v exam-mode
  if (badgeTimer) {
    if (state.examActive){
      badgeTimer.classList.add('on');
      // barva odlišená od kódu (klidně uprav podle vkusu)
      badgeTimer.style.color = '#0aa';
      badgeTimer.style.fontWeight = '700';
    } else {
      badgeTimer.textContent = '';
      badgeTimer.classList.remove('on');
    }
  }
}

  window.updateExamUI = updateExamUI;
// === Exam background tween (5 minut plynule) ===
let examRAF = 0;

function hashCode(str){
  let h = 0; for (let i=0;i<str.length;i++) h = (h*31 + str.charCodeAt(i)) >>> 0;
  return h >>> 0;
}
function seededRandom(seed){
  let x = (seed % 2147483647) || 1;
  return () => (x = (x * 48271) % 2147483647) / 2147483647;
}
function hsl(h, s, l){ return {h, s, l}; } // 0-360, 0-1, 0-1

function hslToRgbArray(h, s, l){
  // očekává h v [0..360), s,l v [0..1]; vrací [R,G,B] 0..255
  const c = (1 - Math.abs(2*l - 1)) * s;
  const hp = (h % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r=0,g=0,b=0;
  if (0<=hp&&hp<1){ r=c; g=x; b=0; }
  else if (1<=hp&&hp<2){ r=x; g=c; b=0; }
  else if (2<=hp&&hp<3){ r=0; g=c; b=x; }
  else if (3<=hp&&hp<4){ r=0; g=x; b=c; }
  else if (4<=hp&&hp<5){ r=x; g=0; b=c; }
  else { r=c; g=0; b=x; }
  const m = l - c/2;
  const R = Math.round((r+m)*255);
  const G = Math.round((g+m)*255);
  const B = Math.round((b+m)*255);
  return [R, G, B];
}
function rgbToCss(rgb){ const [R,G,B] = rgb; return `rgb(${R}, ${G}, ${B})`; }

function lerp(a, b, t){ return a + (b - a) * t; }
function lerpHsl(a, b, t){
  // plynule i přes 360/0 (zkrácenou cestou)
  let dh = ((b.h - a.h + 540) % 360) - 180;
  return hsl(
    (a.h + dh*t + 360) % 360,
    lerp(a.s, b.s, t),
    lerp(a.l, b.l, t)
  );
}

let tween = null;
/*
  tween = {
    rand,               // RNG pro deterministické další cíle
    start1, start2,     // HSL start gradientu
    end1, end2,         // HSL cíl gradientu
    t0,                 // start timestamp (ms)
    dur: 300000         // 5 minut
  }
*/
// === Forbidden / similar-to-base-color filter ===
const BASE_BG_HEX = ['#203347', '#1a2c3d']; // běžné pozadí kalkulačky

function hexToRgb(hex){
  const h = hex.replace('#','');
  return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)];
}
function srgbToLinear(v){ // v ∈ [0..1]
  return (v <= 0.04045) ? (v/12.92) : Math.pow((v+0.055)/1.055, 2.4);
}
function rgbDistLinear(a, b){ // eukleid v lineárním RGB, citlivější na tmavé
  const al = a.map(v => srgbToLinear(v/255));
  const bl = b.map(v => srgbToLinear(v/255));
  const dx = al[0]-bl[0], dy = al[1]-bl[1], dz = al[2]-bl[2];
  return Math.sqrt(dx*dx + dy*dy + dz*dz);
}
const FORBIDDEN_RGB = BASE_BG_HEX.map(hexToRgb);
// práh podobnosti – 0.18 je docela přísný; zvětši → víc vyhazuje
const FORBIDDEN_DIST = 0.18;

function isNearForbidden(rgb){
  return FORBIDDEN_RGB.some(base => rgbDistLinear(rgb, base) < FORBIDDEN_DIST);
}

function randomPastel(rand){
  // původně sis bral h, s, l → nechávám styl podobný
  // Pastely: vyšší s, vyšší l (ale ne úplně křiklavé)
  let tries = 0;
  while(true){
    const h = rand()*360;
    const s = 0.45 + rand()*0.35;   // 45–80 %
    const l = 0.62 + rand()*0.18;   // 62–80 %
    const rgb = hslToRgbArray(h, s, l);  // [R,G,B]



    // vyřaď barvy podobné běžnému pozadí kalkulačky
    if (!isNearForbidden(rgb)) {
      return { h, s, l, rgb };
    }
    if (++tries > 40){
      // nouzový únik – když náhodou padáme jen do zakázané zóny
      return { h, s, l, rgb };
    }
  }
}

function hueDiff(a,b){
 const d = Math.abs(a.h - b.h) % 360;
return d > 180 ? 360 - d : d;
}
function pickNextTargets(rand){
const c1 = randomPastel(rand);
let c2 = randomPastel(rand);
let tries = 0;
 // udrž aspoň ~50° rozestup v hue, ať nejsou obě barvy moc podobné
 while (hueDiff(c1, c2) < 50 && tries++ < 20) c2 = randomPastel(rand);
 return { c1, c2 };
} 
function applyGradient(c1, c2){
  const rgb1 = hslToRgbArray(c1.h, c1.s, c1.l);
  const rgb2 = hslToRgbArray(c2.h, c2.s, c2.l);
  document.documentElement.style.setProperty('--exam-c1', rgbToCss(rgb1));
document.documentElement.style.setProperty('--exam-c2', rgbToCss(rgb2));


}


function stepExamTween(now){
  if(!tween) return;
  const {start1, start2, end1, end2, t0, dur, rand} = tween;
  let p = (now - t0) / dur;
  if (p >= 1){
    // hotovo – nastav cíl, vygeneruj nový cíl, reset času
    applyGradient(end1, end2);
    const next = pickNextTargets(rand);
    tween.start1 = end1;
    tween.start2 = end2;
    tween.end1 = next.c1;
    tween.end2 = next.c2;
    tween.t0 = now;
     p = 0;
    // nová (náhodná) délka příštího přechodu
    tween.dur = 45000 + Math.floor(rand()*45000);
  }
  const cur1 = lerpHsl(tween.start1, tween.end1, Math.min(Math.max(p,0),1));
  const cur2 = lerpHsl(tween.start2, tween.end2, Math.min(Math.max(p,0),1));
  applyGradient(cur1, cur2);
  examRAF = requestAnimationFrame(stepExamTween);
}

function startExamColorCycleDeterministic(code){
  stopExamColorCycle(); // jistota čistého startu

  const seed = hashCode(String(code||'').toUpperCase());
  const rand = seededRandom(seed);

 // Počáteční barvy: hned náhodné pastely (žádná fixní růžová)
 const first  = pickNextTargets(rand);
 const start1 = first.c1;
 const start2 = first.c2;
 const target = pickNextTargets(rand);
  tween = {
    rand,
    start1, start2,
    end1: target.c1,
    end2: target.c2,
    t0: performance.now(),
   // rychlejší a variabilní: 45–90 s
   dur: 45000 + Math.floor(rand()*45000)
  };

  // nastav okamžitě start, ať UI hned sedí
  applyGradient(start1, start2);

  examRAF = requestAnimationFrame(stepExamTween);
}

function stopExamColorCycle(){
  if (examRAF){ cancelAnimationFrame(examRAF); examRAF = 0; }
  tween = null;
  // vrátit default (necháš klidně růžovou nebo smaž proměnné)
  document.documentElement.style.removeProperty('--exam-c1');
  document.documentElement.style.removeProperty('--exam-c2');
}



async function notifyEvent(type, extra = {}) {
  try {
    await fetch(API('api/event'), {
      method: 'POST', keepalive:true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: state.examCode || '',
        pid: Exam.state.pid || null,
        type,                          // 'hidden' | 'offline' | (volitelně 'online')
        ...extra
      })
    });
  } catch (_) {}
}


// ===== Heartbeat (GDPR-safe) =====
// Odesílá jen: {code, pid, visible, online, locked, reason?}. Žádné device, userAgent, IP atd. (to už je mimo JS).
let __beatTimer = null;

async function sendBeat(reason = null){
  try{
    if (!Exam.state.active || !state.examCode || !Exam.state.pid) return;
    const payload = {
      code: state.examCode,
      pid: Exam.state.pid,
      visible: !document.hidden,
      online: !!navigator.onLine,
      locked: false
    };
    if (reason) payload.reason = reason;
    await fetch(API('api/beat'), {
      method:'POST',
      headers:{ 'Content-Type':'application/json' },
      body: JSON.stringify(payload)
    });
  }catch(_){}
}

function startBeat(){
  stopBeat();
  __beatTimer = setInterval(()=>{ sendBeat(); }, 1000);
  sendBeat();
}

function stopBeat(){
  if (__beatTimer){ clearInterval(__beatTimer); __beatTimer = null; }
}


// Screen Wake Lock only; unsupported platforms retain normal OS behavior.
let __wakeLock=null, __wakePending=false;
async function startKeepAwake(){
 if(__wakeLock||__wakePending||!state.examActive||!navigator.wakeLock?.request)return;
 __wakePending=true;
 try{const lock=await navigator.wakeLock.request('screen');
  if(!state.examActive){await lock.release();return;}
  __wakeLock=lock;lock.addEventListener('release',()=>{if(__wakeLock===lock)__wakeLock=null;});
 }catch(_){}finally{__wakePending=false;}
}
async function stopKeepAwake(){
 const lock=__wakeLock;__wakeLock=null;
 if(lock)try{await lock.release();}catch(_){}
}
// Minimalistický Exam (bez senzorů, bez zvuků, jen UI + eventy)
const Exam = (() => {
  const S = { active:false, joining:false, pid:null, startAt:0, timerId:0, token:null };

  function setUIOn(code){
    state.examActive = true;
    state.examCode   = code;
    updateExamUI();
    startExamColorCycleDeterministic(code);
    const tEl = document.getElementById('bExamTimer');
    const tick = () => {
      if (!S.startAt || !tEl) return;
      const mins = Math.floor((Date.now() - S.startAt)/60000);
      tEl.textContent = `${mins} min`;
      tEl.classList.add('on');
    };
    if (S.timerId) clearInterval(S.timerId);
    tick();
    S.timerId = setInterval(tick, 6000);
    startKeepAwake();
  }
  function setUIOff(){
    if (S.timerId) { clearInterval(S.timerId); S.timerId = 0; }
    const tEl = document.getElementById('bExamTimer');
    if (tEl) { tEl.textContent=''; tEl.classList.remove('on'); }
    state.examActive = false;
    state.examCode   = '';
    updateExamUI();
    stopExamColorCycle();
    stopKeepAwake();
  }

  // === Zámek při porušení pravidel (odchod z aplikace) ===
  let lockOverlay = null;
  function showLock(msg){
    if (!lockOverlay){
      lockOverlay = document.createElement('div');
      lockOverlay.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;padding:18px';
      const box = document.createElement('div');
      box.style.cssText = 'max-width:520px;width:100%;background:#111827;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:18px;color:#fff;font:600 16px/1.45 system-ui,Segoe UI,Roboto;text-align:center';
      const h = document.createElement('div');
      h.style.cssText = 'font-size:20px;font-weight:900;margin-bottom:10px';
      h.textContent = 'Testový mód zablokován';
      const p = document.createElement('div');
      p.style.cssText = 'opacity:.92;margin-bottom:14px';
      p.textContent = msg || 'Opustil jsi aplikaci během testu.';
      const b = document.createElement('button');
      b.textContent = 'OK';
      b.style.cssText = 'background:#ef4444;color:#fff;border:none;border-radius:12px;padding:10px 14px;font-weight:900;cursor:pointer;width:100%';
      b.addEventListener('pointerdown', ()=>{ try{ location.reload(); }catch(_){ } }, {passive:true});
      box.appendChild(h); box.appendChild(p); box.appendChild(b);
      lockOverlay.appendChild(box);
    }
    document.body.appendChild(lockOverlay);
  }

  function markTokenLocked(reason){
    const USED_KEY = 'bernio.exam.usedTokens.v1';
    try{
      const used = JSON.parse(localStorage.getItem(USED_KEY)||'{}')||{};
      if (S.token){
        used[S.token] = { ...(used[S.token]||{}), used:true, locked:true, lockedAt:Date.now(), lastReason:reason||'left' };
        localStorage.setItem(USED_KEY, JSON.stringify(used));
      }
    }catch(_){ }
  }

  function violate(reason){
    if (!S.active) return;
    stopBeat();
    markTokenLocked(reason||'left');
    notifyEvent(reason==='offline'?'offline':'hidden', { reason: reason||'left', locked:true });
    // vypnout test UI
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('offline', onOffline);
    window.removeEventListener('online', onOnline);
    window.removeEventListener('pagehide', onPageHide);
    window.removeEventListener('resize', onViewportEvent);
    if (window.visualViewport) window.visualViewport.removeEventListener('resize', onViewportEvent);
    document.removeEventListener('fullscreenchange', onViewportEvent);
    S.active = false;
    setUIOff();
    state.examLocked=true;
    showLock('Opustil jsi aplikaci během testu. Testový mód se vypnul a tento QR kód už na tomto zařízení nejde použít.');
  }

  function onPageHide(){ if (S.active) violate('pagehide'); }

  function onVisibility(){ if (S.active && document.hidden) violate('hidden'); }
  function onOffline(){ if (S.active && !navigator.onLine) violate('offline'); }
  function onOnline(){ /* případně: if (S.active) notifyEvent('online'); */ }


  // ===== Anti-overlay / split-screen monitor (GDPR-safe) =====
  // Nemůžeme zakázat pop-up/split-screen, ale můžeme to okamžitě detekovat a ukončit testový mód.
  // Detekujeme změnu velikosti viewportu / visualViewportu nebo odchod z fullscreen (pokud byl).
  const VIEW_TOL_PX = 24; // tolerance kvůli lištám; plovoucí okno / split-screen obvykle změní víc
  let __baseW = 0, __baseH = 0, __baseVVW = 0, __baseVVH = 0, __baseFS = false;

  function measureViewport(){
    const vv = window.visualViewport;
    return {
      w: Math.round(window.innerWidth || 0),
      h: Math.round(window.innerHeight || 0),
      vvw: vv ? Math.round(vv.width || 0) : 0,
      vvh: vv ? Math.round(vv.height || 0) : 0,
      fs: !!document.fullscreenElement
    };
  }
  function setBaselineViewport(){
    const m = measureViewport();
    __baseW = m.w; __baseH = m.h; __baseVVW = m.vvw; __baseVVH = m.vvh; __baseFS = m.fs;
  }
  function viewportChanged(){
    const m = measureViewport();
    const dw = Math.abs(m.w - __baseW);
    const dh = Math.abs(m.h - __baseH);
    const dvw = __baseVVW ? Math.abs(m.vvw - __baseVVW) : 0;
    const dvh = __baseVVH ? Math.abs(m.vvh - __baseVVH) : 0;

    // Pokud jsme začali ve fullscreen, hlídej odchod z fullscreen
    if (__baseFS && !m.fs) return true;

    // Změna rozměrů okna (split-screen/pop-up) – typicky velká změna
    if (dw > VIEW_TOL_PX || dh > VIEW_TOL_PX) return true;
    if (dvw > VIEW_TOL_PX || dvh > VIEW_TOL_PX) return true;

    return false;
  }

  function onViewportEvent(){
    if (S.active && viewportChanged()) violate('viewport');
  }

  async function start(payload){
    if(S.active||S.joining)return;
    S.joining=true;try{await join(payload);}finally{S.joining=false;}
  }
  async function join(payload){
    if (!navigator.onLine){ alert('Pro start musíš být online.'); return; }

    // payload může být jen string kódu (zpětná kompatibilita)
    const P = (payload && typeof payload === 'object') ? payload : { code: payload };
    if(String(P.type||'START').toUpperCase()!=='START'){alert('Neplatný START QR kód.');return;}
    const normCode = String(P.code||'').trim().toUpperCase();
    if (!/^[A-Z0-9]{3}$/.test(normCode)){ alert('Neplatný kód testu.'); return; }

// Časové okno (porovnávej vždy v ms; payload může být v sekundách i ms)
const now = Date.now();

const toMs = (ts) => {
  ts = Number(ts || 0);
  // pokud je to v sekundách (cca 1e9), převedeme na ms; ms jsou cca 1e12+
  return ts && ts < 1e12 ? ts * 1000 : ts;
};

const fromMs = toMs(P.fromTs);
const toMs_  = toMs(P.toTs);

if (fromMs && now < fromMs){
  alert('Testový mód ještě není aktivní.');
  return;
}
if (toMs_ && now > toMs_){
  alert('Platnost QR kódu už skončila.');
  return;
}


    // Jednorázový token (z QR). Když chybí, použijeme den+kód.
    const day = String(P.day || '').trim();
    const token = String(P.token || (day ? (day+'|'+normCode) : ('|'+normCode))).trim();

    // Lokální ochrana proti opětovnému použití stejného QR (stejný token)
    const USED_KEY = 'bernio.exam.usedTokens.v1';
    function loadUsed(){
      try{ return JSON.parse(localStorage.getItem(USED_KEY)||'{}')||{}; }catch(_){ return {}; }
    }
    function saveUsed(obj){
      try{ localStorage.setItem(USED_KEY, JSON.stringify(obj||{})); }catch(_){ }
    }

    const used = loadUsed();
    const rec = used[token];
    if (rec && (rec.locked || rec.used)){
      alert('Tenhle QR kód už byl na tomto zařízení použit a nejde spustit znovu.');
      return;
    }

    // Identifikátor (přezdívka) – server je přísný na "input", tak to normalizujeme
    let ident = (window.prompt && window.prompt('Zadej svou přezdívku:')) || '';
    ident = String(ident||'').trim();
    // povolíme běžné znaky a omezíme délku (kvůli validaci ve Workeru)
    ident = ident.replace(/\s+/g,' ').replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,24);
    if (!ident){ alert('Bez přezdívky nelze pokračovat.'); return; }

    // Kontrolní potvrzení režimu (Android Připnutí aplikace / iOS Asistovaný přístup)
    const pinnedOk = await confirmPinnedMode();
    if (!pinnedOk){
      alert('Test nelze spustit bez zapnutého Připnutí aplikace / Asistovaného přístupu.');
      return;
    }

    // Připoj se do roomu – Worker očekává přesně { code, ident } (jinak vrací "Bad input")
try{
  const resp = await fetch(API('api/join'), {
    method:'POST',
    headers:{ 'Content-Type':'application/json' },
body: JSON.stringify({
  code: normCode,
  name: ident
})
  });

  const text = await resp.text();
  const data = text ? JSON.parse(text) : null;

  if (!resp.ok) throw new Error((data && data.error) || `${resp.status} ${resp.statusText}`);
  if (!data || !data.pid) throw new Error('Bad response from /api/join');
  S.pid = data.pid;


}catch(e){
  alert('Nelze se připojit k testu.\n' + String(e.message||e));
  return;
}


    // označ token jako použitý
    used[token] = { used:true, locked:false, day: day||null, code: normCode, usedAt: Date.now() };
    saveUsed(used);

    // uložíme si token pro případ porušení pravidel
    S.token = token;

    S.active = true;
    S.startAt = Date.now();
    setUIOn(normCode);
    startBeat();

    // Při opuštění aplikace -> porušení pravidel
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    window.addEventListener('pagehide', onPageHide);


    // Monitor zmenšení/zvětšení okna (split-screen / plovoucí okno) => okamžitě ukončit testový mód
    setBaselineViewport();
    window.addEventListener('resize', onViewportEvent);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', onViewportEvent);
    document.addEventListener('fullscreenchange', onViewportEvent);

    ac(true);state.resultShown = true;
    state.resultStr = 'Testový mód aktivní.';
    if(document.hidden||!navigator.onLine){violate(document.hidden?'hidden':'offline');return;}
    render();
  }
  function finish(){
    if (!S.active) return;
    stopBeat();window.removeEventListener('resize', onViewportEvent);window.visualViewport?.removeEventListener('resize', onViewportEvent);document.removeEventListener('fullscreenchange', onViewportEvent);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('offline', onOffline);
    window.removeEventListener('online', onOnline);
    window.removeEventListener('pagehide', onPageHide);
    S.active = false;
    S.pid = null;
    S.startAt = 0;
    S.token = null;
    setUIOff();
    ac(true);state.resultShown = true;
    state.resultStr = 'Zkouška ukončena.';
    render();
  }
  return { start, finish, get state(){ return S; } };
})();

// END EXAM PROTOCOL
let __acTapCount = 0;
let __acTapLast  = 0;
function __trackACTap(){
  if (Exam.state.active||Exam.state.joining) return false;
  const now = Date.now();
  if (now - __acTapLast > 1500) __acTapCount = 0;
  __acTapLast = now;
  __acTapCount++;
  if (__acTapCount >= 5){
    __acTapCount = 0;
    try{ startExamScan(); }catch(_){ }
    return true;
  }
  return false;
}


function ac(hard=false){if(hard){s.mode='COMP';s.memory=0;s.stat.clear();s.eq=null;s.angle='DEG';s.format='NORM';s.norm=1;s.digits=0;s.other=0;s.improper=false;}app.press('ac');}
const QR = (() => {
  let overlay, video, note, btnX, running = false, stopCb = null, scanGeneration=0;
  let pickBtn, fileInput, currentStream = null, raf = 0;
  let stopReader = null;

  // ➕ Nové:
  const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent || '');
  let suspended = false;  // když otevřeme picker, pozastavíme sken
  let _resume = null;     // funkce, kterou naplní start() pro návrat ke skenu

  function releaseCamera(){
    try{
      if (currentStream) { currentStream.getTracks().forEach(t => t.stop()); }
    }catch(_){}
    currentStream = null;
    if (video) video.srcObject = null;
  }

  function buildUI(){
    if (overlay) return;

    overlay = document.createElement('div');
    overlay.style.cssText = "display:none;position:fixed;inset:0;background:rgba(0,0,0,.7);place-items:center;z-index:99999";

    const box = document.createElement('div');
    box.style.cssText = "background:#111;color:#fff;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:8px;align-items:center;max-width:92vw";

    video = document.createElement('video');
    video.playsInline = true;
    video.muted = true;
    video.style.cssText = "width:min(92vw,520px);max-height:70vh;border-radius:8px;background:#000";

    note = document.createElement('div');
    note.style.cssText = "font:600 16px/1.4 system-ui,Segoe UI,Roboto;opacity:.95;text-align:center";

    btnX = document.createElement('button');
    btnX.textContent = "Zavřít";
    btnX.style.cssText = "position:absolute;right:12px;top:12px;background:#ef4444;color:#fff;border:none;border-radius:10px;padding:8px 12px;font-weight:700;cursor:pointer";
    btnX.addEventListener('pointerdown', () => stop(), { passive:true });

 // „Nahrát fotku QR“ uprostřed dole
pickBtn = document.createElement('button');
pickBtn.textContent = 'Nahrát fotku QR';
pickBtn.style.cssText =
  "position:absolute;left:50%;bottom:12px;transform:translateX(-50%);" +
  "background:#3b82f6;border:none;color:#fff;padding:10px 14px;" +
  "border-radius:999px;font-weight:700;box-shadow:0 8px 20px rgba(0,0,0,.2)";

// průhledný input přes tlačítko – uživatelský tap jde přímo do inputu
fileInput = document.createElement('input');
fileInput.type = 'file';
fileInput.accept = 'image/*';
fileInput.multiple = false;
// ➕ důležité pro iOS „Pořídit snímek“ zadní kamerou:
fileInput.setAttribute('capture', 'environment');

// klíčové: NE display:none; musí být „viditelný“ (byť průhledný)
fileInput.style.cssText =
  "position:absolute;left:50%;bottom:12px;transform:translateX(-50%);" +
  "opacity:0;width:calc(100vw - 40px);max-width:320px;height:44px;" +
  "cursor:pointer;"; // pokryje tlačítko

// ➕ před otevřením pickeru POZASTAV skenování úplně (iOS je na to citlivý)
fileInput.addEventListener('pointerdown', () => {
  // pozastavený stav – po návratu z pickeru se vrátíme do skenu
  suspended = true;
  cancelAnimationFrame(raf);
  if (stopReader) { try { stopReader(); } catch {} }
  stopReader = null;
  releaseCamera();
}, { passive: true });

// po výběru souboru / pořízení fotky
fileInput.addEventListener('change', onPickFile);

// a přimontuj do overlaye
overlay.appendChild(pickBtn);
overlay.appendChild(fileInput);
box.appendChild(video);
box.appendChild(note);
overlay.appendChild(box);
overlay.appendChild(btnX);



    document.body.appendChild(overlay);
    overlay.addEventListener('pointerdown', (e) => {
  if (e.target === overlay) stop();
}, { passive:true });
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && overlay && overlay.style.display !== 'none') stop();
});
  }

  function parseExamPayload(text){
    try {
      const outer = JSON.parse(text);
      if (outer && outer.payload) return JSON.parse(outer.payload);
    } catch {}
    try {
      if (/^https?:\/\//i.test(text)) {
        const u = new URL(text);
        const p = u.searchParams.get('payload') || u.searchParams.get('p') || u.hash.replace(/^#/,'');
        if (p) return JSON.parse(decodeURIComponent(p));
        const code = u.searchParams.get('code');
        const type = (u.searchParams.get('type') || 'START').toUpperCase();
        const ts = +(u.searchParams.get('ts') || 0);
        const expSec = +(u.searchParams.get('expSec') || 0);
        if (code) return { code, type, ts, expSec };
      }
    } catch {}
    if (/^[A-Za-z0-9]{1,8}\|/.test(text)) {
      const [code, type='START', ts='0', expSec='0'] = text.split('|');
      return { code, type: String(type).toUpperCase(), ts:+ts, expSec:+expSec };
    }
    return null;
  }

  async function ensureFallback(){
    if (window.ZXing) return window.ZXing;
    // Na některých telefonech existuje BarcodeDetector, ale pro jistotu používáme ZXing (stabilnější napříč zařízeními).
    await new Promise((res,rej)=>{
      const s=document.createElement('script');
      s.src="https://cdn.jsdelivr.net/npm/@zxing/library@0.20.0/umd/index.min.js";
      s.onload=res; s.onerror=rej;
      document.head.appendChild(s);
    });
    return window.ZXing;
  }
function waitVideoReady(v, timeoutMs=2500){
  if (!v) return Promise.resolve();
  if (v.readyState >= 2 && v.videoWidth > 0) return Promise.resolve();
  return new Promise((resolve) => {
    let done = false;
    const cleanup = () => {
      if (done) return;
      done = true;
      v.removeEventListener('loadedmetadata', onReady);
      v.removeEventListener('loadeddata', onReady);
      v.removeEventListener('canplay', onReady);
      clearTimeout(t);
      resolve();
    };
    const onReady = () => cleanup();
    v.addEventListener('loadedmetadata', onReady, { once:true });
    v.addEventListener('loadeddata', onReady, { once:true });
    v.addEventListener('canplay', onReady, { once:true });
    const t = setTimeout(cleanup, timeoutMs);
  });
}

async function restartLiveScan(noteText) {
  if(!running)return;
  const generation=++scanGeneration;
  if (note && noteText) note.textContent = noteText;

  // Ukonči případného čteče a kameru
  cancelAnimationFrame(raf);
  if (stopReader) { try { stopReader(); } catch {} }
  stopReader = null;
  releaseCamera();

  // Znovu otevřít kameru
  let stream = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:'environment' }, audio:false });
  } catch {
    if (note) note.textContent = 'Kameru nelze otevřít. Zkontrolujte oprávnění.';
    return;
  }
  if(!running||generation!==scanGeneration){stream.getTracks().forEach(t=>t.stop());return;}
  currentStream = stream;
  video.srcObject = stream;
  try { await video.play(); } catch {}
  await waitVideoReady(video);

  // Rovnou startni ZXing
  await startZXing();
}


  function deliver(text){
    if(!running)return;
    const inner = parseExamPayload(text);
    if(!inner||String(inner.type||'START').toUpperCase()!=='START'||!inner.code){note.textContent='Neplatný START QR kód. Naskenuj kód z Bernio Teacher.';return;}
    stop();Exam.start(inner);
  }
function rotateCanvas(srcCanvas, deg){
  const rad = (deg % 360) * Math.PI / 180;
  const s = Math.sin(rad), c = Math.cos(rad);
  const w = srcCanvas.width, h = srcCanvas.height;
  // nový rozměr obálky
  const nw = Math.abs(w * c) + Math.abs(h * s);
  const nh = Math.abs(w * s) + Math.abs(h * c);
  const dst = document.createElement('canvas');
  dst.width = Math.max(1, Math.round(nw));
  dst.height = Math.max(1, Math.round(nh));
  const ctx = dst.getContext('2d', { willReadFrequently: true });
  ctx.translate(dst.width / 2, dst.height / 2);
  ctx.rotate(rad);
  ctx.drawImage(srcCanvas, -w / 2, -h / 2);
  return dst;
}

async function onPickFile(){
  if(!running)return;
  const generation=scanGeneration;
  const f = fileInput.files && fileInput.files[0];
  fileInput.value = ''; // reset pro další výběr

  if (!f) {
    // Uživatel zrušil → rovnou obnovíme live scan, ať nemusí nic mačkat
    restartLiveScan('Namiřte na START QR…');
    return;
  }

  let text = null;
  try {
    await ensureFallback();
    if (window.ZXing && ZXing.BrowserMultiFormatReader) {
      const hints = new Map();
      hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [ZXing.BarcodeFormat.QR_CODE]);
      hints.set(ZXing.DecodeHintType.TRY_HARDER, true);

      const reader = new ZXing.BrowserMultiFormatReader(hints);

      const url = URL.createObjectURL(f);
      const img = document.createElement('img');
      img.src = url;
      await img.decode().catch(()=>{});
      const res = await reader.decodeFromImage(img).catch(()=>null);
      URL.revokeObjectURL(url);

      if (res) text = res.getText && res.getText();
    }
  } catch(_) {}

  if(!running||generation!==scanGeneration)return;
  if (text) {
    // Úspěch → deliver sám zavře overlay (volá stop())
    deliver(text);
    return;
  }

  // Neúspěch → nezavírej overlay. Okamžitě znova živý sken.
  restartLiveScan('QR z fotky se nepodařilo přečíst. Zkuste namířit kameru…');
}


async function start(kind){ // 'START' | 'END'
  if (running||Exam.state.active||Exam.state.joining) return;
  const generation=++scanGeneration;
  buildUI();
  overlay.style.display = 'grid';
  note.textContent = (kind === 'START') ? 'Namiřte na START QR…' : 'Namiřte na END QR…';
  running = true;

  // kamera
  let stream = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
      audio: false
    });
  } catch {
    note.textContent = 'Kameru nelze otevřít. Povol kameru nebo nahraj fotku START QR.';
    return;
  }

  if(!running||generation!==scanGeneration){stream.getTracks().forEach(t=>t.stop());return;}
  currentStream = stream;
  video.srcObject = stream;
  await video.play().catch(()=>{});

  // ✅ rovnou startni ZXing (žádný BarcodeDetector, žádné fallback smyčky)
  await startZXing();
}




  // 2) ZXing fallback (nebo primární, když BD není)
async function startZXing(){
  try {
    await ensureFallback();if(!running||!currentStream)return;
    // Na některých Android telefonech (např. Samsung) může MultiFormatReader zlobit,
    // proto používáme přímo QR reader a čteme z existujícího <video>.
    const reader = new ZXing.BrowserQRCodeReader(undefined, {
      delayBetweenScanAttempts: 80,
      delayBetweenScanSuccess: 250
    });

    stopReader = () => { try { reader.reset(); } catch {} };

    // Jestli je v knihovně dostupné čtení ze streamu, použij ho (nejméně problémů s kamerou)
    if (typeof reader.decodeFromStream === 'function' && currentStream) {
      reader.decodeFromStream(currentStream, video, (res /*, err*/) => {
        if (!running) return;
        if (res) {
          const text = res.getText && res.getText();
          if (text) deliver(text);
        }
      });
      return;
    }

    // fallback: čti z video elementu (nevytváří další getUserMedia)
    reader.decodeFromVideoElementContinuously(video, (res /*, err*/) => {
      if (!running) return;
      if (res) {
        const text = res.getText && res.getText();
        if (text) deliver(text);
      }
    });
  } catch (e) {
    console.warn('ZXing init failed', e);
    if (note) note.textContent = 'Čtečku se nepodařilo inicializovat.';
  }
}
 
function stop(){
  scanGeneration++;running = false;
  suspended = false;
  _resume = null;
  cancelAnimationFrame(raf);
  if (stopReader) { try { stopReader(); } catch {} }
  stopReader = null;
  releaseCamera();
  if (overlay) overlay.style.display = 'none';
}

  return { start, stop, get running(){return running;} };
})();


function startExamScan(){if(!state.examLocked&&!Exam.state.active&&!Exam.state.joining&&navigator.onLine)QR.start('START');else if(!navigator.onLine)alert('Pro zahájení testu je nutné připojení k internetu.');}
