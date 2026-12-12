/* migrazione brand: copia i dati salvati con il vecchio prefisso "aurum." */
try {
  for (let i = 0; i < localStorage.length; i++) {
    const __k = localStorage.key(i);
    if (__k && __k.indexOf("aurum.") === 0) {
      const __nk = "private." + __k.slice(6);
      if (localStorage.getItem(__nk) === null) localStorage.setItem(__nk, localStorage.getItem(__k));
    }
  }
} catch (e) {}

/* ---------- carte base rimosse/modificate dall'utente ---------- */
const DELETED_BASE_KEY = "private.deletedbase.v1";
let deletedBase = new Set();
try { deletedBase = new Set(JSON.parse(localStorage.getItem(DELETED_BASE_KEY) || "[]")); } catch (e) { deletedBase = new Set(); }
function saveDeletedBase() { try { localStorage.setItem(DELETED_BASE_KEY, JSON.stringify([...deletedBase])); } catch (e) {} }

const BASE_OVERRIDES_KEY = "private.baseoverrides.v1";
let baseOverrides = {};
try { baseOverrides = JSON.parse(localStorage.getItem(BASE_OVERRIDES_KEY) || "{}") || {}; } catch (e) { baseOverrides = {}; }
function saveBaseOverrides() {
  try { localStorage.setItem(BASE_OVERRIDES_KEY, JSON.stringify(baseOverrides)); }
  catch (e) {
    showError("Memoria dell'app piena: rimuovi una foto o usa una foto più piccola.");
    try { localStorage.removeItem("private.imgcompact.v2"); } catch (err) {}
    setTimeout(() => { if (typeof compactStoredImages === "function") compactStoredImages(true); }, 80);
  }
}

const STORE = "private.custom.v1";

/* curve di primavera (spring) per le carte, come nel portafoglio di iOS */
const SPRING_CARD = "linear(0, 0.0147 4.5%, 0.0534 9.1%, 0.1092 13.6%, 0.1763 18.2%, 0.2501 22.7%, 0.3269 27.3%, 0.4039 31.8%, 0.4787 36.4%, 0.5499 40.9%, 0.6163 45.5%, 0.6772 50%, 0.7323 54.5%, 0.7815 59.1%, 0.8248 63.6%, 0.8624 68.2%, 0.8947 72.7%, 0.922 77.3%, 0.9449 81.8%, 0.9637 86.4%, 0.9789 90.9%, 0.991 95.5%, 1 100%)";
const SPRING_CLOSE = "linear(0, 0.05 4.5%, 0.1611 9.1%, 0.2934 13.6%, 0.4246 18.2%, 0.5435 22.7%, 0.6453 27.3%, 0.7293 31.8%, 0.7965 36.4%, 0.8492 40.9%, 0.8897 45.5%, 0.9204 50%, 0.9432 54.5%, 0.9599 59.1%, 0.9721 63.6%, 0.9809 68.2%, 0.987 72.7%, 0.9914 77.3%, 0.9944 81.8%, 0.9964 86.4%, 0.9978 90.9%, 0.9987 95.5%, 1 100%)";
const SPRING_SHIFT = "linear(0, 0.0104 4.5%, 0.0387 9.1%, 0.081 13.6%, 0.1338 18.2%, 0.1941 22.7%, 0.2591 27.3%, 0.3268 31.8%, 0.3953 36.4%, 0.4629 40.9%, 0.5286 45.5%, 0.5914 50%, 0.6506 54.5%, 0.7056 59.1%, 0.7561 63.6%, 0.802 68.2%, 0.8432 72.7%, 0.8798 77.3%, 0.9119 81.8%, 0.9398 86.4%, 0.9635 90.9%, 0.9836 95.5%, 1 100%)";
const SPRING_LAND = "linear(0, 0.0476 4.5%, 0.162 9.1%, 0.3089 13.6%, 0.4634 18.2%, 0.6091 22.7%, 0.7362 27.3%, 0.8404 31.8%, 0.9207 36.4%, 0.9788 40.9%, 1.0176 45.5%, 1.0407 50%, 1.0518 54.5%, 1.0542 59.1%, 1.051 63.6%, 1.0444 68.2%, 1.0363 72.7%, 1.028 77.3%, 1.0202 81.8%, 1.0134 86.4%, 1.008 90.9%, 1.0038 95.5%, 1 100%)";
try {
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty("--spring-card", SPRING_CARD);
  rootStyle.setProperty("--spring-close", SPRING_CLOSE);
  rootStyle.setProperty("--spring-shift", SPRING_SHIFT);
  rootStyle.setProperty("--spring-land", SPRING_LAND);
} catch (e) {}

/* ---------- solo verticale: blocca la rotazione dove il browser lo permette ---------- */
try {
  if (screen.orientation && typeof screen.orientation.lock === "function") {
    const lockPortrait = () => { screen.orientation.lock("portrait").catch(() => {}); };
    lockPortrait();
    document.addEventListener("visibilitychange", () => { if (!document.hidden) lockPortrait(); });
    /* alcuni browser accettano il blocco solo dopo un tocco */
    document.addEventListener("pointerdown", lockPortrait, { once: true });
    window.addEventListener("orientationchange", () => setTimeout(lockPortrait, 200));
  }
} catch (e) {}

/* ---------- niente zoom con le dita ---------- */
document.addEventListener("gesturestart", e => e.preventDefault(), { passive: false });
document.addEventListener("touchmove", e => {
  if (e.touches.length > 1) e.preventDefault();
}, { passive: false });

/* ---------- niente selezione del testo fuori dai campi ---------- */
document.addEventListener("selectstart", e => {
  const t = e.target;
  if (t && t.closest && t.closest("input,textarea,select,[contenteditable]")) return;
  e.preventDefault();
});

const BASE = [
  {
    id: "imm",
    theme: "crimson",
    org: "Private House",
    title: "IMMUNITAS",
    line: "Circolo privato",
    serial: "N. 0001 / 0100",
    tag: "Circolo",
    holder: "Luca Cabrelle",
    meta: "Socio onorario",
    qr: "assets/qr-imm.png",
    code: "PRIVATEHOUSE:IMMUNITAS:0001",
    rows: [
      ["Tessera", "Immunitas · Circolo privato"],
      ["Intestatario", "Luca Cabrelle"],
      ["Status", "Socio onorario"],
      ["Validità", "Permanente"],
      ["Accesso", "Su presentazione"],
      ["Seriale", "N. 0001 / 0100"],
      ["Codice", "PRIVATEHOUSE:IMMUNITAS:0001", "mono"]
    ],
    notes: [
      "Tessera personale e non trasferibile: l'ingresso è riservato al titolare.",
      "L'accesso è soggetto a conferma della direzione e alle condizioni della serata.",
      "Immunitas è un circolo privato: la tessera non conferisce status diplomatico, immunità né privilegi giuridici di alcun genere.",
      "In caso di smarrimento la sostituzione avviene tramite concierge, con annullamento del seriale precedente."
    ]
  },
  {
    id: "conto",
    theme: "platinum",
    org: "Private Bank",
    title: "CONTO PRIVATO",
    line: "Carta di credito",
    serial: "•••• 4242",
    tag: "Carta",
    holder: "Luca Cabrelle",
    meta: "Visa Infinite",
    qr: "assets/qr-btc.png",
    code: "PRIVATEHOUSE:CONTO:4242",
    pan: "4026000000004242",
    exp: "12/29",
    cvv: "318",
    network: "Visa Infinite",
    bank: "Private Bank S.p.A.",
    iban: "IT60 X054 2811 1010 0000 0123 456",
    bic: "AURMIT2X",
    branch: "Milano · Via Montenapoleone 8",
    clientNo: "AH-0001-4242",
    statement: "5 di ogni mese",
    limit: 500000,
    wallet: {
      balance: 1284500,
      tx: [
        { id: "t0", type: "in", title: "Saldo iniziale", date: new Date().toISOString(), amount: 1284500, cat: "Altro" }
      ]
    },
    rows: [
      ["Banca", "Private Bank S.p.A."],
      ["Circuito", "Visa Infinite"],
      ["IBAN", "IT60 X054 2811 1010 0000 0123 456", "mono"],
      ["BIC", "AURMIT2X", "mono"],
      ["Filiale", "Milano · Via Montenapoleone 8"],
      ["Limite mensile", "5.000,00 €"],
      ["Estratto conto", "5 di ogni mese"],
      ["Numero cliente", "AH-0001-4242", "mono"]
    ],
    notes: [
      "Carta di credito ufficiale collegata al conto corrente: i dati restano solo su questo dispositivo.",
      "Il cambio è indicativo e viene letto al momento della conversione; non è una quotazione di banca.",
      "Per assistenza o blocco carta: concierge Private House."
    ]
  },
  {
    id: "access",
    theme: "platinum",
    org: "Private House",
    title: "ACCESSO GLOBALE",
    line: "All access",
    serial: "N. 0001 / 0025",
    tag: "Accesso",
    holder: "Luca Cabrelle",
    meta: "Mondiale",
    qr: "assets/qr-access.png",
    code: "PRIVATEHOUSE:ACCESS:0001",
    rows: [
      ["Ambito", "Tutti gli eventi, nel mondo"],
      ["Edizioni", "Limitate e non"],
      ["Ingressi", "Illimitati"],
      ["Validità", "Permanente"],
      ["Seriale", "N. 0001 / 0025"],
      ["Codice", "PRIVATEHOUSE:ACCESS:0001", "mono"]
    ],
    notes: [
      "La tessera copre l'ingresso a tutti gli eventi organizzati o patrocinati da Private House.",
      "Per gli eventi in sede estera è richiesta la registrazione con almeno 72 ore di anticipo.",
      "L'accesso è personale: l'eventuale accompagnatore è soggetto a disponibilità.",
      "La direzione può sospendere l'ingresso in caso di uso improprio della tessera."
    ]
  },
  {
    id: "card",
    theme: "ivory",
    org: "TradingView",
    title: "LUCA CABRELLE",
    line: "Azionista di maggioranza",
    serial: "N. 0001",
    tag: "Contatto",
    holder: "Luca Cabrelle",
    meta: "+39 347 483 6374",
    qr: "assets/qr-vcard.png",
    code: "vCard",
    rows: [
      ["Nome", "Luca Cabrelle"],
      ["Società", "TradingView"],
      ["Ruolo", "Azionista di maggioranza"],
      ["Telefono", "+39 347 483 6374"],
      ["Nato il", "07/11/2009"],
      ["Codice", "vCard · scheda contatto", "mono"]
    ],
    notes: [
      "Inquadrando il codice si apre la scheda contatto con nome, società, ruolo e telefono.",
      "I dati sono forniti dall'intestatario e usati solo per il contatto professionale.",
      "Per correzioni o revoca della scheda rivolgersi all'intestatario."
    ]
  }
];

const list = document.getElementById("list");
const empty = document.getElementById("empty");
const sectionMenu = document.getElementById("sectionMenu");
const sectionBtn = document.getElementById("sectionBtn");
const sectionPop = document.getElementById("sectionPop");
const sectionLabel = document.getElementById("sectionLabel");
const cardsScroll = document.getElementById("cardsScroll");
let cardFilter = "all";
const sheet = document.getElementById("sheet");
const sheetBody = document.getElementById("sheetBody");
const sheetTag = document.getElementById("sheetTag");
const back = document.getElementById("back");
const search = document.getElementById("q");
const composer = document.getElementById("composer");
const addBtn = document.getElementById("add");
const composerBack = document.getElementById("composerBack");
const composerTitle = document.getElementById("composerTitle");
const composerTag = document.getElementById("composerTag");
const submitBtn = document.getElementById("composerSubmit");
const form = document.getElementById("form");
const modes = document.getElementById("modes");

const moveSheet = document.getElementById("move");
const moveTitle = document.getElementById("moveTitle");
const moveSub = document.getElementById("moveSub");
const moveTag = document.getElementById("moveTag");
const moveBack = document.getElementById("moveBack");
const moveForm = document.getElementById("moveForm");
const mAmount = document.getElementById("m_amount");
const mNote = document.getElementById("m_note");
const mTo = document.getElementById("m_to");
const mToField = document.getElementById("m_toField");
const mCat = document.getElementById("m_cat");
const mExt = document.getElementById("m_ext");
const mName = document.getElementById("m_name");
const mIban = document.getElementById("m_iban");
const mCard = document.getElementById("m_card");
const mCardField = document.getElementById("m_cardField");
const mSubmit = document.getElementById("m_submit");
const mHint = document.getElementById("m_hint");
const mErr = document.getElementById("m_err");
const paySheet = document.getElementById("pay");
let payCard = null;
let payPendingAmount = null;

function requestBiometric() {
  return new Promise(resolve => {
    if (!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.biometric)) {
      resolve(true);
      return;
    }
    window.__biometricResolve = resolve;
    window.__biometricCallback = function (ok) {
      const r = window.__biometricResolve;
      window.__biometricResolve = null;
      if (r) r(!!ok);
    };
    try { window.webkit.messageHandlers.biometric.postMessage({}); } catch (e) { resolve(true); return; }
    setTimeout(function () {
      if (window.__biometricResolve) { window.__biometricResolve(true); window.__biometricResolve = null; }
    }, 30000);
  });
}

function openPayGuarded(id) {
  requestBiometric().then(function (ok) {
    if (!ok) { toast("Autenticazione annullata."); return; }
    openPay(id);
  });
}
let payDrag = null;
let txFilter = "";

let custom = loadCustom();
let passOrder = [];
let openId = null;
let closingHero = 0;
let heroFlyToken = 0;
let mode = "pass";
let editId = null;
let editIsBase = false;
let pendingImage = null;
let cardArtBusy = 0;
let composerSession = 0;

const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function cardArtDownloadUrl(id) {
  return "https://cardart.cc/c/" + encodeURIComponent(String(id || "").trim()) + "/download";
}

const CARDART_CATALOG = [
  { id: "g5lm22n1ym", title: "百夫长黑卡" },
  { id: "3AUQeNPlEz", title: "American Express Platinum" },
  { id: "4jxOppmhHZ", title: "Buckme" },
  { id: "utQMrkNChM", title: "American Express" },
  { id: "tjtp0178Fm", title: "美国运通 百夫长" },
  { id: "Ckzksw0UQb", title: "American Express Gold" },
  { id: "4tJ3lMXLzK", title: "Apple · Ripped Paper" },
  { id: "Nmf4hF3org", title: "Revolut · louisv" },
  { id: "QnOQt8KumL", title: "JP Morgan Reserve" },
  { id: "aaj4bD3eJD", title: "American Black" },
  { id: "jgJtsuqB0t", title: "Amex Gold · Metal" },
  { id: "BpK2IddcN7", title: "Cash App · Spectrum" },
  { id: "psJG4HTXMX", title: "运通白金卡" },
  { id: "U1jT3d5tx2", title: "Barclays · Beyond" },
  { id: "SWTnIApvLi", title: "UNO Reverse Red" },
  { id: "6JhybXdOzK", title: "I gotta do it" },
  { id: "uzJawpHnQV", title: "Amex Centurion" },
  { id: "r6381QWUmy", title: "Apple liquid glass" },
  { id: "pLP5ts1Iu5", title: "Amex Platinum · Custom" },
  { id: "K9ojaFYY1V", title: "ICOCA · Alya" },
  { id: "dWwAg5GgsG", title: "PASMO · SAO" },
  { id: "sMGIzA26vB", title: "Snoppy" }
];

function rasterImageData(value) {
  const src = typeof value === "string" ? value.trim() : "";
  if (/^data:image\/(?:jpeg|png|gif|webp);base64,[A-Za-z0-9+/]+={0,2}$/i.test(src)) return src;
  if (/^https:\/\/cardart\.cc\/c\/[A-Za-z0-9]+\/download$/i.test(src)) return src;
  if (/^\/api\/cardart-image\?id=[A-Za-z0-9]+$/i.test(src)) return src;
  return "";
}

function qrImageSource(value) {
  const src = rasterImageData(value);
  if (src) return src;
  return typeof value === "string" && /^assets\/[\w.-]+\.png$/i.test(value) ? value : "";
}

function loadCustom() {
  try {
    const raw = localStorage.getItem(STORE);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter(x => x && x.id) : [];
  } catch (e) {
    return [];
  }
}

function writeCustom(withImages) {
  if (withImages) {
    localStorage.setItem(STORE, JSON.stringify(custom));
    saveWallets();
    return;
  }
  /* ultima risorsa: salva le carte senza foto e senza ricevute */
  const data = custom.map(p => {
    const q = { ...p };
    delete q.image;
    if (q.wallet && Array.isArray(q.wallet.tx)) {
      q.wallet = { ...q.wallet, tx: q.wallet.tx.map(t => { const x = { ...t }; delete x.receipt; return x; }) };
    }
    return q;
  });
  localStorage.setItem(STORE, JSON.stringify(data));
}

let customRetryScheduled = false;
function saveCustom() {
  try { writeCustom(true); customRetryScheduled = false; scheduleImagePersist(); return; }
  catch (e) {
    showError("Memoria dell'app piena: comprimo le foto e riprovo…");
    if (customRetryScheduled) return;
    customRetryScheduled = true;
    setTimeout(async () => {
      try { localStorage.removeItem("private.imgcompact.v2"); } catch (err) {}
      await compactStoredImages(true);
      try {
        writeCustom(true);
        customRetryScheduled = false;
        scheduleImagePersist();
        const er = document.getElementById("formErr");
        if (er) er.hidden = true;
      } catch (err) {
        try {
          writeCustom(false);
          customRetryScheduled = false;
          scheduleImagePersist();
          showError("Carta salvata senza foto: memoria piena. Usa una foto più piccola.");
        } catch (err2) {
          customRetryScheduled = false;
          showError("Memoria dell'app piena: la carta non è stata salvata.");
        }
      }
    }, 120);
  }
}

const ORDER_KEY = "private.order.v1";

function loadOrder() {
  try {
    const arr = JSON.parse(localStorage.getItem(ORDER_KEY) || "[]");
    return Array.isArray(arr) ? arr.filter(x => typeof x === "string") : [];
  } catch (e) { return []; }
}

function saveOrder() {
  try { localStorage.setItem(ORDER_KEY, JSON.stringify(passOrder)); } catch (e) {}
}
passOrder = loadOrder();

/* ---------- importo e categoria del pagamento, scelti nella carta ---------- */
const PAY_KEY = "private.pay.v1";
let payDrafts = {};
try { payDrafts = JSON.parse(localStorage.getItem(PAY_KEY) || "{}") || {}; } catch (e) { payDrafts = {}; }
const payDraftOf = id => (payDrafts[id] && typeof payDrafts[id] === "object") ? payDrafts[id] : {};
function savePayDrafts() {
  try { localStorage.setItem(PAY_KEY, JSON.stringify(payDrafts)); } catch (e) {}
}

/* ---------- intestatario, codice, avvisi ---------- */
const PROFILE_KEY = "private.profile.v1";
let profile = {};
try { profile = JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}") || {}; } catch (e) { profile = {}; }

function holderName() {
  return String(profile.name || "").trim() || "Luca Cabrelle";
}

function saveProfile() {
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch (e) {}
}

function applyProfile() {}

const NOTIFY_KEY = "private.notify.v1";
let notifyCfg = {};
try { notifyCfg = JSON.parse(localStorage.getItem(NOTIFY_KEY) || "{}") || {}; } catch (e) { notifyCfg = {}; }

function saveNotify() {
  try { localStorage.setItem(NOTIFY_KEY, JSON.stringify(notifyCfg)); } catch (e) {}
}

function nativeNotifyAvailable() {
  try { return !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.notify); } catch (e) { return false; }
}
function nativeNotifyPermission() {
  if (!nativeNotifyAvailable()) return null;
  return (typeof window.__nativeNotifyPermission === "string") ? window.__nativeNotifyPermission : "default";
}
function notifyPermission() {
  if (nativeNotifyAvailable()) {
    const p = nativeNotifyPermission();
    return p || "default";
  }
  if ("Notification" in window) return Notification.permission;
  return "denied";
}
function notify(title, body) {
  try {
    if (nativeNotifyAvailable()) {
      window.webkit.messageHandlers.notify.postMessage({ title: title, body: body });
    }
  } catch (e) {}
  if ("Notification" in window && Notification.permission === "granted") {
    try { new Notification(title, { body }); } catch (e) {}
  }
}
function notifyLowBalance(p) {
  if (!notifyCfg.on || !notifyCfg.threshold) return;
  const w = ensureWallet(p);
  if (w.balance >= notifyCfg.threshold) return;
  notify("Saldo basso", `${p.title || "Carta"}: ${euro(w.balance)}`);
}

let baseWallets = {};
try { baseWallets = JSON.parse(localStorage.getItem("private.wallets.v1") || "{}") || {}; } catch (e) { baseWallets = {}; }

function saveWallets() {
  const out = {};
  BASE.forEach(p => { if (p.wallet) out[p.id] = p.wallet; });
  try { localStorage.setItem("private.wallets.v1", JSON.stringify(out)); } catch (e) {}
  scheduleImagePersist();
}

/* il conto bancario conserva saldo e movimenti anche dopo la chiusura */
BASE.forEach(p => { if (p.wallet && baseWallets[p.id]) p.wallet = baseWallets[p.id]; });
BASE.forEach(p => { if (baseOverrides[p.id] && typeof baseOverrides[p.id] === "object") Object.assign(p, baseOverrides[p.id]); });
saveWallets();

/* ---------- impostazioni per carta, rubrica, ricorrenze ---------- */
const CFG_KEY = "private.cardcfg.v1";
let cardCfg = {};
try { cardCfg = JSON.parse(localStorage.getItem(CFG_KEY) || "{}") || {}; } catch (e) { cardCfg = {}; }

function cfgOf(id) {
  const k = typeof id === "object" ? id.id : id;
  if (!cardCfg[k] || typeof cardCfg[k] !== "object") cardCfg[k] = {};
  return cardCfg[k];
}

function saveCfg() {
  try { localStorage.setItem(CFG_KEY, JSON.stringify(cardCfg)); }
  catch (e) { showError("Memoria dell'app piena."); }
}

const isFrozen = p => !!cfgOf(p).frozen;

const BOOK_KEY = "private.contacts.v1";
let contacts = [];
try { contacts = JSON.parse(localStorage.getItem(BOOK_KEY) || "[]") || []; } catch (e) { contacts = []; }
function saveContacts() { try { localStorage.setItem(BOOK_KEY, JSON.stringify(contacts)); } catch (e) {} }

/* niente banner in basso: i messaggi restano dentro i moduli */
function toast() {}


const isoDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function recAdvance(r) {
  const d = new Date(r.next + "T09:00:00");
  if (r.freq === "weekly") d.setDate(d.getDate() + 7);
  else if (r.freq === "yearly") d.setFullYear(d.getFullYear() + 1);
  else {
    const day = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + 1);
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, last));
  }
  return isoDate(d);
}

function recFirst(day, freq) {
  const now = new Date();
  if (freq === "weekly") { const d = new Date(now); d.setDate(d.getDate() + 7); return isoDate(d); }
  if (freq === "yearly") { const d = new Date(now); d.setFullYear(d.getFullYear() + 1); return isoDate(d); }
  let y = now.getFullYear(), m = now.getMonth();
  let last = new Date(y, m + 1, 0).getDate();
  let d = new Date(y, m, Math.min(Math.max(1, day), last));
  if (isoDate(d) <= isoDate(now)) {
    m++;
    last = new Date(y, m + 1, 0).getDate();
    d = new Date(y, m, Math.min(Math.max(1, day), last));
  }
  return isoDate(d);
}

function runRecurring(silent) {
  const today = isoDate(new Date());
  let changed = false, added = 0;
  allPasses().forEach(p => {
    const c = cardCfg[p.id];
    if (!c || !Array.isArray(c.rec) || !c.rec.length) return;
    const w = ensureWallet(p);
    c.rec.forEach(r => {
      let guard = 0;
      while (r.next && r.next <= today && guard++ < 60) {
        w.tx.unshift({
          id: uid(),
          type: r.type === "in" ? "in" : "out",
          title: r.title || (r.type === "in" ? "Entrata ricorrente" : "Spesa ricorrente"),
          date: new Date(r.next + "T09:00:00").toISOString(),
          amount: r.amount, cat: r.cat, note: r.title, rec: true
        });
        r.next = recAdvance(r);
        changed = true;
        added++;
      }
    });
  });
  if (changed) {
    saveCustom();
    saveCfg();
    if (added) {
      if (!silent) toast(added + (added === 1 ? " movimento ricorrente aggiunto" : " movimenti ricorrenti aggiunti"));
      notify("Movimenti ricorrenti", added + " aggiunti al portafoglio.");
    }
  }
  return added;
}

function monthKey(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }

function spentByCat(p) {
  const mk = monthKey(new Date());
  const out = {};
  ensureWallet(p).tx.forEach(t => {
    if (t.type !== "out") return;
    const d = new Date(t.date);
    if (Number.isNaN(d.getTime()) || monthKey(d) !== mk) return;
    const c = t.cat || "Altro";
    out[c] = (out[c] || 0) + t.amount;
  });
  return out;
}

function expDays(p) {
  const m = String(p.exp || "").match(/^(\d{1,2})\/(\d{2,4})$/);
  if (!m) return null;
  const mm = Number(m[1]);
  const yy = Number(m[2].length === 2 ? "20" + m[2] : m[2]);
  if (!mm || !yy) return null;
  return Math.ceil((new Date(yy, mm, 1) - new Date()) / 86400000);
}

function checkExpiry() {
  if (!notifyCfg.on) return;
  const key = isoDate(new Date());
  try { if (localStorage.getItem("private.expday.v1") === key) return; } catch (e) {}
  const soon = allPasses().filter(p => { const d = expDays(p); return d != null && d >= 0 && d <= 60; });
  if (soon.length) {
    notify("Carta in scadenza", soon.map(p => p.title || "Carta").join(", "));
    try { localStorage.setItem("private.expday.v1", key); } catch (e) {}
  }
}

/* ---------- cambi: fiat e cripto ---------- */
const FX_KEY = "private.fxrates.v1";
const PICK_KEY = "private.fx.v1";
const FX_FIAT = "AED AFN ALL AMD ANG AOA ARS AUD AWG AZN BAM BBD BDT BGN BHD BIF BMD BND BOB BRL BSD BTN BWP BYN BZD CAD CDF CHF CLP CNY COP CRC CUP CVE CZK DJF DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL GHS GIP GMD GNF GTQ GYD HKD HNL HTG HUF IDR ILS INR IQD IRR ISK JMD JOD JPY KES KGS KHR KMF KPW KRW KWD KYD KZT LAK LBP LKR LRD LSL LYD MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN MYR MZN NAD NGN NIO NOK NPR NZD OMR PAB PEN PGK PHP PKR PLN PYG QAR RON RSD RUB RWF SAR SBD SCR SDG SEK SGD SHP SLE SOS SRD SSP STN SVC SYP SZL THB TJS TMT TND TOP TRY TTD TWD TZS UAH UGX USD UYU UZS VES VND VUV WST XAF XCD XOF XPF YER ZAR ZMW".split(" ");
const FX_FALLBACK = {
  EUR: 1, USD: 1.09, GBP: 0.84, CHF: 0.93, JPY: 175, CNY: 7.7, AUD: 1.65, CAD: 1.48,
  SEK: 11.2, NOK: 11.4, DKK: 7.46, PLN: 4.25, CZK: 25.2, HUF: 395, TRY: 45, AED: 4,
  INR: 96, BRL: 6.2, MXN: 21, ZAR: 19.6, KRW: 1520, SGD: 1.45, HKD: 8.5,
  BTC: 0.0000228, ETH: 0.000766, SOL: 0.0182, USDT: 1.086, USDC: 1.086, XRP: 2.3,
  DOGE: 8.5, ADA: 2.4, BNB: 0.0016, LTC: 0.015
};
let fxRates = { ...FX_FALLBACK };
let fxTs = 0;
try {
  const c = JSON.parse(localStorage.getItem(FX_KEY) || "{}") || {};
  if (c.rates && typeof c.rates === "object") { fxRates = { ...FX_FALLBACK, ...c.rates }; fxTs = Number(c.ts) || 0; }
} catch (e) {}
let fxCode = "EUR";
try { fxCode = localStorage.getItem(PICK_KEY) || "EUR"; } catch (e) {}

const isFiat = c => FX_FIAT.indexOf(c) >= 0;
const rateOf = c => { const v = Number(fxRates[c]); return Number.isFinite(v) && v > 0 ? v : null; };
const convert = (cents, code) => { const r = rateOf(code); return r == null ? null : (Number(cents) || 0) / 100 * r; };

function fmtFx(cents, code) {
  const v = convert(cents, code);
  if (v == null) return euro(cents);
  if (isFiat(code)) {
    const z = code === "JPY" || code === "KRW" ? 0 : 2;
    try {
      return new Intl.NumberFormat("it-IT", { style: "currency", currency: code, minimumFractionDigits: z, maximumFractionDigits: z }).format(v);
    } catch (e) { return v.toFixed(z) + " " + code; }
  }
  return new Intl.NumberFormat("it-IT", { maximumFractionDigits: 8 }).format(v) + " " + code;
}

function fxRateText(code) {
  if (code === "EUR") return "Importi in euro. Scegli un'altra valuta per vedere il cambio del momento.";
  const r = rateOf(code);
  if (r == null) return "Cambio non disponibile";
  const val = isFiat(code)
    ? new Intl.NumberFormat("it-IT", { maximumFractionDigits: 4 }).format(r)
    : new Intl.NumberFormat("it-IT", { maximumFractionDigits: 8 }).format(r);
  const when = fxTs ? new Date(fxTs).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }) : "valore indicativo";
  return `1 € = ${val} ${code} · ${fxTs ? "aggiornato " + when : when}`;
}

function fxOptions() {
  const fiat = FX_FIAT.filter(c => rateOf(c) != null).sort();
  const crypto = Object.keys(fxRates)
    .filter(c => !isFiat(c) && c.length <= 6 && /^[A-Z0-9]+$/.test(c) && rateOf(c) != null)
    .sort();
  const f = fiat.map(c => `<option value="${c}"${c === fxCode ? " selected" : ""}>${c}</option>`).join("");
  const k = crypto.map(c => `<option value="${c}"${c === fxCode ? " selected" : ""}>${c}</option>`).join("");
  return `<optgroup label="Valute">${f}</optgroup><optgroup label="Cripto">${k}</optgroup>`;
}

async function loadRates(force) {
  if (!force && fxTs && Date.now() - fxTs < 10 * 60 * 1000) return;
  try {
    const res = await fetch("https://api.coinbase.com/v2/exchange-rates?currency=EUR", { cache: "no-store" });
    if (!res.ok) throw new Error("http " + res.status);
    const j = await res.json();
    const r = j && j.data && j.data.rates;
    if (!r || r.EUR == null) throw new Error("bad rates");
    fxRates = { ...FX_FALLBACK, ...r };
    fxTs = Date.now();
    try { localStorage.setItem(FX_KEY, JSON.stringify({ ts: fxTs, rates: fxRates })); } catch (e) {}
    paintFx();
  } catch (e) {}
}

function paintFx() {
  if (!openId) return;
  const p = allPasses().find(x => x.id === openId);
  if (!p || !isWallet(p)) return;
  const w = ensureWallet(p);
  const amt = sheetBody.querySelector(".wamount");
  const line = sheetBody.querySelector(".wrate");
  if (amt) { amt.textContent = fmtFx(w.balance, fxCode); fitAmount(amt); }
  if (line) line.textContent = fxRateText(fxCode);
}

/* ---------- condivisione e stampa della carta ---------- */
function cardCanvas(p) {
  const W = 1200, H = 757;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  const themes = {
    gold: ["#2A2113", "#08080A"], crimson: ["#8C2233", "#2E0910"],
    platinum: ["#33363C", "#08090B"], ivory: ["#F6F2E8", "#DCD2BD"]
  };
  const col = themes[p.theme] || themes.gold;
  const grd = g.createLinearGradient(0, 0, W, H);
  grd.addColorStop(0, col[0]); grd.addColorStop(1, col[1]);
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(201,169,107,.55)"; g.lineWidth = 2;
  g.strokeRect(28, 28, W - 56, H - 56);
  const light = p.theme !== "ivory";
  g.fillStyle = light ? "#F5F0E6" : "#241F17";
  g.font = "600 26px -apple-system,Helvetica,Arial,sans-serif";
  g.fillText((p.org || "Private House").toUpperCase(), 70, 120);
  g.font = "400 104px Didot,Georgia,serif";
  g.fillText(p.title || "Carta", 70, 330);
  g.font = "400 34px -apple-system,Helvetica,Arial,sans-serif";
  g.fillStyle = light ? "rgba(201,169,107,.95)" : "rgba(138,107,51,.95)";
  g.fillText((p.line || "").toUpperCase(), 72, 390);
  g.fillStyle = light ? "#F5F0E6" : "#241F17";
  g.font = "600 54px -apple-system,Helvetica,Arial,sans-serif";
  g.fillText("•••• " + last4Of(p), 70, H - 130);
  g.font = "400 26px -apple-system,Helvetica,Arial,sans-serif";
  g.fillText((p.holder || holderName()).toUpperCase(), 70, H - 80);
  g.textAlign = "right";
  g.fillStyle = light ? "rgba(245,240,230,.72)" : "rgba(36,31,23,.7)";
  g.fillText(p.meta || p.network || "", W - 70, H - 80);
  g.textAlign = "left";
  return c;
}

function cardFileName(p) {
  return (p.title || "carta").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".png";
}

async function shareCard(p) {
  const c = cardCanvas(p);
  const name = cardFileName(p);
  const dataUrl = c.toDataURL("image/png");
  try {
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], name, { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: p.title || "Carta" });
      return;
    }
  } catch (e) {}
  const a = document.createElement("a");
  a.href = dataUrl; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
}

function printCard(p) {
  const dataUrl = cardCanvas(p).toDataURL("image/png");
  const w = window.open("", "_blank");
  if (!w) {
    const a = document.createElement("a");
    a.href = dataUrl; a.download = cardFileName(p);
    document.body.appendChild(a); a.click(); a.remove();
    return;
  }
  w.document.write(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(p.title || "Carta")}</title><body style="margin:0;background:#fff;display:flex;align-items:center;justify-content:center;min-height:100vh"><img src="${dataUrl}" style="width:100%;max-width:900px" onload="window.print()">`);
  w.document.close();
}

/* l'ordine scelto dall'utente vince; le tessere nuove restano in cima */
const allPasses = () => {
  const all = custom.concat(BASE.filter(p => !deletedBase.has(p.id)));
  if (!passOrder.length) return all;
  const pos = new Map(passOrder.map((id, i) => [id, i]));
  return all
    .map((p, i) => ({ p, i, o: pos.has(p.id) ? pos.get(p.id) : -1 }))
    .sort((a, b) => (a.o - b.o) || (a.i - b.i))
    .map(x => x.p);
};

function val(id) {
  const el = document.getElementById(id);
  return el ? el.value : "";
}

function showError(msg) {
  let box = document.getElementById("formErr");
  if (!box) {
    box = document.createElement("p");
    box.id = "formErr";
    box.className = "notice";
    const submit = form.querySelector(".primary");
    submit.parentNode.insertBefore(box, submit);
  }
  box.textContent = msg;
  box.hidden = false;
}

function clearError() {
  const box = document.getElementById("formErr");
  if (box) box.hidden = true;
}

function makeQR(text) {
  try {
    if (typeof qrcode !== "function") return null;
    const qr = qrcode(0, "M");
    qr.addData(text);
    qr.make();
    return qr.createDataURL(8, 0);
  } catch (e) {
    return null;
  }
}

/* ---------- verifica QR ---------- */
function verifyUrl(p) {
  const u = new URL("verify.html", location.href);
  const isContact = p.tag === "Contatto";
  u.searchParams.set("t", isContact ? "contact" : "pass");
  u.searchParams.set("n", p.title || p.org || "PRIVATE HOUSE");
  if (isContact) {
    const rows = Object.fromEntries((p.rows || []).map(r => [r[0], r[1]]));
    if (rows["Società"]) u.searchParams.set("co", rows["Società"]);
    if (rows["Ruolo"]) u.searchParams.set("r", rows["Ruolo"]);
    if (rows["Telefono"]) u.searchParams.set("ph", rows["Telefono"]);
  } else {
    if (p.org) u.searchParams.set("o", p.org);
    if (p.holder) u.searchParams.set("h", p.holder);
    if (p.serial) u.searchParams.set("s", p.serial);
    if (p.code && !/^https?:/i.test(p.code)) u.searchParams.set("c", p.code);
  }
  return u.href;
}

function qrFor(p) {
  const customUrl = p.custom && /^https?:\/\//i.test(p.code || "") ? p.code : "";
  return makeQR(customUrl || verifyUrl(p)) || qrImageSource(p.qr);
}

function readImage(file, max) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve(null);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, (max || 1000) / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("immagine non leggibile")); };
    img.src = url;
  });
}

/* ritaglia al centro nel formato carta (1,586) e riduce */
function readCardImage(file, max) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve(null);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const ratio = 1.586;
      let sw = img.width, sh = img.height, sx = 0, sy = 0;
      if (sw / sh > ratio) { const w = Math.round(sh * ratio); sx = Math.round((sw - w) / 2); sw = w; }
      else { const h = Math.round(sw / ratio); sy = Math.round((sh - h) / 2); sh = h; }
      const scale = Math.min(1, (max || 1400) / sw);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(sw * scale));
      canvas.height = Math.max(1, Math.round(sh * scale));
      canvas.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("immagine non leggibile")); };
    img.src = url;
  });
}

/* immagini delle carte base: restano su questo dispositivo */
const IMG_KEY = "private.cardimg.v1";
let cardImages = {};
try { cardImages = JSON.parse(localStorage.getItem(IMG_KEY) || "{}") || {}; } catch (e) { cardImages = {}; }
/* una sola copia dell'immagine per le carte base: libera spazio */
let baseImagesMoved = false;
BASE.forEach(p => {
  const ov = baseOverrides[p.id];
  if (!ov || typeof ov !== "object" || !("image" in ov)) return;
  if (ov.image && !cardImages[p.id]) cardImages[p.id] = ov.image;
  delete ov.image;
  baseImagesMoved = true;
});
if (baseImagesMoved) {
  try { localStorage.setItem(IMG_KEY, JSON.stringify(cardImages)); } catch (e) {}
  saveBaseOverrides();
}
BASE.forEach(p => { if (cardImages[p.id]) p.image = cardImages[p.id]; });

let imagesRetryScheduled = false;
function saveCardImages() {
  try { localStorage.setItem(IMG_KEY, JSON.stringify(cardImages)); imagesRetryScheduled = false; scheduleImagePersist(); return; }
  catch (e) {
    showError("Memoria dell'app piena: comprimo le foto e riprovo…");
    if (imagesRetryScheduled) return;
    imagesRetryScheduled = true;
    setTimeout(async () => {
      try { localStorage.removeItem("private.imgcompact.v2"); } catch (err) {}
      await compactStoredImages(true);
      try {
        localStorage.setItem(IMG_KEY, JSON.stringify(cardImages));
        imagesRetryScheduled = false;
        scheduleImagePersist();
        const er = document.getElementById("formErr");
        if (er) er.hidden = true;
      } catch (err) {
        imagesRetryScheduled = false;
        showError("Memoria dell'app piena: usa una foto più piccola.");
      }
    }, 120);
  }
}

/* riduce le immagini gia' salvate: stessa resa, meno spazio */
function compactImageData(src, max, quality) {
  return new Promise(resolve => {
    if (typeof src !== "string" || !/^data:image\//i.test(src)) return resolve(src);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        if (scale >= 1) return resolve(src);
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", quality));
      } catch (e) { resolve(src); }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

let compactingImages = false;
let compactPromise = null;

async function runCompaction(force) {
  if (!force && localStorage.getItem("private.imgcompact.v2")) return;
  compactingImages = true;
  let changed = false;
  const jobs = [];
  const add = (obj, key, max, q) => {
    const before = obj && obj[key];
    if (typeof before !== "string" || !/^data:image\//i.test(before)) return;
    jobs.push(compactImageData(before, max, q).then(v => {
      if (v && v !== before) { obj[key] = v; changed = true; }
    }));
  };
  Object.keys(cardImages).forEach(id => add(cardImages, id, 900, 0.68));
  custom.forEach(p => {
    if (!p) return;
    add(p, "image", 900, 0.68);
    if (p.wallet && Array.isArray(p.wallet.tx)) p.wallet.tx.forEach(t => add(t, "receipt", 800, 0.65));
  });
  BASE.forEach(p => {
    if (p.wallet && Array.isArray(p.wallet.tx)) p.wallet.tx.forEach(t => add(t, "receipt", 800, 0.65));
  });
  if (jobs.length) await Promise.all(jobs);
  if (changed) {
    try { localStorage.setItem(IMG_KEY, JSON.stringify(cardImages)); } catch (e) {}
    try { localStorage.setItem(STORE, JSON.stringify(custom)); } catch (e) {}
    try {
      const out = {};
      BASE.forEach(p => { if (p.wallet) out[p.id] = p.wallet; });
      localStorage.setItem("private.wallets.v1", JSON.stringify(out));
    } catch (e) {}
  }
  try { localStorage.setItem("private.imgcompact.v2", "1"); } catch (e) {}
  scheduleImagePersist();
  compactingImages = false;
}

function compactStoredImages(force) {
  if (!compactPromise) compactPromise = runCompaction(!!force).finally(() => { compactPromise = null; });
  return compactPromise;
}
setTimeout(() => compactStoredImages(false), 900);

/* ---------- immagini su IndexedDB: fuori dal limite di localStorage ---------- */
var IMG_DB_NAME = "private.wallet.images";
var IMG_STORE = "images";
var imgDB = null;
var imgDBReady = false;
var imgPersistTimer = 0;

function openImageDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("no idb"));
    const req = indexedDB.open(IMG_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IMG_STORE)) db.createObjectStore(IMG_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("idb"));
  });
}

function idbPutMany(entries) {
  return new Promise((resolve, reject) => {
    if (!imgDB || !entries.length) return resolve();
    try {
      const tx = imgDB.transaction(IMG_STORE, "readwrite");
      const store = tx.objectStore(IMG_STORE);
      entries.forEach(item => store.put(item[1], item[0]));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error("idb"));
      tx.onabort = () => reject(tx.error || new Error("idb"));
    } catch (e) { reject(e); }
  });
}

function idbGetAll() {
  return new Promise((resolve, reject) => {
    if (!imgDB) return resolve({});
    try {
      const tx = imgDB.transaction(IMG_STORE, "readonly");
      const store = tx.objectStore(IMG_STORE);
      const keysReq = store.getAllKeys();
      const valsReq = store.getAll();
      tx.oncomplete = () => {
        const out = {};
        const keys = keysReq.result || [];
        const vals = valsReq.result || [];
        keys.forEach((k, i) => { out[String(k)] = vals[i]; });
        resolve(out);
      };
      tx.onerror = () => reject(tx.error || new Error("idb"));
    } catch (e) { reject(e); }
  });
}

function idbClear() {
  return new Promise((resolve, reject) => {
    if (!imgDB) return resolve();
    try {
      const tx = imgDB.transaction(IMG_STORE, "readwrite");
      tx.objectStore(IMG_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error("idb"));
    } catch (e) { reject(e); }
  });
}

function applyImageEntries(map) {
  let changed = false;
  Object.keys(map || {}).forEach(key => {
    const val = map[key];
    if (typeof val !== "string" || !val) return;
    const parts = String(key).split(":");
    if (parts[0] === "b") {
      cardImages[parts[1]] = val;
      const p = BASE.find(x => x.id === parts[1]);
      if (p) p.image = val;
      changed = true;
    } else if (parts[0] === "c") {
      const p = custom.find(x => x.id === parts[1]);
      if (p) { p.image = val; changed = true; }
    } else if (parts[0] === "r") {
      const owner = allPasses().find(x => x.id === parts[1]);
      if (owner && owner.wallet && Array.isArray(owner.wallet.tx)) {
        const t = owner.wallet.tx.find(x => x.id === parts[2]);
        if (t) { t.receipt = val; changed = true; }
      }
    }
  });
  return changed;
}

function stripImageStorage() {
  try { localStorage.removeItem(IMG_KEY); } catch (e) {}
  try {
    const data = custom.map(p => {
      const q = { ...p };
      delete q.image;
      if (q.wallet && Array.isArray(q.wallet.tx)) {
        q.wallet = { ...q.wallet, tx: q.wallet.tx.map(t => { const x = { ...t }; delete x.receipt; return x; }) };
      }
      return q;
    });
    localStorage.setItem(STORE, JSON.stringify(data));
  } catch (e) {}
  try {
    const out = {};
    BASE.forEach(p => {
      if (!p.wallet) return;
      out[p.id] = { ...p.wallet, tx: (p.wallet.tx || []).map(t => { const x = { ...t }; delete x.receipt; return x; }) };
    });
    localStorage.setItem("private.wallets.v1", JSON.stringify(out));
  } catch (e) {}
}

async function persistImages() {
  if (!imgDBReady) return false;
  clearTimeout(imgPersistTimer);
  imgPersistTimer = 0;
  const entries = collectImages();
  try { await idbPutMany(entries); } catch (e) { return false; }
  stripImageStorage();
  return true;
}

function scheduleImagePersist() {
  clearTimeout(imgPersistTimer);
  imgPersistTimer = setTimeout(() => { persistImages(); }, 250);
}

async function initImageStore() {
  try { imgDB = await openImageDB(); imgDBReady = true; } catch (e) { return; }
  let map = {};
  try { map = await idbGetAll(); } catch (e) { return; }
  /* le immagini appena salvate in localStorage sono piu' recenti */
  collectImages().forEach(item => { map[item[0]] = item[1]; });
  const applied = applyImageEntries(map);
  const entries = Object.keys(map).map(k => [k, map[k]]);
  try { await idbPutMany(entries); } catch (e) { return; }
  stripImageStorage();
  if (applied) render(search.value);
}
setTimeout(initImageStore, 60);

/* ---------- wallet: carte con saldo ---------- */
const isWallet = p => !!p && p.tag === "Carta";
const isKey = p => !!p && p.key === true;
const kindOf = p => isKey(p) ? "key" : (isWallet(p) ? (p.prepaid ? "prepaid" : "card") : "pass");
const FILTER_EMPTY = {
  all: "Nessuna tessera nel portafoglio.",
  pass: "Nessun pass in questa sezione.",
  card: "Nessuna carta in questa sezione.",
  prepaid: "Nessuna prepagata in questa sezione.",
  key: "Nessuna chiave in questa sezione."
};
const FILTER_LABELS = { all: "Tutte", pass: "Pass", card: "Carte", prepaid: "Prepagate", key: "Chiavi" };

function last4Of(p) {
  const pan = p && p.pan ? String(p.pan).replace(/\D/g, "") : "";
  if (pan) return pan.slice(-4);
  if (p && p.last4) return String(p.last4).slice(-4);
  const row = ((p && p.rows) || []).find(r => r[0] === "Numero");
  const m = row ? String(row[1]).match(/(\d{4})\s*$/) : null;
  return m ? m[1] : "";
}

function ensureWallet(p) {
  if (!p.wallet || typeof p.wallet !== "object") p.wallet = { balance: 0, tx: [] };
  if (!Array.isArray(p.wallet.tx)) p.wallet.tx = [];
  const n = Number(p.wallet.balance);
  p.wallet.balance = Number.isFinite(n) ? Math.round(n) : 0;
  return p.wallet;
}

const euro = cents => new Intl.NumberFormat("it-IT", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
}).format((Number(cents) || 0) / 100) + " €";

function fitAmount(el) {
  if (!el) return;
  el.style.fontSize = "";
  const base = parseFloat(getComputedStyle(el).fontSize) || 30;
  let size = base;
  while (el.scrollWidth > el.clientWidth && size > 15) {
    size -= 1;
    el.style.fontSize = size + "px";
  }
}

function parseAmount(raw) {
  let s = String(raw == null ? "" : raw).replace(/[^\d.,]/g, "");
  if (!s) return 0;
  const comma = s.lastIndexOf(",");
  const dot = s.lastIndexOf(".");
  let whole = "";
  let fraction = "";
  if (comma >= 0 && dot >= 0) {
    const separator = Math.max(comma, dot);
    whole = s.slice(0, separator).replace(/\D/g, "");
    fraction = s.slice(separator + 1).replace(/\D/g, "");
  } else if (comma >= 0) {
    whole = s.slice(0, comma).replace(/\D/g, "");
    fraction = s.slice(comma + 1).replace(/\D/g, "");
  } else if (dot >= 0) {
    const groups = s.split(".");
    const grouped = groups[groups.length - 1].length === 3 && groups.slice(1).every(part => part.length === 3);
    if (grouped) whole = s.replace(/\D/g, "");
    else {
      whole = s.slice(0, dot).replace(/\D/g, "");
      fraction = s.slice(dot + 1).replace(/\D/g, "");
    }
  } else {
    whole = s;
  }
  const n = Number(fraction ? (whole || "0") + "." + fraction : whole || "0");
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

const uid = () => "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function txWhen(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  if (d.toDateString() === new Date().toDateString()) {
    const w = new Intl.DateTimeFormat("it-IT", { weekday: "long" }).format(d);
    return w.charAt(0).toUpperCase() + w.slice(1);
  }
  return new Intl.DateTimeFormat("it-IT", { day: "2-digit", month: "2-digit", year: "2-digit" }).format(d);
}

function txFull(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
  }).format(d);
}

const ICON = {
  in: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M12 8.6v6.8M10 10.6h3.1a1.4 1.4 0 010 2.8H10"/></svg>',
  out: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>',
  list: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r=".9" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r=".9" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r=".9" fill="currentColor" stroke="none"/></svg>'
};

function walletThumb(p) {
  const image = rasterImageData(p.image);
  const img = image ? ` style="background-image:url('${image}')"` : "";
  return `<article class="wpass"${img} tabindex="0" role="button" aria-label="Apri ${esc(p.title || p.org || "carta")}"></article>`;
}

function txRow(t) {
  const out = t.type === "out";
  const cat = t.cat ? `<em class="txcat">${esc(t.cat)}</em>` : "";
  const receiptUrl = rasterImageData(t.receipt);
  const receipt = receiptUrl ? `<div class="txreceipt"><img src="${receiptUrl}" alt="Ricevuta del movimento"></div>` : "";
  return `<div class="txitem">
    <div class="txaction"><button type="button" data-txdel="${esc(t.id)}">Rimuovi</button></div>
    <div class="txswipe">
      <button class="txrow" type="button" data-tx="${esc(t.id)}" aria-expanded="false">
        <span class="txicon${out ? " out" : " in"}" aria-hidden="true">${out ? ICON.out : ICON.in}</span>
        <span class="txmain"><strong>${esc(t.title)}</strong><em>${txWhen(t.date)}</em>${cat}</span>
        <span class="txamt">${out ? "−" : "+"}${euro(t.amount)}</span>
        <span class="txchev" aria-hidden="true">›</span>
      </button>
      <div class="txdetail" hidden>
        <span>${txFull(t.date)}</span>
        ${t.note && t.note !== t.title ? `<span>${esc(t.note)}</span>` : ""}
        ${t.ext ? `<span>${esc(t.ext)}</span>` : ""}
        ${receipt}
        <div class="txacts">
          <button class="txattach" type="button" data-txedit="${esc(t.id)}">Modifica</button>
          <button class="txattach" type="button" data-attach="${esc(t.id)}">${t.receipt ? "Cambia foto" : "Allega foto"}</button>
        </div>
      </div>
    </div>
  </div>`;
}

function historyMarkup(tx) {
  if (!tx.length) return "";
  const years = new Map();
  tx.forEach(t => {
    const d = new Date(t.date);
    if (Number.isNaN(d.getTime())) return;
    const y = d.getFullYear(), m = d.getMonth();
    if (!years.has(y)) years.set(y, new Map());
    const months = years.get(y);
    if (!months.has(m)) months.set(m, []);
    months.get(m).push(t);
  });

  const blocks = [...years.entries()].sort((a, b) => b[0] - a[0]).map(([y, months]) => {
    const rows = [...months.entries()].sort((a, b) => b[0] - a[0]).map(([m, items]) => {
      const raw = new Intl.DateTimeFormat("it-IT", { month: "long" }).format(new Date(y, m, 1));
      const label = raw.charAt(0).toUpperCase() + raw.slice(1);
      const count = items.length === 1 ? "Una transazione" : items.length + " transazioni";
      const net = items.reduce((s, t) => s + (t.type === "out" ? -t.amount : t.amount), 0);
      const tot = (net >= 0 ? "+ " : "− ") + euro(Math.abs(net));
      return `<div class="wmonth">
        <button class="wmrow" type="button" data-month="${y}-${m}" aria-expanded="false">
          <span class="wmlist" aria-hidden="true">${ICON.list}</span>
          <span class="wmmain"><strong>${esc(label)}</strong><em>${count} · ${tot}</em></span>
          <span class="txchev" aria-hidden="true">›</span>
        </button>
        <div class="wmlist-rows" hidden>${items.map(txRow).join("")}</div>
      </div>`;
    }).join("");
    return `<h4 class="wyear">${y}</h4><div class="wmonths">${rows}</div>`;
  }).join("");

  return `<section class="whistory">${blocks}</section>`;
}

function fmtPan(pan) {
  const d = String(pan || "").replace(/\D/g, "");
  return d ? d.replace(/(.{4})/g, "$1 ").trim() : "";
}

function cardFaces(p) {
  const last4 = last4Of(p);
  const full = fmtPan(p.pan);
  const network = (p.network || "").trim() || "—";
  const holder = (p.holder || "").trim() || "—";
  const exp = (p.exp || "").trim();
  const cvv = (p.cvv || "").trim();
  const image = rasterImageData(p.image);
  const img = image ? ` style="background-image:url('${image}')"` : "";
  const backRows = [];
  if (full) backRows.push(`<div class="cc-row"><span>Numero</span><strong class="cc-full">${esc(full)}</strong></div>`);
  if (exp || cvv) backRows.push(`<div class="cc-pair">${exp ? `<div class="cc-row"><span>Scadenza</span><strong>${esc(exp)}</strong></div>` : ""}${cvv ? `<div class="cc-row"><span>CVV</span><strong>${esc(cvv)}</strong></div>` : ""}</div>`);
  return `<div class="card-stage" data-theme="${esc(p.theme || "platinum")}" data-cardpay="${esc(p.id)}">
    <div class="card-tilt">
      <div class="card3d">
        <div class="card-face cc-front${image ? " has-img" : ""}"${img} role="button" tabindex="0" aria-label="Tocca per pagare, scorri per girare">
          ${p.prepaid ? "" : `<div class="cc-low">
            <div>
              <span class="cc-num">•••• ${esc(last4)}</span>
            </div>
          </div>`}
        </div>
        <div class="card-face cc-back">
          <div class="cc-strip"></div>
          <div class="cc-backrows">
            ${backRows.join("")}
            <div class="cc-row"><span>Circuito</span><strong>${esc(network)}</strong></div>
            <div class="cc-row"><span>Intestatario</span><strong>${esc(holder)}</strong></div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

function expiryNote(p) {
  const d = expDays(p);
  if (d == null || d < 0 || d > 120) return "";
  return `<p class="wexp">Scade tra ${d} ${d === 1 ? "giorno" : "giorni"}</p>`;
}

function walletMarkup(p) {
  const w = ensureWallet(p);
  const cfg = cfgOf(p.id);
  const payDraft = payDraftOf(p.id);
  const all = [...w.tx].sort((a, b) => new Date(b.date) - new Date(a.date)).filter(inPeriod);
  const tx = txFilter ? all.filter(t => (t.cat || "") === txFilter) : all;
  const recent = tx.slice(0, 4);
  const cats = [...new Set(all.map(t => t.cat).filter(Boolean))];
  const chips = cats.length ? `<div class="wchips">${[""].concat(cats).map(c =>
    `<button class="wchip${(c || "") === txFilter ? " on" : ""}" type="button" data-cat="${esc(c)}">${c ? esc(c) : "Tutte"}</button>`
  ).join("")}</div>` : "";

  const cardRows = [];
  if (p.pan) cardRows.push(["Numero", fmtPan(p.pan)]);
  if (p.exp) cardRows.push(["Scadenza", p.exp]);
  if (p.cvv) cardRows.push(["CVV", p.cvv]);
  cardRows.push(["Circuito", p.network || "—"]);
  if (p.prepaid) cardRows.push(["Intestatario", p.holder || "—"]);
  if (p.iban) cardRows.push(["IBAN", p.iban]);
  if (p.bic) cardRows.push(["BIC", p.bic]);

  return `<div class="wallet">
    ${cardFaces(p)}
    ${cfg.frozen ? `<p class="fzline">${cfg.lost ? "Carta segnalata come smarrita" : "Carta congelata"}</p>` : ""}

    <div class="wbar">
      <div class="wbar-top">
        <span class="wlabel">Saldo</span>
        <button class="wpill" type="button" data-wact="add" data-card="${esc(p.id)}">Aggiungi credito</button>
      </div>
      <strong class="wamount">${fmtFx(w.balance, fxCode)}</strong>
    </div>
    <div class="wfx">
      <label><span>Valuta</span><select id="fxSel" aria-label="Valuta del saldo">${fxOptions()}</select></label>
      <button class="wpill" type="button" data-wact="fx">Aggiorna</button>
    </div>
    <p class="wrate">${fxRateText(fxCode)}</p>

    <div class="wpay">
      <span class="wpay-label">Pagamento contactless</span>
      <div class="wpay-fields">
        <label class="wpay-field"><span>Importo</span><input id="payAmount" inputmode="decimal" placeholder="0,00" autocomplete="off" value="${esc(payDraft.amount || "")}"></label>
        <label class="wpay-field"><span>Categoria</span><select id="payCat" aria-label="Categoria del pagamento">${catOptions(payDraft.cat || "Spesa", "out")}</select></label>
      </div>
    </div>

    <div class="wdata" data-on="0">
      ${cardRows.map(([k, v]) => `<div class="wdrow"><span>${k}</span><strong>${esc(v)}</strong></div>`).join("")}
      <div class="wdacts">
        <button type="button" data-wd="toggle">Mostra dati</button>
        <button type="button" data-wd="copy">Copia IBAN</button>
      </div>
    </div>
    ${expiryNote(p)}

    <div class="wtools">
      <button type="button" data-tool="rec">🔁 Ricorrenze</button>
      <button type="button" data-tool="budget">💰 Budget</button>
      <button type="button" data-tool="charts">📊 Grafici</button>
      <button type="button" data-tool="book">👥 Rubrica</button>
      <button type="button" data-tool="csv">📄 CSV</button>
      <button type="button" data-tool="pdf">📑 PDF</button>
      <button type="button" data-tool="freeze">${cfg.frozen ? "❄️ Sblocca" : "❄️ Congela"}</button>
      ${cfg.lost ? "" : '<button type="button" data-tool="lost">🚨 Smarrita</button>'}
      <button type="button" data-tool="virtual">💳 Virtuale</button>
    </div>

    <div class="whead">
      <h3>${txFilter ? esc(txFilter) : "Ultimi movimenti"}</h3>
      <button class="wlink" type="button" data-wact="send" data-card="${esc(p.id)}">Invia fondi</button>
    </div>
    <div class="wsearch">
      <input id="txSearch" placeholder="Cerca nei movimenti" value="${esc(txQuery)}" autocomplete="off" aria-label="Cerca nei movimenti">
      <select id="txPeriod" aria-label="Periodo">
        <option value=""${txPeriod === "" ? " selected" : ""}>Sempre</option>
        <option value="month"${txPeriod === "month" ? " selected" : ""}>Questo mese</option>
        <option value="last"${txPeriod === "last" ? " selected" : ""}>Mese scorso</option>
        <option value="year"${txPeriod === "year" ? " selected" : ""}>Quest'anno</option>
      </select>
    </div>
    ${chips}

    <div class="wlist">${recent.length ? recent.map(txRow).join("") : `<p class="wempty">${txFilter ? "Nessun movimento in questa categoria." : "Nessun movimento. Aggiungi credito per iniziare."}</p>`}</div>

    ${historyMarkup(tx)}
  </div>`;
}

function cardMarkup(p, big) {
  const image = rasterImageData(p.image);
  const keyCard = isKey(p);
  const cls = "pass" + (big ? " big" : "") + (image ? " has-img" : "") + (keyCard ? " key-card" : "");
  const style = image
    ? keyCard
      ? ` style="background-image:url('${image}')"`
      : ` style="background-image:linear-gradient(150deg,rgba(0,0,0,.55),rgba(0,0,0,.87)),url('${image}')"`
    : "";
  const a11y = big ? "" : ` tabindex="0" role="button" aria-label="Apri ${esc(p.title)}"`;
  const content = keyCard ? "" : `
    <div class="pass-line"><span class="org">${esc(p.org)}</span><span class="ser">${esc(p.serial)}</span></div>
    <div class="pass-mid"><h3>${esc(p.title)}</h3><span class="line">${esc(p.line)}</span></div>
    <div class="pass-low"><span class="holder">${esc(p.holder)}</span><span class="meta">${esc(p.meta)}</span></div>`;
  return `<article class="${cls}" data-theme="${esc(p.theme || "gold")}"${style}${a11y}>
    ${big && !keyCard ? '<span class="pass-sheen" aria-hidden="true"></span>' : ""}
    ${content}
  </article>`;
}

function render(filter) {
  const q = (filter || "").trim().toLowerCase();
  const shown = allPasses().filter(p => {
    if (cardFilter !== "all" && kindOf(p) !== cardFilter) return false;
    if (!q) return true;
    const rows = (p.rows || []).flat().map(String);
    return [p.title, p.org, p.line, p.holder, p.meta, p.tag, p.code].concat(rows)
      .join(" ").toLowerCase().includes(q);
  });

  list.innerHTML = shown.map((p, i) => `<div data-open="${esc(p.id)}" style="z-index:${i + 1}">${isWallet(p) ? walletThumb(p) : cardMarkup(p, false)}</div>`).join("");
  empty.textContent = q ? "Nessuna tessera corrisponde alla ricerca." : (FILTER_EMPTY[cardFilter] || FILTER_EMPTY.all);
  empty.hidden = shown.length > 0;
  syncCardsToNative();
}

/* ---------- ricerca unita: movimenti di tutte le carte ---------- */
function txSearchItems(q) {
  const term = (q || "").trim().toLowerCase();
  if (term.length < 2) return [];
  const out = [];
  allPasses().forEach(p => {
    if (!p || !p.wallet || !Array.isArray(p.wallet.tx)) return;
    p.wallet.tx.forEach(t => {
      if (!t) return;
      const when = new Date(t.date);
      const date = Number.isNaN(when.getTime()) ? (t.date || "") : when.toLocaleDateString("it-IT", { day: "2-digit", month: "short" });
      const hay = [t.title, t.cat, t.note, p.title, p.org, p.holder, date, euro(t.amount)].join(" ").toLowerCase();
      if (hay.indexOf(term) >= 0) out.push({ p: p, t: t, date: date });
    });
  });
  out.sort((a, b) => String(b.t.date || "").localeCompare(String(a.t.date || "")));
  return out.slice(0, 20);
}

function renderTxSearch(q) {
  const box = document.getElementById("txSearch");
  if (!box) return;
  const items = txSearchItems(q);
  if (!items.length) { box.hidden = true; box.innerHTML = ""; return; }
  box.innerHTML = "<h3>Movimenti</h3>" + items.map(item =>
    '<button type="button" class="tx-hit" data-txcard="' + esc(item.p.id) + '">' +
      '<span class="tx-hit-main"><strong>' + esc(item.t.title || "Movimento") + '</strong>' +
      '<em>' + esc(item.p.title || "") + " · " + esc(item.date) + '</em></span>' +
      '<span class="tx-hit-amt">' + (item.t.type === "out" ? "−" : "+") + esc(euro(item.t.amount)) + '</span>' +
    '</button>'
  ).join("");
  box.hidden = false;
}

function collectImages() {
  const out = [];
  Object.keys(cardImages).forEach(id => { if (cardImages[id]) out.push(["b:" + id, cardImages[id]]); });
  custom.forEach(p => {
    if (!p) return;
    if (p.image) out.push(["c:" + p.id, p.image]);
    if (p.wallet && Array.isArray(p.wallet.tx)) p.wallet.tx.forEach(t => { if (t && t.receipt) out.push(["r:" + p.id + ":" + t.id, t.receipt]); });
  });
  BASE.forEach(p => {
    if (p && p.wallet && Array.isArray(p.wallet.tx)) p.wallet.tx.forEach(t => { if (t && t.receipt) out.push(["r:" + p.id + ":" + t.id, t.receipt]); });
  });
  return out;
}

function formatMemory(n) {
  if (!Number.isFinite(n) || n < 1024) return Math.max(0, Math.round(n || 0)) + " B";
  if (n < 1024 * 1024) return (n / 1024).toFixed(0) + " KB";
  return (n / (1024 * 1024)).toFixed(1).replace(".", ",") + " MB";
}

function paintMemory() {
  const el = document.getElementById("s_memState");
  if (!el) return;
  let data = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      data += (k || "").length + (localStorage.getItem(k) || "").length;
    }
  } catch (e) {}
  let bytes = 0, count = 0;
  try {
    collectImages().forEach(item => { if (item[1]) { count++; bytes += item[1].length; } });
  } catch (e) {}
  el.textContent = "Dati: " + formatMemory(data) + " · Foto: " + count + " (" + formatMemory(bytes) + ")";
}

function detailMarkup(p) {
  const qr = p.key ? null : qrFor(p);
  const rows = (p.rows || []).map(([k, v, cls]) =>
    `<div class="row"><dt>${esc(k)}</dt><dd${cls ? ` class="${esc(cls)}-sm"` : ""}>${esc(v)}</dd></div>`
  ).join("");
  const notes = (p.notes || []).map(n => `<li>${esc(n)}</li>`).join("");

  return `
    ${cardMarkup(p, true)}
    <div class="tabs" role="tablist">
      <button class="tab on" type="button" data-panel="front" role="tab" aria-selected="true">Dati</button>
      <button class="tab" type="button" data-panel="back" role="tab" aria-selected="false">Condizioni</button>
    </div>
    <section class="panel" data-panel="front">
      ${qr ? `<div class="qr"><img src="${esc(qr)}" alt="Codice QR di ${esc(p.title)}"></div>` : ""}
      <dl class="rows">${rows}</dl>
    </section>
    <section class="panel" data-panel="back" hidden>
      <ul class="notes">${notes}</ul>
    </section>
    ${p.custom ? `<button class="danger" type="button" data-del="${esc(p.id)}">Elimina tessera</button>` : ""}`;
}

function openPass(id, srcEl) {
  const p = allPasses().find(x => x.id === id);
  if (!p) return;
  txFilter = "";
  txQuery = "";
  txPeriod = "";
  renderCard(p, srcEl || null);
}

function heroTarget(p) {
  return sheetBody.querySelector(isWallet(p) ? ".card-stage" : ".pass.big");
}

function heroCardEl() {
  return sheetBody.querySelector(".card-stage, .pass.big");
}

/*la carta della lista da cui è partita l'apertura*/
function heroSource() {
  if (!openId) return null;
  const host = list.querySelector(`[data-open="${CSS.escape(openId)}"]`);
  return host ? host.firstElementChild : null;
}

/* chiusura: la carta torna al suo posto nella lista e si infila sotto le altre */
function flyCardOut(card, srcEl) {
  /* ferma l'apertura in corso: la chiusura parte dalla posizione finale */
  heroFlyToken++;
  card.style.transition = "none";
  card.style.transform = "none";
  card.style.clipPath = "inset(0px 0px 0% 0px)";
  void card.offsetWidth;
  const a = card.getBoundingClientRect();
  const b = srcEl.getBoundingClientRect();
  if (!a.width || !b.width) return false;
  const dx = b.left - a.left;
  const dy = b.top - a.top;
  const sc = b.width / a.width;
  /* quanto la carta che sta davanti copre questo posto nella pila:
     nell'ultimo tratto la carta rientrante si taglia lì, così sparisce sotto */
  const host = srcEl.closest("[data-open]");
  const nextBox = host && host.nextElementSibling ? host.nextElementSibling.getBoundingClientRect() : null;
  const cover = nextBox && b.height
    ? Math.max(0, Math.min(92, ((b.bottom - nextBox.top) / b.height) * 100))
    : 0;
  sheet.classList.add("closing");
  card.style.transformOrigin = "top left";
  card.style.willChange = "transform, clip-path";
  requestAnimationFrame(() => {
    card.style.transition = `transform .42s ${SPRING_CLOSE}, clip-path .22s ${SPRING_SHIFT} .2s`;
    card.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${sc.toFixed(4)})`;
    if (cover) card.style.clipPath = `inset(0px 0px ${cover.toFixed(2)}% 0px)`;
  });
  clearTimeout(closingHero);
  closingHero = setTimeout(() => {
    card.style.transition = "";
    card.style.transformOrigin = "";
    card.style.transform = "";
    card.style.clipPath = "";
    card.style.willChange = "";
    /* la carta rientrata è identica a quella della pila: il foglio sparisce senza stacco */
    sheet.style.transition = "none";
    sheet.classList.remove("closing", "hero", "open");
    sheet.setAttribute("aria-hidden", "true");
    void sheet.offsetWidth;
    sheet.style.transition = "";
    lockScroll();
  }, 460);
  return true;
}

/* la carta parte dal punto in cui si trova nella lista */
function flyCardIn(srcEl, target) {
  if (!srcEl || !target) return;
  if (window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const token = ++heroFlyToken;
  const a = srcEl.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const dx = a.left - b.left;
  const dy = a.top - b.top;
  const sc = a.width / b.width;
  target.style.transition = "none";
  target.style.transformOrigin = "top left";
  target.style.clipPath = "";
  target.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${sc.toFixed(4)})`;
  target.style.willChange = "transform";
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      target.style.transition = `transform .46s ${SPRING_CARD}`;
      target.style.transform = "none";
    });
  });
  const clear = () => {
    target.removeEventListener("transitionend", clear);
    if (token !== heroFlyToken) return;
    target.style.transition = "";
    target.style.transformOrigin = "";
    target.style.transform = "";
    target.style.clipPath = "";
    target.style.willChange = "";
  };
  target.addEventListener("transitionend", clear);
  setTimeout(clear, 840);
}

function renderCard(p, srcEl) {
  closeComposer(true);
  resetCardTilt();
  clearTimeout(closingHero);
  heroFlyToken++;
  sheet.classList.remove("closing");
  const from = srcEl || null;
  openId = p.id;

  if (isWallet(p)) {
    sheetBody.innerHTML = walletMarkup(p);
    sheetBody.dataset.card = p.id;
  } else {
    sheetBody.innerHTML = detailMarkup(p);
    sheetBody.querySelectorAll(".tab").forEach(tab => {
      tab.addEventListener("click", () => {
        sheetBody.querySelectorAll(".tab").forEach(t => {
          t.classList.toggle("on", t === tab);
          t.setAttribute("aria-selected", String(t === tab));
        });
        sheetBody.querySelectorAll(".panel").forEach(panel => {
          panel.hidden = panel.dataset.panel !== tab.dataset.panel;
        });
      });
    });
  }

  sheetTag.hidden = false;
  sheetTag.textContent = p.tag || "Tessera";
  if (from) { sheet.classList.add("hero"); void sheet.offsetWidth; }
  else sheet.classList.remove("hero");
  sheet.classList.add("open");
  sheet.setAttribute("aria-hidden", "false");
  sheet.scrollTop = 0;
  if (isWallet(p)) fitAmount(sheetBody.querySelector(".wamount"));
  if (isWallet(p) && txQuery) filterTxDom();
  if (from) flyCardIn(from, heroTarget(p));
  lockScroll();
  cardTiltReadyAt = Date.now() + 900;
}

function closePass() {
  resetCardTilt();
  if (sheet.contains(document.activeElement)) document.activeElement.blur();
  if (sheet.classList.contains("hero") && !sheet.classList.contains("closing")) {
    const card = heroCardEl();
    const srcEl = heroSource();
    const reduce = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    if (card && srcEl && !reduce && flyCardOut(card, srcEl)) { openId = null; return; }
  }
  sheet.classList.remove("closing");
  sheet.classList.remove("hero");
  sheet.classList.remove("open");
  sheet.setAttribute("aria-hidden", "true");
  openId = null;
  lockScroll();
}

function resetComposerUI() {
  editId = null;
  editIsBase = false;
  modes.hidden = false;
  composerTitle.textContent = "Crea tessera";
  composerTag.textContent = "Nuova";
  submitBtn.textContent = "Aggiungi al portafoglio";
  document.getElementById("c_bal").closest(".field").hidden = false;
  document.getElementById("p_bal").closest(".field").hidden = false;
  document.getElementById("c_imgDel").hidden = true;
  document.getElementById("p_imgDel").hidden = true;
  document.getElementById("k_imgDel").hidden = true;
  pendingImage = null;
  cardArtBusy = 0;
  submitBtn.disabled = false;
  composerSession++;
  form.reset();
  setMode("pass");
}

function openComposer() {
  closePass();
  resetComposerUI();
  composer.classList.add("open");
  composer.setAttribute("aria-hidden", "false");
  composer.scrollTop = 0;
  lockScroll();
  setTimeout(() => { const f = document.getElementById("t_title"); if (f) f.focus(); }, 340);
}

function openCardEditor(id) {
  let p = custom.find(x => x.id === id);
  let isBase = false;
  if (!p) { p = BASE.find(x => x.id === id); isBase = !!p; }
  if (!p) return;
  openComposer();
  editId = p.id;
  editIsBase = isBase;
  pendingImage = p.image || null;
  document.getElementById("c_imgDel").hidden = !pendingImage;
  document.getElementById("p_imgDel").hidden = !pendingImage;
  document.getElementById("k_imgDel").hidden = !pendingImage;
  if (p.key) {
    setMode("key");
    modes.hidden = true;
    composerTitle.textContent = "Modifica chiave";
    composerTag.textContent = "Modifica";
    submitBtn.textContent = "Salva modifiche";
    document.getElementById("k_title").value = p.title || "";
    document.getElementById("k_holder").value = p.holder || "";
    composer.scrollTop = 0;
    return;
  }
  if (p.prepaid) {
    setMode("prepaid");
    modes.hidden = true;
    composerTitle.textContent = "Modifica carta";
    composerTag.textContent = "Modifica";
    submitBtn.textContent = "Salva modifiche";
    document.getElementById("p_bal").closest(".field").hidden = true;
    document.getElementById("p_org").value = p.org || "";
    document.getElementById("p_net").value = p.network || "";
    document.getElementById("p_holder").value = p.holder || "";
    composer.scrollTop = 0;
    return;
  }
  setMode("card");
  modes.hidden = true;
  composerTitle.textContent = "Modifica carta";
  composerTag.textContent = "Modifica";
  submitBtn.textContent = "Salva modifiche";
  document.getElementById("c_bal").closest(".field").hidden = true;
  document.getElementById("c_net").value = p.network || "";
  document.getElementById("c_org").value = p.org || "";
  document.getElementById("c_pan").value = fmtPan(p.pan);
  document.getElementById("c_exp").value = p.exp || "";
  document.getElementById("c_cvv").value = p.cvv || "";
  document.getElementById("c_holder").value = p.holder || "";
  composer.scrollTop = 0;
}

function closeComposer(silent) {
  if (!composer.classList.contains("open")) return;
  if (composer.contains(document.activeElement)) document.activeElement.blur();
  composer.classList.remove("open");
  composer.setAttribute("aria-hidden", "true");
  lockScroll();
  resetComposerUI();
  if (!silent) pendingImage = null;
}

function lockScroll() {
  const open = sheet.classList.contains("open") || composer.classList.contains("open") ||
    moveSheet.classList.contains("open") || paySheet.classList.contains("open") ||
    settings.classList.contains("open") || manage.classList.contains("open");
  document.body.style.overflow = open ? "hidden" : "";
}

function setMode(next) {
  mode = next;
  clearError();
  modes.querySelectorAll(".tab").forEach(t => {
    const on = t.dataset.mode === next;
    t.classList.toggle("on", on);
    t.setAttribute("aria-selected", String(on));
  });
  form.querySelectorAll("[data-form]").forEach(sec => {
    sec.hidden = sec.dataset.form !== next;
  });
}

list.addEventListener("click", e => {
  const host = e.target.closest("[data-open]");
  if (!host) return;
  const p = allPasses().find(x => x.id === host.dataset.open);
  if (payPendingAmount && p && isWallet(p) && !isFrozen(p)) {
    openPayGuarded(p.id);
    return;
  }
  if (payPendingAmount && p && isFrozen(p)) { toast("Carta congelata: sbloccala per pagare."); return; }
  openPass(host.dataset.open, host.firstElementChild);
});

list.addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && (e.target.classList.contains("pass") || e.target.classList.contains("wpass"))) {
    e.preventDefault();
    const host = e.target.closest("[data-open]");
    if (!host) return;
    const p = allPasses().find(x => x.id === host.dataset.open);
    if (payPendingAmount && p && isWallet(p) && !isFrozen(p)) { openPayGuarded(p.id); return; }
    openPass(host.dataset.open, host.firstElementChild);
  }
});

/* ---------- trascinare una carta: tieni premuto, poi muovi ---------- */
let pileDrag = null;
let pileBlockClick = false;

function pileHosts() {
  return Array.from(list.querySelectorAll(":scope > [data-open]"));
}

/* dove finirebbe la carta in mano, in base a quanto l'hai spostata */
function pileTarget(d) {
  const n = pileHosts().length;
  return Math.max(0, Math.min(n - 1, d.from + Math.round(d.dy / d.step)));
}

/* le altre carte si spostano e aprono lo spazio per la carta in mano */
function pileGap(d, to) {
  const hosts = pileHosts();
  hosts.forEach((h, i) => {
    if (h === d.host) return;
    let shift = 0;
    if (to > d.from && i > d.from && i <= to) shift = -d.step;
    else if (to < d.from && i >= to && i < d.from) shift = d.step;
    h.style.transform = shift ? `translateY(${shift.toFixed(1)}px)` : "";
  });
  /* se lo spazio si apre in basso, la pagina cresce per non coprire la fine */
  list.style.paddingBottom = to > d.from ? Math.ceil(d.step) + "px" : "";
  d.to = to;
}

function dropPile() {
  const d = pileDrag;
  pileDrag = null;
  if (!d) return;
  clearTimeout(d.timer);
  if (!d.active) return;
  const to = pileTarget(d);
  d.host.classList.remove("drag");
  list.classList.remove("sorting");
  d.host.style.transform = "";
  pileHosts().forEach(h => { h.style.transform = ""; });
  list.style.paddingBottom = "";

  if (to !== d.from) {
    const visibleIds = pileHosts().map(h => h.dataset.open);
    const moved = visibleIds.splice(d.from, 1)[0];
    visibleIds.splice(to, 0, moved);
    const visible = new Set(visibleIds);
    let vi = 0;
    passOrder = allPasses().map(p => p.id).map(id => (visible.has(id) ? visibleIds[vi++] : id));
    saveOrder();
    render(search.value);
    const host = list.querySelector(`[data-open="${CSS.escape(d.id)}"]`);
    if (host) {
      host.classList.add("landed");
      setTimeout(() => host.classList.remove("landed"), 320);
    }
  }
  setTimeout(() => { pileBlockClick = false; }, 400);
}

list.addEventListener("touchstart", e => {
  if (e.touches.length !== 1 || search.value.trim()) return;
  const host = e.target.closest("[data-open]");
  if (!host) return;
  const t = e.touches[0];
  const d = { host, id: host.dataset.open, x0: t.clientX, y0: t.clientY, dy: 0, active: false, from: 0, to: 0, step: 0, startTop: 0, timer: 0 };
  pileDrag = d;
  d.timer = setTimeout(() => {
    if (pileDrag !== d) return;
    const hosts = pileHosts();
    const from = hosts.indexOf(host);
    if (from < 0) return;
    const step = hosts.length > 1
      ? hosts[1].getBoundingClientRect().top - hosts[0].getBoundingClientRect().top
      : host.getBoundingClientRect().height;
    if (step < 8) return;
    d.from = from;
    d.to = from;
    d.step = step;
    d.startTop = host.getBoundingClientRect().top;
    d.active = true;
    pileBlockClick = true;
    host.classList.add("drag");
    list.classList.add("sorting");
  }, 300);
}, { passive: true });

list.addEventListener("touchmove", e => {
  const d = pileDrag;
  if (!d) return;
  const t = e.touches[0];
  if (!t) return;
  if (!d.active) {
    if (Math.abs(t.clientY - d.y0) > 8 || Math.abs(t.clientX - d.x0) > 8) {
      clearTimeout(d.timer);
      pileDrag = null;
    }
    return;
  }
  if (e.cancelable) e.preventDefault();
  d.dy = t.clientY - d.y0;
  /* la carta si solleva di qualche pixel, come nel portafoglio di iOS */
  d.host.style.transform = `translateY(${(d.dy - 4).toFixed(1)}px)`;
  const to = pileTarget(d);
  if (to !== d.to) pileGap(d, to);
}, { passive: false });

list.addEventListener("touchend", dropPile);
list.addEventListener("touchcancel", dropPile);

/* il tocco che sposta la carta non deve anche aprirla */
window.addEventListener("click", e => {
  if (!pileBlockClick) return;
  if (e.target.closest && e.target.closest("#list")) {
    e.preventDefault();
    e.stopPropagation();
    pileBlockClick = false;
  }
}, true);

sheetBody.addEventListener("click", e => {
  const keyFace = e.target.closest(".pass.big");
  if (keyFace) {
    const kp = allPasses().find(x => x.id === openId);
    if (kp && kp.key) { openAccess(kp.id); return; }
  }

  const txDel = e.target.closest("[data-txdel]");
  if (txDel) { removeTx(txDel.dataset.txdel); return; }

  const btcBtn = e.target.closest("[data-btc]");
  if (btcBtn) { openMove("btc", btcBtn.dataset.btc || "btc"); return; }

  const swipedRow = e.target.closest(".txswipe");
  if (swipedRow && swipedRow.classList.contains("open")) {
    releaseSwipe(swipedRow);
    return;
  }
  if (swipedRow && Date.now() - swipeAt < 320) return;

  const del = e.target.closest("[data-del]");
  if (del) {
    const p = allPasses().find(x => x.id === del.dataset.del);
    const w = p && isWallet(p) ? ensureWallet(p) : null;
    const msg = w && w.balance > 0
      ? `Eliminare questa carta? Il saldo di ${euro(w.balance)} andrà perso.`
      : "Eliminare questa tessera dal portafoglio?";
    if (!confirm(msg)) return;
    custom = custom.filter(x => x.id !== del.dataset.del);
    saveCustom();
    closePass();
    render(search.value);
    return;
  }

  const editBtn = e.target.closest("[data-edit]");
  if (editBtn) { openCardEditor(editBtn.dataset.edit); return; }

  const act = e.target.closest("[data-wact]");
  if (act) { openMove(act.dataset.wact === "add" ? "in" : "out", act.dataset.card); return; }

  const txBtn = e.target.closest("[data-tx]");
  if (txBtn) {
    const item = txBtn.closest(".txitem");
    const detail = item && item.querySelector(".txdetail");
    if (detail) {
      const show = detail.hidden;
      detail.hidden = !show;
      txBtn.setAttribute("aria-expanded", String(show));
    }
    return;
  }

  const monthBtn = e.target.closest("[data-month]");
  if (monthBtn) {
    const rows = monthBtn.parentNode.querySelector(".wmlist-rows");
    if (rows) {
      const show = rows.hidden;
      rows.hidden = !show;
      monthBtn.setAttribute("aria-expanded", String(show));
    }
  }
});

/* ---------- swipe a sinistra per rimuovere un movimento ---------- */
let swipe = null;
let swipeAt = 0;

function releaseSwipe(row) {
  row.classList.remove("open");
  row.style.transform = "";
  row.style.transition = "";
}

function closeSwipes(except) {
  sheetBody.querySelectorAll(".txswipe.open").forEach(row => {
    if (row !== except) releaseSwipe(row);
  });
}

sheetBody.addEventListener("keydown", e => {
  const stage = e.target.closest(".card-stage");
  if (!stage) return;
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    openCardPay();
  } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    flipCard();
  }
});

function flipCard() {
  const c3 = sheetBody.querySelector(".card3d");
  if (c3) c3.classList.toggle("flipped");
}

function openCardPay() {
  const stage = sheetBody.querySelector(".card-stage");
  if (stage && stage.dataset.cardpay) openPayGuarded(stage.dataset.cardpay);
}

sheetBody.addEventListener("pointerdown", e => {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  const stage = e.target.closest(".card-stage");
  if (stage) {
    cardSwipe = { id: e.pointerId, x: e.clientX, y: e.clientY, done: false };
    return;
  }
  if (e.target.closest(".txaction")) { swipe = null; return; }
  const row = e.target.closest(".txswipe");
  closeSwipes(row);
  if (!row) { swipe = null; return; }
  swipe = { row, id: e.pointerId, x: e.clientX, y: e.clientY, active: false };
});

sheetBody.addEventListener("pointermove", e => {
  if (cardSwipe && e.pointerId === cardSwipe.id && !cardSwipe.done) {
    const cdx = e.clientX - cardSwipe.x;
    const cdy = e.clientY - cardSwipe.y;
    if (Math.abs(cdx) > 42 && Math.abs(cdx) > Math.abs(cdy)) {
      cardSwipe.done = true;
      flipCard();
    }
  }
  if (!swipe || e.pointerId !== swipe.id) return;
  const dx = e.clientX - swipe.x;
  const dy = e.clientY - swipe.y;
  if (!swipe.active) {
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      swipe.active = true;
      swipe.row.style.transition = "none";
    } else if (Math.abs(dy) > 8) {
      swipe = null;
      return;
    }
  }
  if (!swipe || !swipe.active) return;
  const base = swipe.row.classList.contains("open") ? -92 : 0;
  const v = Math.max(-118, Math.min(0, base + dx));
  swipe.row.style.transform = `translateX(${v}px)`;
});

function endSwipe(e) {
  if (!swipe || (e && e.pointerId !== swipe.id)) return;
  if (swipe.active) {
    const raw = (swipe.row.style.transform.match(/-?\d+(\.\d+)?/) || ["0"])[0];
    const open = (parseFloat(raw) || 0) < -46;
    swipe.row.classList.toggle("open", open);
    swipe.row.style.transition = "";
    swipe.row.style.transform = open ? "translateX(-92px)" : "";
    swipeAt = Date.now();
  }
  swipe = null;
}

sheetBody.addEventListener("pointerup", endSwipe);
sheetBody.addEventListener("pointercancel", endSwipe);

/* ---------- carta: tap per pagare, swipe per girare ---------- */
let cardSwipe = null;

function endCardSwipe(e) {
  if (!cardSwipe || e.pointerId !== cardSwipe.id) return;
  const s = cardSwipe;
  cardSwipe = null;
  if (s.done) return;
  const dx = e.clientX - s.x;
  const dy = e.clientY - s.y;
  if (Math.abs(dx) < 10 && Math.abs(dy) < 10) openCardPay();
}

function cancelCardSwipe(e) {
  if (!cardSwipe || e.pointerId !== cardSwipe.id) return;
  cardSwipe = null;
}

sheetBody.addEventListener("pointerup", endCardSwipe);
sheetBody.addEventListener("pointercancel", cancelCardSwipe);

/* chiave vecchia del sensore: non serve più */
try { localStorage.removeItem("private.motion.v1"); } catch (err) {}

function removeTx(id) {
  const card = custom.find(c => c.id === sheetBody.dataset.card);
  if (!card) return;
  const w = ensureWallet(card);
  const tx = w.tx.find(x => x.id === id);
  if (!tx) return;

  const delta = tx.type === "out" ? tx.amount : -tx.amount;
  if (w.balance + delta < 0) {
    alert("Non puoi rimuovere questo movimento: il saldo diventerebbe negativo.");
    return;
  }

  w.balance += delta;
  w.tx = w.tx.filter(x => x.id !== id);
  saveCustom();

  const y = sheet.scrollTop;
  const months = Array.from(sheetBody.querySelectorAll("[data-month][aria-expanded='true']")).map(b => b.dataset.month);
  renderCard(card);
  sheet.scrollTop = y;
  months.forEach(k => {
    const b = sheetBody.querySelector(`[data-month="${k}"]`);
    if (b && b.getAttribute("aria-expanded") !== "true") b.click();
  });
}

back.addEventListener("click", closePass);
addBtn.addEventListener("click", openComposer);
composerBack.addEventListener("click", () => closeComposer(false));

modes.addEventListener("click", e => {
  const t = e.target.closest("[data-mode]");
  if (t) setMode(t.dataset.mode);
});

document.getElementById("t_img").addEventListener("change", async e => {
  const file = e.target.files && e.target.files[0];
  try { pendingImage = file ? await readCardImage(file, 900) : null; } catch (err) { pendingImage = null; }
});

  document.getElementById("c_img").addEventListener("change", async e => {
  const file = e.target.files && e.target.files[0];
  try { pendingImage = file ? await readCardImage(file, 900) : null; } catch (err) { pendingImage = null; }
  document.getElementById("c_imgDel").hidden = !pendingImage;
});

document.getElementById("p_img").addEventListener("change", async e => {
  const file = e.target.files && e.target.files[0];
  try { pendingImage = file ? await readCardImage(file, 900) : null; } catch (err) { pendingImage = null; }
  document.getElementById("p_imgDel").hidden = !pendingImage;
});

document.getElementById("k_img").addEventListener("change", async e => {
  const file = e.target.files && e.target.files[0];
  try { pendingImage = file ? await readCardImage(file, 900) : null; } catch (err) { pendingImage = null; }
  document.getElementById("k_imgDel").hidden = !pendingImage;
});

function cardArtIdFromInput(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  const m = s.match(/cardart\.cc\/c\/([A-Za-z0-9]+)/i);
  if (m) return m[1];
  if (/^[A-Za-z0-9]{10}$/.test(s) && /[a-z]/.test(s) && /[A-Z]/.test(s)) return s;
  return "";
}

const CARDART_REMOTE = "https://aurum-house-portafoglio-8bsp3f-preview.freebuff.site";

function cardArtImageUrl(id) {
  return `${CARDART_REMOTE}/api/cardart-image?id=${encodeURIComponent(id)}`;
}

function cardArtImageLoads(url) {
  return new Promise(resolve => {
    const img = new Image();
    let timer = 0;
    const finish = ok => {
      clearTimeout(timer);
      img.onload = img.onerror = null;
      resolve(ok);
    };
    img.onload = () => finish(true);
    img.onerror = () => finish(false);
    timer = setTimeout(() => finish(false), 10000);
    img.src = url;
  });
}

let cardImageRequest = 0;
const cardImageWaiters = new Map();

/* iOS: scarica i byte dell'immagine CardArt, così resta sul dispositivo */
function nativeCardArtImage(id) {
  return new Promise(resolve => {
    const bridge = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.cardimage;
    if (!bridge || !id) { resolve(""); return; }
    const token = "cardart-" + (++cardImageRequest);
    const finish = value => {
      if (!cardImageWaiters.has(token)) return;
      cardImageWaiters.delete(token);
      const src = typeof value === "string" ? value : "";
      resolve(/^data:image\//i.test(src) ? src : "");
    };
    cardImageWaiters.set(token, finish);
    try { bridge.postMessage({ id, token }); } catch (e) { finish(""); return; }
    setTimeout(() => finish(""), 15000);
  });
}

window.__cardImageResult = function (result) {
  if (!result || !result.token) return;
  const finish = cardImageWaiters.get(result.token);
  if (finish) finish(result.data);
};

async function cardArtAppliedImage(id) {
  const nativeImage = await nativeCardArtImage(id);
  if (nativeImage) {
    try { return await readCardImageFromUrl(nativeImage, 900); }
    catch (e) { return nativeImage; }
  }
  const proxied = cardArtImageUrl(id);
  if (await cardArtImageLoads(proxied)) {
    try { return await readCardImageFromUrl(proxied, 900); }
    catch (e) {}
  }
  const direct = cardArtDownloadUrl(id);
  try { return await readCardImageFromUrl(direct, 900); }
  catch (e) {}
  if (await cardArtImageLoads(direct)) return direct;
  throw new Error("cardart non raggiungibile");
}

function remoteCardArtId(value) {
  const src = typeof value === "string" ? value.trim() : "";
  const m = src.match(/^https:\/\/cardart\.cc\/c\/([A-Za-z0-9]+)\/download$/i);
  if (m) return m[1];
  const p = src.match(/^\/api\/cardart-image\?id=([A-Za-z0-9]+)$/i);
  return p ? p[1] : "";
}

/* Le immagini CardArt già salvate come link vengono copiate sul dispositivo:
   così compaiono subito, anche senza rete. */
async function hydrateCardImages() {
  const bridge = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.cardimage;
  if (!bridge) return;
  const jobs = [];
  const add = (p, apply) => {
    const id = remoteCardArtId(p.image);
    if (id) jobs.push({ id, apply });
  };
  custom.forEach(p => add(p, data => { p.image = data; }));
  BASE.forEach(p => add(p, data => { p.image = data; cardImages[p.id] = data; }));
  if (!jobs.length) return;
  let changed = false;
  await Promise.all(jobs.map(async job => {
    try {
      const src = await nativeCardArtImage(job.id);
      if (!src) return;
      let data = src;
      try { data = await readCardImageFromUrl(src, 900); } catch (e) {}
      job.apply(data);
      changed = true;
    } catch (e) {}
  }));
  if (!changed) return;
  saveCustom();
  saveCardImages();
  if (!sheet.classList.contains("open") && !composer.classList.contains("open") && !paySheet.classList.contains("open")) {
    render(search.value);
  }
}

function cardArtUnavailable() {
  showError("Immagine CardArt non disponibile. Controlla il link e la connessione.");
}

function cardArtBusyStart() {
  cardArtBusy++;
  submitBtn.disabled = true;
}

function cardArtBusyEnd(session) {
  if (session !== composerSession) return;
  cardArtBusy = Math.max(0, cardArtBusy - 1);
  if (!cardArtBusy) submitBtn.disabled = false;
}

async function readCardImageFromUrl(url, max) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const ratio = 1.586;
      let sw = img.width, sh = img.height, sx = 0, sy = 0;
      if (sw / sh > ratio) { const w = Math.round(sh * ratio); sx = Math.round((sw - w) / 2); sw = w; }
      else { const h = Math.round(sw / ratio); sy = Math.round((sh - h) / 2); sh = h; }
      const scale = Math.min(1, (max || 1400) / sw);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(sw * scale));
      canvas.height = Math.max(1, Math.round(sh * scale));
      canvas.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.onerror = () => reject(new Error("immagine non leggibile"));
    img.src = url;
  });
}

async function fetchCardArtPage(query, cursor) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (cursor) params.set("cursor", cursor);
  let res = null;
  try { res = await fetch(`/api/cardart?${params.toString()}`); } catch (e) {}
  if (!res || !res.ok) {
    try { res = await fetch(`${CARDART_REMOTE}/api/cardart?${params.toString()}`); } catch (e) {}
  }
  if (!res || !res.ok) throw new Error("ricerca fallita");
  const html = await res.text();
  const doc = new DOMParser().parseFromString(html, "text/html");
  const cards = [];
  const seen = new Set();
  doc.querySelectorAll('a[href*="/c/"]').forEach(a => {
    const m = (a.getAttribute("href") || "").match(/\/c\/([A-Za-z0-9]+)/);
    if (!m) return;
    const id = m[1];
    if (seen.has(id)) return;
    const img = a.querySelector("img");
    let title = (img && img.getAttribute("alt")) || a.textContent || "";
    title = String(title).replace(/\s*##\s*/g, " ").replace(/\s*\d+\s*Likes:.*$/i, "").replace(/\s*\d+\s*Downloads:.*$/i, "").replace(/\s+/g, " ").trim();
    if (!title) title = id;
    const rawSrc = img ? (img.getAttribute("src") || "") : "";
    const thumb = rawSrc ? (rawSrc.startsWith("http") ? rawSrc : "https://cardart.cc" + rawSrc) : cardArtImageUrl(id);
    seen.add(id);
    cards.push({ id, title, thumb });
  });
  let next = "";
  const loadMore = Array.from(doc.querySelectorAll("a")).find(a => /load more/i.test(a.textContent || ""));
  if (loadMore) {
    try {
      const u = new URL(loadMore.getAttribute("href"), "https://cardart.cc");
      next = u.searchParams.get("cursor") || "";
    } catch (e) {}
  }
  return { cards, next };
}

const cardArtState = {};

async function renderCardArtResults(resultsId, imgDelId, query, append) {
  const box = document.getElementById(resultsId);
  if (!box) return;
  const q = String(query || "").trim();
  if (!q && !append) { box.hidden = true; box.innerHTML = ""; cardArtState[resultsId] = null; return; }
  if (!cardArtState[resultsId] || !append) {
    box.hidden = false;
    box.innerHTML = `<div class="cardart-loading">Ricerca…</div>`;
    cardArtState[resultsId] = { query: q, cursor: "", cards: [] };
  }
  const st = cardArtState[resultsId];
  try {
    const page = await fetchCardArtPage(st.query, st.cursor);
    if (append) {
      const ids = new Set(st.cards.map(c => c.id));
      page.cards.forEach(c => { if (!ids.has(c.id)) { ids.add(c.id); st.cards.push(c); } });
    } else {
      st.cards = page.cards;
    }
    st.cursor = page.next;
    st.query = q || st.query;
  } catch (e) {
    box.innerHTML = `<div class="cardart-empty">Ricerca non disponibile</div>`;
    return;
  }
  if (!st.cards.length) {
    box.hidden = true;
    box.innerHTML = "";
    return;
  }
  box.hidden = false;
  const items = st.cards.map(c =>
    `<button type="button" class="cardart-result" data-cardart="${esc(c.id)}">` +
      `<img src="${esc(c.thumb || cardArtImageUrl(c.id))}" alt="${esc(c.title)}" loading="lazy">` +
      `<span>${esc(c.title)}</span>` +
    `</button>`
  ).join("");
  const more = st.cursor ? `<button type="button" class="cardart-more-btn" data-cardart-more="${esc(resultsId)}">Carica altri</button>` : "";
  box.innerHTML = items + more;
  box.querySelectorAll("[data-cardart]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.cardart;
      const session = composerSession;
      cardArtBusyStart();
      btn.classList.add("loading");
      try {
        const image = await cardArtAppliedImage(id);
        if (session !== composerSession) return;
        pendingImage = image;
        const del = document.getElementById(imgDelId);
        if (del) del.hidden = false;
        clearError();
        toast("Immagine pronta: salva per applicarla");
        box.hidden = true;
        cardArtState[resultsId] = null;
      } catch (e) {
        if (session === composerSession) cardArtUnavailable();
      } finally {
        btn.classList.remove("loading");
        cardArtBusyEnd(session);
      }
    });
  });
  const moreBtn = box.querySelector("[data-cardart-more]");
  if (moreBtn) moreBtn.addEventListener("click", () => renderCardArtResults(resultsId, imgDelId, st.query, true));
}

async function applyCardArtInput(inputId, resultsId, imgDelId) {
  const input = document.getElementById(inputId);
  const q = input ? input.value : "";
  const id = cardArtIdFromInput(q);
  if (id) {
    const session = composerSession;
    cardArtBusyStart();
    try {
      const image = await cardArtAppliedImage(id);
      if (session !== composerSession) return;
      pendingImage = image;
      const del = document.getElementById(imgDelId);
      if (del) del.hidden = false;
      clearError();
      toast("Immagine pronta: salva per applicarla");
      if (input) input.value = "";
      const box = document.getElementById(resultsId);
      if (box) { box.hidden = true; box.innerHTML = ""; }
      cardArtState[resultsId] = null;
    } catch (e) {
      if (session === composerSession) cardArtUnavailable();
    } finally {
      cardArtBusyEnd(session);
    }
    return;
  }
  cardArtState[resultsId] = null;
  await renderCardArtResults(resultsId, imgDelId, q, false);
}

["c", "p", "k"].forEach(prefix => {
  const inputId = prefix + "_cardartQ";
  const resultsId = prefix + "_cardartR";
  const imgDelId = prefix + "_imgDel";
  const input = document.getElementById(inputId);
  let debounce = null;
  if (input) {
    input.addEventListener("input", () => {
      const v = input.value;
      if (debounce) clearTimeout(debounce);
      const id = cardArtIdFromInput(v);
      if (id && /cardart\.cc\/c\//i.test(v)) {
        const box = document.getElementById(resultsId);
        if (box) { box.hidden = true; box.innerHTML = ""; }
        (async () => {
          const session = composerSession;
          cardArtBusyStart();
          try {
            const image = await cardArtAppliedImage(id);
            if (session !== composerSession) return;
            pendingImage = image;
            const del = document.getElementById(imgDelId);
            if (del) del.hidden = false;
            clearError();
            toast("Immagine pronta: salva per applicarla");
            if (cardArtIdFromInput(input.value) === id) input.value = "";
            if (box) { box.hidden = true; box.innerHTML = ""; }
            cardArtState[resultsId] = null;
          } catch (e) {
            if (session === composerSession) cardArtUnavailable();
          } finally {
            cardArtBusyEnd(session);
          }
        })();
        return;
      }
      debounce = setTimeout(() => {
        cardArtState[resultsId] = null;
        renderCardArtResults(resultsId, imgDelId, v, false);
      }, 400);
    });
    input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); applyCardArtInput(inputId, resultsId, imgDelId); } });
  }
});

document.getElementById("c_imgDel").addEventListener("click", () => {
  pendingImage = null;
  document.getElementById("c_img").value = "";
  document.getElementById("c_imgDel").hidden = true;
});
document.getElementById("p_imgDel").addEventListener("click", () => {
  pendingImage = null;
  document.getElementById("p_img").value = "";
  document.getElementById("p_imgDel").hidden = true;
});
document.getElementById("k_imgDel").addEventListener("click", () => {
  pendingImage = null;
  document.getElementById("k_img").value = "";
  document.getElementById("k_imgDel").hidden = true;
});

form.addEventListener("submit", async e => {
  e.preventDefault();
  clearError();
  if (cardArtBusy) {
    showError("Attendi il caricamento dell'immagine CardArt.");
    return;
  }

  if (mode === "pass") {
    const title = val("t_title").trim();
    if (!title) {
      showError("Serve un titolo per la tessera.");
      document.getElementById("t_title").focus();
      return;
    }

    const qrText = val("t_qr").trim() || `PRIVATEHOUSE:PASS:${Date.now().toString(36).toUpperCase()}`;
    const notes = val("t_notes").split("\n").map(s => s.trim()).filter(Boolean);
    const serial = val("t_serial").trim();
    const org = val("t_org").trim() || "Private House";
    const holder = val("t_holder").trim();
    const line = val("t_line").trim() || "Tessera personale";

    const rows = [["Tessera", title]];
    if (org) rows.push(["Organizzazione", org]);
    if (holder) rows.push(["Intestatario", holder]);
    if (serial) rows.push(["Seriale", serial]);
    rows.push(["Codice", qrText, "mono"]);

    const p = {
      id: "x" + Date.now().toString(36),
      custom: true,
      theme: document.querySelector('input[name="theme"]:checked').value,
      org,
      title,
      line,
      serial,
      tag: "Personale",
      holder: holder || "Luca Cabrelle",
      meta: val("t_meta").trim(),
      qr: makeQR(qrText),
      code: qrText,
      image: pendingImage,
      rows,
      notes: notes.length ? notes : ["Tessera creata dall'intestatario, uso personale."]
    };

    custom.unshift(p);
    saveCustom();
    form.reset();
    pendingImage = null;
    setMode("pass");
    render(search.value);
    closeComposer(true);
    openPass(p.id);
    return;
  }

  if (mode === "key") {
    const title = val("k_title").trim();
    const holder = val("k_holder").trim();
    if (!title) {
      showError("Serve un nome per la chiave.");
      document.getElementById("k_title").focus();
      return;
    }
    if (!holder) {
      showError("Serve l'intestatario della chiave.");
      document.getElementById("k_holder").focus();
      return;
    }
    if (!pendingImage) {
      showError("Aggiungi una foto o scegli un'immagine CardArt.");
      return;
    }

    const editing = editId ? custom.find(x => x.id === editId) : null;
    const p = {
      ...(editing || {}),
      id: editing ? editing.id : "x" + Date.now().toString(36),
      custom: true,
      key: true,
      theme: editing ? editing.theme || "platinum" : "platinum",
      org: "Private Key",
      title,
      line: "Chiave NFC",
      serial: "Accesso",
      tag: "Chiave",
      holder,
      meta: "Accesso NFC",
      image: pendingImage,
      rows: [
        ["Tipo", "Chiave d'accesso"],
        ["Intestatario", holder],
        ["Uso", "Hotel e auto"],
        ["Accesso", "NFC"]
      ],
      notes: [
        "Chiave personale e non trasferibile.",
        "L'accesso è autorizzato solo al titolare.",
        "La chiave resta salvata su questo dispositivo."
      ]
    };

    if (editing) custom = custom.map(x => (x.id === editing.id ? p : x));
    else custom.unshift(p);
    saveCustom();
    pendingImage = null;
    render(search.value);
    closeComposer(true);
    renderCard(p);
    return;
  }

  if (mode === "prepaid") {
    const issuer = val("p_org").trim();
    const network = val("p_net").trim();
    const holder = val("p_holder").trim() || "Luca Cabrelle";
    const start = parseAmount(val("p_bal"));

    if (!issuer) {
      showError("Serve l'emittente della carta.");
      document.getElementById("p_org").focus();
      return;
    }
    if (!network) {
      showError("Serve il circuito della carta, per esempio Visa.");
      document.getElementById("p_net").focus();
      return;
    }

    const editing = editId ? (custom.find(x => x.id === editId) || BASE.find(x => x.id === editId)) : null;

    const rows = [
      ["Emittente", issuer],
      ["Circuito", network],
      ["Tipo", "Prepagata"]
    ];

    const p = {
      ...(editing || {}),
      id: editing ? editing.id : "x" + Date.now().toString(36),
      custom: editIsBase ? !!editing.custom : true,
      prepaid: true,
      theme: editing ? editing.theme || "platinum" : "platinum",
      org: issuer.toUpperCase(),
      network,
      title: issuer.toUpperCase(),
      line: network + " prepagata",
      serial: "Prepagata",
      tag: "Carta",
      holder,
      meta: network + " prepagata",
      image: pendingImage,
      wallet: editing ? editing.wallet : {
        balance: start,
        tx: start > 0 ? [{ id: uid(), type: "in", title: "Saldo iniziale", date: new Date().toISOString(), amount: start }] : []
      },
      rows
    };

    if (editing) {
      if (editIsBase) {
        const baseCard = BASE.find(x => x.id === editing.id);
        if (baseCard) { const __w = baseCard.wallet; Object.assign(baseCard, p); baseCard.wallet = __w; if (!editing.custom) delete baseCard.custom; if (p.image) cardImages[baseCard.id] = p.image; else delete cardImages[baseCard.id]; const __o = { ...p }; delete __o.wallet; delete __o.image; baseOverrides[baseCard.id] = __o; saveCardImages(); saveBaseOverrides(); saveWallets(); }
      } else {
        custom = custom.map(x => (x.id === editing.id ? p : x));
      }
    } else {
      custom.unshift(p);
    }
    saveCustom();
    pendingImage = null;
    render(search.value);
    closeComposer(true);
    renderCard(editIsBase ? (BASE.find(x => x.id === editId) || p) : p);
    return;
  }

  const issuer = val("c_org").trim();
  const network = val("c_net").trim();
  const pan = val("c_pan").replace(/\D/g, "");
  const exp = val("c_exp").trim();
  const cvv = val("c_cvv").replace(/\D/g, "");
  const holder = val("c_holder").trim() || "Luca Cabrelle";
  const start = parseAmount(val("c_bal"));
  const last4 = pan.slice(-4);

  if (!issuer) {
    showError("Serve l'emittente della carta.");
    document.getElementById("c_org").focus();
    return;
  }
  if (!network) {
    showError("Serve il circuito della carta, per esempio Visa.");
    document.getElementById("c_net").focus();
    return;
  }
  if (pan.length < 12) {
    showError("Inserisci il numero completo della carta: almeno 12 cifre.");
    document.getElementById("c_pan").focus();
    return;
  }
  if (!/^\d{2}\/\d{2}$/.test(exp)) {
    showError("Inserisci la scadenza nel formato MM/AA, per esempio 09/29.");
    document.getElementById("c_exp").focus();
    return;
  }
  if (cvv.length < 3) {
    showError("Inserisci il CVV: 3 o 4 cifre.");
    document.getElementById("c_cvv").focus();
    return;
  }

  const rows = [
    ["Circuito", network],
    ["Emittente", issuer],
    ["Numero", "•••• •••• •••• " + last4],
    ["Scadenza", exp]
  ];

  const editing = editId ? (custom.find(x => x.id === editId) || BASE.find(x => x.id === editId)) : null;

  const p = {
    ...(editing || {}),
    id: editing ? editing.id : "x" + Date.now().toString(36),
    custom: editIsBase ? !!editing?.custom : true,
    theme: editing ? editing.theme || "platinum" : "platinum",
    org: issuer.toUpperCase(),
    network,
    pan,
    exp,
    cvv,
    title: issuer.toUpperCase(),
    line: network,
    serial: exp,
    tag: editing ? editing.tag || "Carta" : "Carta",
    holder,
    last4,
    code: "•••• " + last4,
    image: pendingImage,
    wallet: editing ? editing.wallet : {
      balance: start,
      tx: start > 0 ? [{ id: uid(), type: "in", title: "Saldo iniziale", date: new Date().toISOString(), amount: start }] : []
    },
    rows
  };

  if (editing) {
    if (editIsBase) {
      const baseCard = BASE.find(x => x.id === editing.id);
      if (baseCard) { const __w = baseCard.wallet; Object.assign(baseCard, p); baseCard.wallet = __w; if (!editing.custom) delete baseCard.custom; if (p.image) cardImages[baseCard.id] = p.image; else delete cardImages[baseCard.id]; const __o = { ...p }; delete __o.wallet; delete __o.image; baseOverrides[baseCard.id] = __o; saveCardImages(); saveBaseOverrides(); saveWallets(); }
    } else {
      custom = custom.map(x => (x.id === editing.id ? p : x));
    }
  } else {
    custom.unshift(p);
  }
  saveCustom();
  pendingImage = null;
  render(search.value);
  closeComposer(true);
  renderCard(editIsBase ? (BASE.find(x => x.id === editId) || p) : p);
});

document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (paySheet.classList.contains("open")) closePay();
  else if (moveSheet.classList.contains("open")) closeMove();
  else if (composer.classList.contains("open")) closeComposer(false);
  else if (sheet.classList.contains("open")) closePass();
});

search.addEventListener("input", () => {
  render(search.value);
  renderTxSearch(search.value);
});

const txSearchBox = document.getElementById("txSearch");
if (txSearchBox) {
  txSearchBox.addEventListener("click", e => {
    const hit = e.target.closest("[data-txcard]");
    if (hit) openPass(hit.dataset.txcard);
  });
}

/* filtri rapidi per banca o tipo nella ricerca CardArt */
document.addEventListener("click", e => {
  const chip = e.target.closest("[data-cardart-chip]");
  if (!chip) return;
  const wrap = chip.closest(".cardart-chips");
  const input = wrap ? document.getElementById(wrap.dataset.for) : null;
  if (!input) return;
  input.value = chip.getAttribute("data-cardart-chip") || "";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.focus();
});

/* ---------- swipe da sinistra a destra: chiude il pannello aperto ---------- */
let backSwipe = null;

function backPanel() {
  if (paySheet.classList.contains("open")) return "";
  if (moveSheet.classList.contains("open")) return "move";
  if (manage.classList.contains("open")) return "manage";
  if (settings.classList.contains("open")) return "settings";
  if (composer.classList.contains("open")) return "composer";
  if (sheet.classList.contains("open")) return "sheet";
  return "";
}

function closeBackPanel(name) {
  if (name === "move") closeMove();
  else if (name === "manage") closeManage();
  else if (name === "settings") closeSettings();
  else if (name === "composer") closeComposer(false);
  else if (name === "sheet") closePass();
}

function backStart(e) {
  if (e.touches.length !== 1) return;
  const panel = backPanel();
  if (!panel) return;
  const t = e.touches[0];
  if (t.clientX > 44) return;
  backSwipe = { panel: panel, x: t.clientX, y: t.clientY, active: false, done: false };
}

function backMove(e) {
  const d = backSwipe;
  if (!d || d.done) return;
  const t = e.touches[0];
  if (!t) return;
  const dx = t.clientX - d.x;
  const dy = t.clientY - d.y;
  if (!d.active) {
    if (Math.abs(dy) > 50) { backSwipe = null; return; }
    if (dx > 12 && dx > Math.abs(dy) * 1.2) d.active = true;
    else return;
  }
  if (e.cancelable) e.preventDefault();
  if (dx > 70) {
    d.done = true;
    closeBackPanel(d.panel);
    backSwipe = null;
  }
}

function backEnd() { backSwipe = null; }

document.addEventListener("touchstart", backStart, { capture: true, passive: true });
document.addEventListener("touchmove", backMove, { capture: true, passive: false });
document.addEventListener("touchend", backEnd, true);
document.addEventListener("touchcancel", backEnd, true);

function setSectionMenu(open) {
  if (!sectionMenu || !sectionBtn || !sectionPop) return;
  sectionMenu.classList.toggle("open", open);
  sectionBtn.setAttribute("aria-expanded", String(open));
  sectionPop.setAttribute("aria-hidden", String(!open));
}

function chooseSection(btn) {
  cardFilter = btn.dataset.filter || "all";
  sectionPop.querySelectorAll("[data-filter]").forEach(b => {
    const on = b === btn;
    b.classList.toggle("on", on);
    b.setAttribute("aria-selected", String(on));
  });
  if (sectionLabel) sectionLabel.textContent = FILTER_LABELS[cardFilter] || FILTER_LABELS.all;
  if (cardsScroll) cardsScroll.scrollTop = 0;
  render(search.value);
  setSectionMenu(false);
}

if (sectionBtn) {
  sectionBtn.addEventListener("click", e => {
    e.stopPropagation();
    setSectionMenu(!(sectionMenu && sectionMenu.classList.contains("open")));
  });
}
if (sectionPop) {
  sectionPop.addEventListener("click", e => {
    const btn = e.target.closest("[data-filter]");
    if (btn) chooseSection(btn);
  });
}
document.addEventListener("click", e => {
  if (sectionMenu && sectionMenu.classList.contains("open") && !sectionMenu.contains(e.target)) setSectionMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && sectionMenu && sectionMenu.classList.contains("open")) {
    setSectionMenu(false);
    if (sectionBtn) sectionBtn.focus();
  }
});

/* ---------- fondi e movimenti ---------- */
let moveMode = "in";
let moveCard = null;
const OUT_CATS = ["Spesa", "Casa", "Trasporti", "Salute", "Svago", "Viaggi", "Bonifico", "Altro"];
const IN_CATS = ["Stipendio", "Pensione", "Rendita", "Dividendi", "Interessi", "Affitto incassato", "Rimborso", "Regalo", "Altro"];
const CATS = OUT_CATS;
const catOptions = (sel, kind) => (kind === "in" ? IN_CATS : OUT_CATS)
  .map(c => `<option${c === sel ? " selected" : ""}>${c}</option>`).join("");

function openMove(mode, id) {
  const p = allPasses().find(x => x.id === id);
  if (!p) return;
  closePay();
  moveMode = mode;
  editTxId = null;
  moveCard = id;
  const w = ensureWallet(p);
  const last4 = last4Of(p);

  const walletLabel = x => {
    const l4 = last4Of(x);
    return `${esc(x.org || x.title || "Carta")}${l4 ? " · •••• " + esc(l4) : ""} — ${euro(ensureWallet(x).balance)}`;
  };
  const pickable = allPasses().filter(x => isWallet(x));
  mCardField.hidden = !(mode === "in" && pickable.length > 1);
  mCard.innerHTML = pickable.map(x =>
    `<option value="${esc(x.id)}">${walletLabel(x)}</option>`
  ).join("");
  mCard.value = id;

  moveTag.textContent = last4 ? "•••• " + last4 : "Carta";
  moveTitle.textContent = mode === "in" ? "Aggiungi fondi" : "Invia fondi";
  moveSub.textContent = mode === "in"
    ? `Il saldo della carta aumenta subito. Saldo attuale: ${euro(w.balance)}.`
    : `Trasferisci fondi a un'altra carta o a un conto esterno. Disponibile: ${euro(w.balance)}.`;
  mSubmit.textContent = mode === "in" ? "Aggiungi fondi" : "Invia fondi";
  mSubmit.disabled = false;
  mErr.hidden = true;
  mToField.hidden = mode !== "out";
  mExt.hidden = true;
  mName.value = "";
  mIban.value = "";
  mCat.innerHTML = catOptions(mode === "in" ? "Altro" : "Bonifico", mode === "in" ? "in" : "out");
  mNote.value = "";
  mAmount.value = "";
  mAmount.placeholder = "0,00";
  mAmount.maxLength = 14;
  mAmount.previousElementSibling.textContent = "Importo";
  mNote.closest("label").hidden = false;

  const others = allPasses().filter(x => isWallet(x) && x.id !== id);
  mTo.innerHTML = others.map(x =>
    `<option value="${esc(x.id)}">${walletLabel(x)}</option>`
  ).join("") +
    contacts.map(c => `<option value="c:${esc(c.id)}">${esc(c.name)} · ${esc(c.iban.replace(/\s/g, "").slice(-4))}</option>`).join("") +
    `<option value="__ext">Conto esterno · IBAN</option>`;

  mHint.textContent = "Saldo e movimenti restano salvati su questo dispositivo.";
  moveSheet.classList.add("open");
  moveSheet.setAttribute("aria-hidden", "false");
  moveSheet.scrollTop = 0;
  lockScroll();
  setTimeout(() => mAmount.focus(), 320);
}

mTo.addEventListener("change", () => { mExt.hidden = mTo.value !== "__ext"; });

mCard.addEventListener("change", () => {
  const p = allPasses().find(x => x.id === mCard.value);
  if (!p) return;
  moveCard = p.id;
  const w = ensureWallet(p);
  const last4 = last4Of(p);
  moveTag.textContent = last4 ? "•••• " + last4 : "Carta";
  moveSub.textContent = `Il saldo della carta aumenta subito. Saldo attuale: ${euro(w.balance)}.`;
});

function closeMove() {
  if (!moveSheet.classList.contains("open")) return;
  if (moveSheet.contains(document.activeElement)) document.activeElement.blur();
  moveSheet.classList.remove("open");
  moveSheet.setAttribute("aria-hidden", "true");
  lockScroll();
}

moveForm.addEventListener("submit", e => {
  e.preventDefault();
  mErr.hidden = true;

  const targetId = moveMode === "in" && mCard.value ? mCard.value : moveCard;
  const p = allPasses().find(x => x.id === targetId);
  if (!p) { closeMove(); return; }

  const w = ensureWallet(p);
  const amount = parseAmount(mAmount.value);
  const cat = mCat.value || "Altro";
  const note = mNote.value.trim();

  if (!amount || amount <= 0) {
    mErr.textContent = "Inserisci un importo valido, ad esempio 25,00.";
    mErr.hidden = false;
    mAmount.focus();
    return;
  }

  if (moveMode === "edit") {
    const t = w.tx.find(x => x.id === editTxId);
    if (!t) { closeMove(); return; }
    const delta = t.type === "out" ? t.amount - amount : amount - t.amount;
    if (w.balance + delta < 0) {
      mErr.textContent = "Saldo insufficiente per questo importo.";
      mErr.hidden = false;
      return;
    }
    w.balance += delta;
    t.amount = amount;
    t.cat = cat;
    t.title = note || t.title;
    t.note = t.title;
    saveCustom();
    editTxId = null;
    closeMove();
    renderCard(p);
    toast("Movimento aggiornato");
    return;
  }

  if (moveMode === "in") {
    w.balance += amount;
    w.tx.unshift({ id: uid(), type: "in", title: note || "Somma aggiunta", date: new Date().toISOString(), amount, note, cat });
  } else {
    if (amount > w.balance) {
      mErr.textContent = "Saldo insufficiente: disponibile " + euro(w.balance) + ".";
      mErr.hidden = false;
      return;
    }
    const contact = mTo.value.indexOf("c:") === 0 ? contacts.find(c => c.id === mTo.value.slice(2)) : null;
    if (mTo.value === "__ext" || contact) {
      const name = contact ? contact.name : mName.value.trim();
      const iban = contact ? contact.iban : mIban.value.replace(/\s+/g, " ").trim();
      if (!name) { mErr.textContent = "Scrivi il nome del destinatario."; mErr.hidden = false; mName.focus(); return; }
      if (iban.replace(/\s/g, "").length < 8) { mErr.textContent = "Scrivi un IBAN o un conto valido."; mErr.hidden = false; mIban.focus(); return; }
      w.balance -= amount;
      w.tx.unshift({ id: uid(), type: "out", title: note || "Bonifico a " + name, date: new Date().toISOString(), amount, note, cat, ext: name + " · " + iban });
    } else {
      const to = allPasses().find(x => x.id === mTo.value && x.id !== p.id);
      if (!to) { mErr.textContent = "Scegli la carta di destinazione."; mErr.hidden = false; return; }
      const tw = ensureWallet(to);
      const src4 = last4Of(p), dst4 = last4Of(to);
      w.balance -= amount;
      w.tx.unshift({ id: uid(), type: "out", title: note || ("Invio a •••• " + dst4), date: new Date().toISOString(), amount, note, cat });
      tw.balance += amount;
      tw.tx.unshift({ id: uid(), type: "in", title: note || ("Ricevuto da •••• " + src4), date: new Date().toISOString(), amount, note, cat });
    }
  }

  saveCustom();
  notifyLowBalance(p);
  closeMove();
  if (openId === p.id) renderCard(p);
});

moveBack.addEventListener("click", closeMove);

/* ---------- carta contactless ---------- */
const payNfc = document.getElementById("payNfc");
const payHint = document.getElementById("payHint");
const payDone = document.getElementById("payDone");
const payDoneId = document.getElementById("payDoneId");

function openPay(id) {
  const p = allPasses().find(x => x.id === id);
  if (!p) return;
  if (isFrozen(p)) { toast("Carta congelata: sbloccala per pagare."); return; }
  if (payPendingAmount) {
    payDrafts[id] = Object.assign({}, payDraftOf(id), { amount: payPendingAmount });
    savePayDrafts();
    payPendingAmount = null;
    updatePayPendingBanner();
  }
  payCard = id;
  paySheet.classList.remove("key");
  const heroCard = document.getElementById("payCard");
  const heroLabel = document.getElementById("payCardLabel");
  const image = rasterImageData(p.image);
  heroCard.style.backgroundImage = image ? `url('${image}')` : "";
  heroLabel.textContent = "";
  heroLabel.hidden = true;
  payNfc.hidden = false;
  payNfc.disabled = false;
  payNfc.classList.remove("busy", "done");
  payNfc.setAttribute("aria-label", "Tocca il cerchio per pagare");
  payHint.hidden = false;
  payHint.textContent = "Avvicina il dispositivo al lettore";
  payDone.hidden = true;
  payDone.classList.remove("in");
  payDone.querySelector(".pay-done-label").textContent = "Fatto";
  payDoneId.hidden = true;
  payDoneId.textContent = "";
  clearPayTimers();
  payBusy = false;
  payErr.hidden = true;
  paySheet.style.transition = "";
  paySheet.style.transform = "";
  paySheet.style.opacity = "";
  paySheet.classList.add("open");
  paySheet.setAttribute("aria-hidden", "false");
  lockScroll();
  armTilt();
}

/* chiave: nessun giroscopio, sola lettura NFC simulata */
function openAccess(id) {
  const p = allPasses().find(x => x.id === id);
  if (!isKey(p)) return;
  payCard = id;
  paySheet.classList.add("key");
  const heroCard = document.getElementById("payCard");
  const heroLabel = document.getElementById("payCardLabel");
  const image = rasterImageData(p.image);
  heroCard.style.backgroundImage = image ? `url('${image}')` : "";
  heroLabel.textContent = "";
  heroLabel.hidden = true;
  payNfc.hidden = false;
  payNfc.disabled = true;
  payNfc.classList.remove("busy", "done");
  payNfc.setAttribute("aria-label", "Attendo lettura dell'nfc");
  payHint.hidden = false;
  payHint.textContent = "Attendo lettura dell'nfc";
  payDone.hidden = true;
  payDone.classList.remove("in");
  payDone.querySelector(".pay-done-label").textContent = "Accesso autorizzato";
  payDoneId.hidden = true;
  payDoneId.textContent = "";
  payErr.hidden = true;
  clearPayTimers();
  payBusy = true;
  paySheet.style.transition = "";
  paySheet.style.transform = "";
  paySheet.style.opacity = "";
  paySheet.classList.add("open");
  paySheet.setAttribute("aria-hidden", "false");
  lockScroll();
  payLater(() => {
    payNfc.classList.add("done");
    payHint.hidden = true;
    payDone.hidden = false;
    void payDone.offsetWidth;
    payDone.classList.add("in");
    payLater(() => {
      if (!paySheet.classList.contains("open")) return;
      paySheet.style.transition = "transform .34s cubic-bezier(.32,.72,0,1), opacity .34s ease";
      paySheet.style.transform = "translateY(100%)";
      paySheet.style.opacity = "0";
      payLater(closePay, 200);
    }, 1800);
  }, 1600);
}

function updatePayPendingBanner() {
  let el = document.getElementById("payPendingBanner");
  if (!payPendingAmount) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement("div");
    el.id = "payPendingBanner";
    el.style.cssText = "margin:12px 0;padding:12px;background:rgba(0,145,255,.15);border:1px solid rgba(0,145,255,.4);border-radius:12px;color:#e6f2ff;";
    const main = document.querySelector("main");
    const scrollBox = document.getElementById("cardsScroll");
    if (main) main.insertBefore(el, scrollBox || main.querySelector(".list"));
  }
  el.innerHTML = "";
  const title = document.createElement("p");
  title.style.cssText = "margin:0 0 8px;font-size:14px;";
  title.textContent = "Importo " + payPendingAmount + " — scegli la carta con cui pagare:";
  el.appendChild(title);
  const cards = allPasses().filter(p => isWallet(p) && !isFrozen(p));
  const list = document.createElement("div");
  list.style.cssText = "display:flex;flex-direction:column;gap:6px;";
  cards.forEach(p => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.style.cssText = "text-align:left;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.08);color:#fff;font-size:15px;cursor:pointer;";
    btn.textContent = (p.title || "Carta") + "  •••• " + last4Of(p);
    btn.addEventListener("click", () => { openPayGuarded(p.id); });
    list.appendChild(btn);
  });
  el.appendChild(list);
  if (!cards.length) {
    const none = document.createElement("p");
    none.textContent = "Nessuna carta disponibile.";
    none.style.cssText = "margin:8px 0 0;font-size:14px;color:#ff9f0a;";
    el.appendChild(none);
  }
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.textContent = "Annulla";
  cancel.style.cssText = "margin-top:8px;background:transparent;border:none;color:#0a84ff;font-size:14px;cursor:pointer;padding:0;";
  cancel.addEventListener("click", () => {
    payPendingAmount = null;
    updatePayPendingBanner();
    toast("Selezione annullata.");
  });
  el.appendChild(cancel);
}

function closePayCardPicker() {
  const el = document.getElementById("payCardPicker");
  if (el) el.remove();
}

function showPayCardPicker() {
  closePayCardPicker();
  const cards = allPasses().filter(p => isWallet(p) && !isFrozen(p));
  if (!cards.length) { toast("Nessuna carta disponibile."); payPendingAmount = null; updatePayPendingBanner(); return; }
  const overlay = document.createElement("div");
  overlay.id = "payCardPicker";
  overlay.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:20px;";
  const box = document.createElement("div");
  box.style.cssText = "width:100%;max-width:360px;background:#1c1c1e;border-radius:18px;padding:18px;color:#fff;box-shadow:0 20px 60px rgba(0,0,0,.5);";
  const title = document.createElement("h3");
  title.textContent = "Scegli la carta con cui pagare";
  title.style.cssText = "margin:0 0 6px;font-size:18px;font-weight:600;";
  const sub = document.createElement("p");
  sub.textContent = "Importo " + payPendingAmount;
  sub.style.cssText = "margin:0 0 14px;color:#a1a1a6;font-size:14px;";
  const list = document.createElement("div");
  list.style.cssText = "display:flex;flex-direction:column;gap:8px;";
  cards.forEach(p => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.style.cssText = "text-align:left;padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#fff;font-size:15px;cursor:pointer;";
    btn.textContent = (p.title || "Carta") + "  •••• " + last4Of(p);
    btn.addEventListener("click", () => {
      const id = p.id;
      closePayCardPicker();
      openPayGuarded(id);
    });
    list.appendChild(btn);
  });
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.textContent = "Annulla";
  cancel.style.cssText = "margin-top:12px;width:100%;padding:10px;border-radius:12px;border:none;background:transparent;color:#0a84ff;font-size:15px;cursor:pointer;";
  cancel.addEventListener("click", () => {
    payPendingAmount = null;
    updatePayPendingBanner();
    closePayCardPicker();
    toast("Selezione annullata.");
  });
  box.appendChild(title);
  box.appendChild(sub);
  box.appendChild(list);
  box.appendChild(cancel);
  overlay.appendChild(box);
  overlay.addEventListener("click", e => {
    if (e.target === overlay) {
      payPendingAmount = null;
      updatePayPendingBanner();
      closePayCardPicker();
    }
  });
  document.body.appendChild(overlay);
}

function syncCardsToNative() {
  try {
    const cards = allPasses().filter(p => isWallet(p)).map(p => ({ id: p.id, title: p.title || "Carta" }));
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.cards) {
      window.webkit.messageHandlers.cards.postMessage(JSON.stringify(cards));
    }
  } catch (e) {}
}

function shortcutPay(amount, cardId) {
  const a = String(amount == null ? "" : amount).trim();
  if (!a) { toast("Importo non valido."); return; }
  try { if (paySheet.classList.contains("open")) closePay(); } catch (e) {}
  try { if (sheet.classList.contains("open")) closePass(); } catch (e) {}
  payPendingAmount = a.replace(".", ",");
  updatePayPendingBanner();
  const cid = String(cardId == null ? "" : cardId).trim();
  if (cid && cid !== "__every__") {
    const p = allPasses().find(x => x.id === cid && isWallet(x) && !isFrozen(x));
    if (p) { openPayGuarded(p.id); return; }
  }
}
window.shortcutPay = shortcutPay;


function closePay() {
  if (!paySheet.classList.contains("open")) return;
  paySheet.classList.remove("key");
  disarmTilt();
  clearPayTimers();
  payBusy = false;
  payNfc.disabled = false;
  payNfc.classList.remove("busy", "done");
  paySheet.classList.remove("open");
  paySheet.setAttribute("aria-hidden", "true");
  paySheet.style.transition = "";
  paySheet.style.transform = "";
  paySheet.style.opacity = "";
  payDrag = null;
  lockScroll();
  const p = allPasses().find(x => x.id === payCard);
  if (openId && p && openId === p.id) renderCard(p);
}

/* chiusura con scorrimento verso il basso */
paySheet.addEventListener("touchstart", e => {
  if (e.touches.length !== 1 || paySheet.scrollTop > 0) return;
  payDrag = { y: e.touches[0].clientY, dy: 0, active: false };
}, { passive: true });

paySheet.addEventListener("touchmove", e => {
  if (!payDrag) return;
  const dy = e.touches[0].clientY - payDrag.y;
  if (!payDrag.active) {
    if (dy < -6) { payDrag = null; return; }
    if (dy < 8 || paySheet.scrollTop > 0) return;
    payDrag.active = true;
    paySheet.style.transition = "none";
  }
  if (paySheet.scrollTop > 0) return;
  payDrag.dy = Math.max(0, dy);
  e.preventDefault();
  paySheet.style.transform = "translateY(" + payDrag.dy + "px)";
  paySheet.style.opacity = String(Math.max(0.4, 1 - payDrag.dy / 480));
}, { passive: false });

function endPayDrag() {
  if (!payDrag) return;
  const dy = payDrag.dy;
  const moved = payDrag.active;
  payDrag = null;
  if (!moved) return;
  paySheet.style.transition = "transform .34s cubic-bezier(.32,.72,0,1), opacity .34s ease";
  if (dy > 90) {
    paySheet.style.transform = "translateY(100%)";
    paySheet.style.opacity = "0";
    setTimeout(closePay, 200);
  } else {
    paySheet.style.transform = "";
    paySheet.style.opacity = "";
  }
}

paySheet.addEventListener("touchend", endPayDrag);
paySheet.addEventListener("touchcancel", endPayDrag);

/* ---------- suono di conferma: campana Apple Pay ---------- */
let audioCtx = null;
let paySound = null;
let paySoundTried = false;

/*
 * Il file si suona con Web Audio, non con un tag audio:
 * così iOS non mostra il player nella Dynamic Island e sulla schermata di blocco.
 */
function loadPaySound() {
  if (paySoundTried) return;
  paySoundTried = true;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  try {
    if (!audioCtx) audioCtx = new Ctx();
    fetch("assets/pay.m4a")
      .then(r => { if (!r.ok) throw new Error("http " + r.status); return r.arrayBuffer(); })
      .then(buf => audioCtx.decodeAudioData(buf))
      .then(decoded => { paySound = decoded; })
      .catch(() => { paySound = null; });
  } catch (err) { paySound = null; }
}

/* il file assets/pay.m4a è la sorgente; se manca, resta la campana sintetizzata */
function playPaySound() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (Ctx) {
    try {
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      if (paySound) {
        const src = audioCtx.createBufferSource();
        const gain = audioCtx.createGain();
        gain.gain.value = 0.95;
        src.buffer = paySound;
        src.connect(gain);
        gain.connect(audioCtx.destination);
        src.start();
        return;
      }
      loadPaySound();
    } catch (err) {}
  }
  playPayChime();
}

/* prepara il file al primo tocco: al pagamento è già pronto e non serve un gesto in più */
document.addEventListener("pointerdown", loadPaySound, { once: true });

function playPayChime() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  try {
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const t0 = audioCtx.currentTime + 0.02;
    const master = audioCtx.createGain();
    master.gain.value = 0.14;
    master.connect(audioCtx.destination);

    const note = (freq, start, dur, gain) => {
      const o = audioCtx.createOscillator();
      const o2 = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      const g2 = audioCtx.createGain();
      o.type = "sine";
      o.frequency.value = freq;
      o2.type = "sine";
      o2.frequency.value = freq * 2;
      g2.gain.value = 0.16;
      g.gain.setValueAtTime(0, t0 + start);
      g.gain.linearRampToValueAtTime(gain, t0 + start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dur);
      o.connect(g);
      o2.connect(g2);
      g2.connect(g);
      g.connect(master);
      o.start(t0 + start);
      o2.start(t0 + start);
      o.stop(t0 + start + dur + 0.05);
      o2.stop(t0 + start + dur + 0.05);
    };

    note(1046.5, 0, 0.2, 0.7);
    note(1568.0, 0.12, 0.52, 1);
  } catch (err) {}
}

const payErr = document.getElementById("payErr");

function confirmPay() {
  if (payBusy) return;
  const p = allPasses().find(x => x.id === payCard);
  if (!p) return;
  const draft = payDraftOf(p.id);
  const amount = parseAmount(draft.amount || "");
  const cat = draft.cat || "Spesa";
  const w = ensureWallet(p);
  if (!amount || amount <= 0) {
    payErr.textContent = "Inserisci l'importo nella carta.";
    payErr.hidden = false;
    setTimeout(() => {
      closePay();
      const field = sheetBody.querySelector("#payAmount");
      if (field) field.focus();
      toast("Inserisci l'importo nella carta.");
    }, 900);
    return;
  }
  if (amount > w.balance) {
    payErr.textContent = "Saldo insufficiente: disponibile " + euro(w.balance) + ".";
    payErr.hidden = false;
    notify("Fondi insufficienti", `Disponibile ${euro(w.balance)}, richiesto ${euro(amount)}.`);
    return;
  }
  const cfg = cfgOf(p.id);
  const today = new Date().toDateString();
  const spentToday = w.tx.reduce((s, t) => {
    const d = new Date(t.date);
    return s + (t.type === "out" && !Number.isNaN(d.getTime()) && d.toDateString() === today ? t.amount : 0);
  }, 0);
  if (cfg.daily && spentToday + amount > cfg.daily) {
    payErr.textContent = "Limite giornaliero superato: restano " + euro(Math.max(0, cfg.daily - spentToday)) + ".";
    payErr.hidden = false;
    return;
  }
  if (p.virtual && p.limit) {
    const mk = monthKey(new Date());
    const spentMonth = w.tx.reduce((s, t) => {
      const d = new Date(t.date);
      return s + (t.type === "out" && !Number.isNaN(d.getTime()) && monthKey(d) === mk ? t.amount : 0);
    }, 0);
    if (spentMonth + amount > p.limit) {
      payErr.textContent = "Limite della carta virtuale superato: restano " + euro(Math.max(0, p.limit - spentMonth)) + ".";
      payErr.hidden = false;
      return;
    }
  }
  payErr.hidden = true;
  startPayFlow(p, amount, cat, draft);
}

payNfc.addEventListener("click", () => {
  if (paySheet.classList.contains("key")) return;
  confirmPay();
});

/* ---------- pagamento contactless ---------- */
let tiltListening = false;
let tiltAsked = false;
let tiltActive = false;
let tiltDenied = false;
let tiltEventSeen = false;
let tiltSince = 0;
let tiltArmedAt = 0;
let tiltBaseBeta = null;
let tiltBaseGamma = null;
let tiltConfirmTimer = 0;

function clearTiltConfirm() {
  clearTimeout(tiltConfirmTimer);
  tiltConfirmTimer = 0;
}

const TILT_KEY = "private.tilt.v1";

/* se il permesso è già stato dato in passato, ascolta subito: se iOS lo ricorda,
   i dati arrivano senza mostrare nulla */
try {
  if (localStorage.getItem(TILT_KEY) === "granted") attachTiltListener();
} catch (err) {}

function saveTiltState(state) {
  try { localStorage.setItem(TILT_KEY, state); } catch (err) {}
}

function primeTilt() {
  if (tiltActive || tiltAsked || tiltDenied) return;
  if (typeof window.DeviceOrientationEvent === "undefined") return;
  const DOE = window.DeviceOrientationEvent;
  /* iOS: la richiesta va fatta dentro un gesto. Se il permesso è ancora ricordato,
     iOS risponde "granted" senza mostrare nulla; se lo ha dimenticato, chiede una volta. */
  if (typeof DOE.requestPermission !== "function") {
    tiltActive = true;
    attachTiltListener();
    return;
  }
  tiltAsked = true;
  let ask;
  try { ask = DOE.requestPermission(); } catch (err) { tiltDenied = true; return; }
  Promise.resolve(ask).then(res => {
    if (res === "granted") {
      tiltActive = true;
      saveTiltState("granted");
      attachTiltListener();
      if (paySheet.classList.contains("open")) armTiltGesture();
    } else {
      tiltDenied = true;
    }
  }).catch(() => { tiltDenied = true; });
}

/* il primo gesto sulla pagina riaggancia il sensore, senza testi visibili */
["pointerdown", "touchstart", "click"].forEach(type => {
  document.addEventListener(type, primeTilt, { capture: true, once: true, passive: true });
});

function armTilt() {
  if (typeof window.DeviceOrientationEvent === "undefined") return;
  if (tiltActive || tiltEventSeen) {
    tiltActive = true;
    attachTiltListener();
    armTiltGesture();
    return;
  }
  primeTilt();
}

/* un solo listener per tutta la pagina: resta attivo anche tra un pagamento e l'altro */
function attachTiltListener() {
  if (tiltListening) return;
  tiltListening = true;
  window.addEventListener("deviceorientation", onTilt, true);
}

/* a ogni apertura si azzera solo il gesto, non il sensore */
function armTiltGesture() {
  tiltSince = 0;
  /* l'inclinazione di partenza si registra dopo l'apertura della scheda */
  tiltBaseBeta = null;
  tiltBaseGamma = null;
  clearTiltConfirm();
  tiltArmedAt = Date.now() + 500;
}

function disarmTilt() {
  /* il listener resta attivo: onTilt ignora gli eventi a scheda chiusa */
  tiltSince = 0;
  tiltBaseBeta = null;
  tiltBaseGamma = null;
  clearTiltConfirm();
  tiltArmedAt = 0;
}

function onTilt(e) {
  tiltEventSeen = true;
  tiltActive = true;
  handleCardOrientation(e);
  if (!paySheet.classList.contains("open") || payBusy) return;
  if (paySheet.classList.contains("key")) return;
  /* alcuni browser mandano un primo evento con beta nullo */
  if (typeof e.beta !== "number" || e.beta === null) return;
  const beta = e.beta;
  if (!Number.isFinite(beta)) return;
  const gamma = typeof e.gamma === "number" && Number.isFinite(e.gamma) ? e.gamma : 0;
  const now = Date.now();
  if (now < tiltArmedAt) return;

  /* ricorda l'inclinazione di partenza: il telefono fermo non deve pagare */
  if (tiltBaseBeta === null) {
    tiltBaseBeta = beta;
    tiltBaseGamma = gamma;
    return;
  }
  /* conta solo l'inclinazione verso il basso: il bordo alto scende di 30 gradi */
  const tiltedDown = (tiltBaseBeta - beta) >= 30;
  if (!tiltedDown) { clearTiltConfirm(); return; }
  /* resta inclinato per un attimo: allora paga */
  if (tiltConfirmTimer) return;
  tiltConfirmTimer = setTimeout(() => {
    tiltConfirmTimer = 0;
    if (!paySheet.classList.contains("open") || payBusy) return;
    tiltBaseBeta = null;
    tiltBaseGamma = null;
    tiltArmedAt = Date.now() + 1200;
    confirmPay();
  }, 350);
}

/* ---------- piega orizzontale della carta aperta ---------- */
let cardTiltEl = null;
let cardTiltReadyAt = 0;

function resetCardTilt() {
  if (cardTiltEl) {
    cardTiltEl.style.transform = "";
    cardTiltEl.style.removeProperty("--mx");
    cardTiltEl.style.removeProperty("--my");
    cardTiltEl = null;
  }
  cardTiltReadyAt = 0;
}

/* solo la rotazione orizzontale (gamma): la carta si piega a destra o a sinistra */
function handleCardOrientation(e) {
  if (!sheet.classList.contains("open") || paySheet.classList.contains("open")) return;
  if (!cardTiltReadyAt || Date.now() < cardTiltReadyAt) return;
  if (typeof e.gamma !== "number" || !Number.isFinite(e.gamma)) return;
  const el = sheetBody.querySelector(".card-tilt, .pass.big");
  if (!el) return;
  if (el !== cardTiltEl) {
    if (cardTiltEl) {
      cardTiltEl.style.transform = "";
      cardTiltEl.style.removeProperty("--mx");
      cardTiltEl.style.removeProperty("--my");
    }
    cardTiltEl = el;
  }
  const g = Math.max(-35, Math.min(35, e.gamma));
  const ry = (g / 35) * 7;
  const isPass = el.classList.contains("pass");
  el.style.transform = (isPass ? "perspective(900px) " : "") + "rotateY(" + ry.toFixed(2) + "deg)";
  el.style.setProperty("--mx", (50 + (g / 35) * 26).toFixed(1) + "%");
  el.style.setProperty("--my", "24%");
}

let payBusy = false;
let payTimers = [];

function clearPayTimers() {
  payTimers.forEach(clearTimeout);
  payTimers = [];
}

function payLater(fn, ms) {
  payTimers.push(setTimeout(fn, ms));
}

/* flusso del PoC Apple Pay: tokenizzazione, preparazione, autorizzazione, esito */
function startPayFlow(p, amount, cat, draft) {
  payBusy = true;
  payNfc.classList.add("busy");
  payNfc.disabled = true;
  payHint.hidden = false;
  payHint.textContent = "Tokenizzazione carta...";
  payLater(() => { payHint.textContent = "Carta tokenizzata · •••• " + last4Of(p); }, 600);
  payLater(() => { payHint.textContent = "Autorizzazione..."; }, 1050);
  payLater(() => {
    const w = ensureWallet(p);
    const txId = uid();
    w.balance -= amount;
    w.tx.unshift({
      id: txId, type: "out",
      title: "Pagamento contactless",
      date: new Date().toISOString(),
      amount, cat
    });
    payDrafts[p.id] = Object.assign({}, draft, { amount: "" });
    savePayDrafts();
    saveCustom();
    playPaySound();
    payNfc.classList.add("done");
    payHint.hidden = true;
    payDone.querySelector(".pay-done-label").textContent = "Fatto";
    payDoneId.textContent = "ID " + txId.slice(-8).toUpperCase();
    payDoneId.hidden = false;
    payDone.hidden = false;
    void payDone.offsetWidth;
    payDone.classList.add("in");
    notify("Pagamento effettuato", `${euro(amount)} · ${p.title || "Carta"}`);
    notifyLowBalance(p);
    /* payBusy resta true finché il pannello non è chiuso: evita un secondo pagamento fantasma */
    /* chiusura automatica con la stessa animazione della chiusura manuale */
    payLater(() => {
      if (!paySheet.classList.contains("open")) return;
      paySheet.style.transition = "transform .34s cubic-bezier(.32,.72,0,1), opacity .34s ease";
      paySheet.style.transform = "translateY(100%)";
      paySheet.style.opacity = "0";
      payLater(closePay, 200);
    }, 1800);
  }, 1700);
}

window.addEventListener("resize", () => {
  if (sheet.classList.contains("open")) fitAmount(sheetBody.querySelector(".wamount"));
});

/* ---------- dati carta, filtri, valuta ---------- */
let attachTx = null;

sheetBody.addEventListener("change", e => {
  if (e.target.id === "payCat") {
    const p = allPasses().find(x => x.id === openId);
    if (!p) return;
    payDrafts[p.id] = Object.assign({}, payDraftOf(p.id), { cat: e.target.value });
    savePayDrafts();
    return;
  }
  if (e.target.id === "txPeriod") {
    txPeriod = e.target.value;
    const p = allPasses().find(x => x.id === openId);
    const y = sheet.scrollTop;
    if (p) renderCard(p);
    sheet.scrollTop = y;
    return;
  }
  if (e.target.id !== "fxSel") return;
  fxCode = e.target.value;
  try { localStorage.setItem(PICK_KEY, fxCode); } catch (err) {}
  paintFx();
});

sheetBody.addEventListener("input", e => {
  if (e.target.id === "payAmount") {
    const p = allPasses().find(x => x.id === openId);
    if (!p) return;
    payDrafts[p.id] = Object.assign({}, payDraftOf(p.id), { amount: e.target.value });
    savePayDrafts();
    return;
  }
  if (e.target.id !== "txSearch") return;
  txQuery = e.target.value;
  filterTxDom();
});

sheetBody.addEventListener("click", e => {
  const p = allPasses().find(x => x.id === openId);
  if (!p || !isWallet(p)) return;
  const w = ensureWallet(p);

  const tool = e.target.closest("[data-tool]");
  if (tool) {
    const k = tool.dataset.tool;
    if (k === "rec" || k === "budget" || k === "charts" || k === "book") openManage(p.id, k);
    else if (k === "csv") exportCsv(p);
    else if (k === "pdf") exportPdf(p);
    else if (k === "freeze") toggleFreeze(p);
    else if (k === "lost") markLost(p);
    else if (k === "virtual") createVirtual(p);
    return;
  }

  const editBtn = e.target.closest("[data-txedit]");
  if (editBtn) { openEditTx(editBtn.dataset.txedit); return; }

  const chip = e.target.closest("[data-cat]");
  if (chip) {
    const y = sheet.scrollTop;
    txFilter = chip.dataset.cat || "";
    renderCard(p);
    sheet.scrollTop = y;
    return;
  }

  const wd = e.target.closest("[data-wd]");
  if (wd) {
    const box = wd.closest(".wdata");
    if (wd.dataset.wd === "toggle") {
      const on = box.dataset.on === "1" ? "0" : "1";
      box.dataset.on = on;
      wd.textContent = on === "1" ? "Nascondi dati" : "Mostra dati";
    } else if (wd.dataset.wd === "share") {
      shareCard(p);
    } else if (wd.dataset.wd === "print") {
      printCard(p);
    } else if (wd.dataset.wd === "img") {
      cardImgTarget = p.id;
      cardImg.click();
    } else if (wd.dataset.wd === "imgdel") {
      p.image = null;
      if (p.custom) saveCustom();
      else { delete cardImages[p.id]; saveCardImages(); }
      render(search.value);
      renderCard(p);
    } else if (wd.dataset.wd === "copy") {
      const iban = p.iban || "";
      if (!iban) { wd.textContent = "Nessun IBAN"; return; }
      const done = () => { wd.textContent = "Copiato"; setTimeout(() => { wd.textContent = "Copia IBAN"; }, 900); };
      const fail = () => { wd.textContent = "Copia non riuscita"; setTimeout(() => { wd.textContent = "Copia IBAN"; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(iban).then(done, fail);
      else fail();
    }
    return;
  }

  const at = e.target.closest("[data-attach]");
  if (at) {
    attachTx = at.dataset.attach;
    document.getElementById("txFile").click();
    return;
  }

  const fx = e.target.closest("[data-wact='fx']");
  if (fx) {
    fx.textContent = "...";
    loadRates(true).finally(() => { fx.textContent = "Aggiorna"; paintFx(); });
  }
});

const txFile = document.getElementById("txFile");
const cardImg = document.getElementById("cardImg");
let cardImgTarget = null;

cardImg.addEventListener("change", async () => {
  const f = cardImg.files && cardImg.files[0];
  cardImg.value = "";
  if (!f || !cardImgTarget) return;
  const id = cardImgTarget;
  cardImgTarget = null;
  let data = null;
  try { data = await readCardImage(f, 900); } catch (e) { return; }
  if (!data) return;
  const p = allPasses().find(x => x.id === id);
  if (!p) return;
  p.image = data;
  if (p.custom) saveCustom();
  else { cardImages[id] = data; saveCardImages(); }
  render(search.value);
  if (openId === id) renderCard(p);
});
txFile.addEventListener("change", () => {
  const f = txFile.files && txFile.files[0];
  txFile.value = "";
  if (!f || !attachTx) { attachTx = null; return; }
  const targetId = attachTx;
  attachTx = null;
  const url = URL.createObjectURL(f);
  const img = new Image();
  img.onload = () => {
    const max = 1000;
    const sc = Math.min(1, max / Math.max(img.width, img.height));
    const cw = Math.round(img.width * sc), ch = Math.round(img.height * sc);
    const cropRatio = 4 / 3;
    let sw = cw, sh = ch, sx = 0, sy = 0;
    if (cw / ch > cropRatio) { sw = Math.round(ch * cropRatio); sx = Math.round((cw - sw) / 2); }
    else { sh = Math.round(cw / cropRatio); sy = Math.round((ch - sh) / 2); }
    const c = document.createElement("canvas");
    c.width = sw; c.height = sh;
    c.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    URL.revokeObjectURL(url);
    const p = allPasses().find(x => x.id === openId);
    if (!p) return;
    const w = ensureWallet(p);
    const t = w.tx.find(x => x.id === targetId);
    if (!t) return;
    t.receipt = c.toDataURL("image/jpeg", 0.72);
    try { localStorage.setItem(STORE, JSON.stringify(custom)); saveWallets(); } catch (err) {
      t.receipt = null;
      showError("Foto troppo grande per la memoria dell'app.");
    }
    renderCard(p);
  };
  img.onerror = () => { URL.revokeObjectURL(url); };
  img.src = url;
});

/* ---------- gestione carta: ricorrenze, budget, grafici, rubrica ---------- */
const manage = document.getElementById("manage");
const manageBack = document.getElementById("manageBack");
const manageBody = document.getElementById("manageBody");
const manageTabs = document.getElementById("manageTabs");
const manageTag = document.getElementById("manageTag");
const manageTitle = document.getElementById("manageTitle");
let manageCard = null;
let manageTab = "rec";
let recType = "out";
let editTxId = null;
let txQuery = "";
let txPeriod = "";

function fmtDay(s) {
  const d = new Date(s + "T09:00:00");
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("it-IT", { day: "2-digit", month: "2-digit", year: "2-digit" }).format(d);
}

function inPeriod(t) {
  if (!txPeriod) return true;
  const d = new Date(t.date);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  if (txPeriod === "month") return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  if (txPeriod === "last") {
    const p = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return d.getFullYear() === p.getFullYear() && d.getMonth() === p.getMonth();
  }
  if (txPeriod === "year") return d.getFullYear() === now.getFullYear();
  return true;
}

function openManage(id, tab) {
  const p = allPasses().find(x => x.id === id);
  if (!p) return;
  manageCard = id;
  manageTab = tab || "rec";
  manageTag.textContent = "•••• " + (last4Of(p) || "carta");
  manageTitle.textContent = p.title || "Gestione";
  renderManage();
  manage.classList.add("open");
  manage.setAttribute("aria-hidden", "false");
  manage.scrollTop = 0;
  lockScroll();
}

function closeManage() {
  manage.classList.remove("open");
  manage.setAttribute("aria-hidden", "true");
  lockScroll();
}

function renderManage() {
  const p = allPasses().find(x => x.id === manageCard);
  if (!p) { closeManage(); return; }
  manageTabs.querySelectorAll(".tab").forEach(t => {
    const on = t.dataset.mtab === manageTab;
    t.classList.toggle("on", on);
    t.setAttribute("aria-selected", String(on));
  });
  if (manageTab === "rec") manageBody.innerHTML = recMarkup(p);
  else if (manageTab === "budget") manageBody.innerHTML = budgetMarkup(p);
  else if (manageTab === "charts") {
    manageBody.innerHTML = `<h3 class="mheads">Entrate e uscite · ultimi 6 mesi</h3>
      <div class="chart-wrap"><canvas id="cTrend"></canvas></div>
      <h3 class="mheads">Spese per categoria · questo mese</h3>
      <div class="chart-wrap"><canvas id="cCats"></canvas></div>`;
    requestAnimationFrame(() => drawCharts(p));
  } else manageBody.innerHTML = bookMarkup();
}

function recMarkup(p) {
  const c = cfgOf(p.id);
  const recs = Array.isArray(c.rec) ? c.rec : [];
  return `<p class="hint">Il movimento si ripete da solo alla data scelta. Le entrate hanno le loro categorie.</p>
  <form id="recForm" novalidate>
    <div class="tabs rec-type">
      <button class="tab${recType === "out" ? " on" : ""}" type="button" data-rt="out">Uscita</button>
      <button class="tab${recType === "in" ? " on" : ""}" type="button" data-rt="in">Entrata</button>
    </div>
    <label class="field"><span>Descrizione</span><input id="r_title" placeholder="${recType === "in" ? "Stipendio" : "Affitto"}" autocomplete="off"></label>
    <div class="grid">
      <label class="field"><span>Importo</span><input id="r_amount" inputmode="decimal" placeholder="0,00" autocomplete="off"></label>
      <label class="field"><span>Giorno del mese</span><input id="r_day" inputmode="numeric" placeholder="1" autocomplete="off"></label>
    </div>
    <label class="field"><span>Categoria</span><select id="r_cat">${catOptions(recType === "in" ? "Stipendio" : "Casa", recType)}</select></label>
    <label class="field"><span>Ripetizione</span><select id="r_freq">
      <option value="monthly">Ogni mese</option>
      <option value="weekly">Ogni settimana</option>
      <option value="yearly">Ogni anno</option>
    </select></label>
    <button class="primary" type="submit">Aggiungi ricorrenza</button>
  </form>
  <div class="mlist">${recs.length ? recs.map(r => `<div class="mrow">
    <span class="micon ${r.type === "in" ? "in" : "out"}">${r.type === "in" ? "+" : "−"}</span>
    <span class="mmain"><strong>${esc(r.title || "Movimento")}</strong><em>${esc(r.cat || "Altro")} · ${r.freq === "weekly" ? "Ogni settimana" : r.freq === "yearly" ? "Ogni anno" : "Ogni mese"} · ${esc(fmtDay(r.next))}</em></span>
    <span class="mamt">${r.type === "in" ? "+" : "−"}${euro(r.amount)}</span>
    <button class="mdel" type="button" data-recdel="${esc(r.id)}" aria-label="Rimuovi">×</button>
  </div>`).join("") : '<p class="wempty">Nessuna ricorrenza. Aggiungine una qui sopra.</p>'}</div>`;
}

function budgetMarkup(p) {
  const c = cfgOf(p.id);
  const bud = c.budget || {};
  const spent = spentByCat(p);
  const rows = OUT_CATS.map(cat => {
    const b = bud[cat] || 0, s = spent[cat] || 0;
    const pct = b ? Math.min(100, Math.round(s / b * 100)) : 0;
    return `<div class="budrow">
      <div class="budtop"><span>${cat}</span><em>${euro(s)}${b ? " / " + euro(b) : ""}</em></div>
      <div class="budbar"><i style="width:${pct}%" data-over="${b && s >= b ? "1" : "0"}"></i></div>
      <input class="budin" data-bud="${cat}" inputmode="decimal" placeholder="Nessun budget" value="${b ? (b / 100).toFixed(2).replace(".", ",") : ""}" aria-label="Budget ${cat}">
    </div>`;
  }).join("");
  return `<p class="hint">Imposta una somma al mese per categoria. La barra mostra la spesa del mese in corso.</p>
  <label class="field"><span>Limite giornaliero della carta (€)</span><input id="m_daily" inputmode="decimal" placeholder="Nessun limite" value="${c.daily ? (c.daily / 100).toFixed(2).replace(".", ",") : ""}"></label>
  ${p.virtual ? `<label class="field"><span>Limite della carta virtuale (€)</span><input id="v_limit" inputmode="decimal" placeholder="500,00" value="${p.limit ? (p.limit / 100).toFixed(2).replace(".", ",") : ""}"></label>` : ""}
  <button class="primary" id="limitSave" type="button">Salva limiti</button>
  <h3 class="mheads">Budget mensile</h3>
  ${rows}
  <button class="primary" id="budSave" type="button">Salva budget</button>`;
}

function bookMarkup() {
  return `<p class="hint">Salva nome e IBAN: li trovi nel menu dei bonifici.</p>
  <form id="bookForm" novalidate>
    <label class="field"><span>Nome</span><input id="b_name" placeholder="Mario Rossi" autocomplete="off"></label>
    <label class="field"><span>IBAN o conto</span><input id="b_iban" placeholder="IT60 X054 2811 1010 0000 0123 456" autocomplete="off"></label>
    <button class="primary" type="submit">Salva contatto</button>
  </form>
  <div class="mlist">${contacts.length ? contacts.map(c => `<div class="mrow">
    <span class="micon">★</span>
    <span class="mmain"><strong>${esc(c.name)}</strong><em>${esc(c.iban)}</em></span>
    <button class="mdel" type="button" data-bookdel="${esc(c.id)}" aria-label="Rimuovi">×</button>
  </div>`).join("") : '<p class="wempty">Nessun contatto salvato.</p>'}</div>`;
}

function addRecurring() {
  const p = allPasses().find(x => x.id === manageCard);
  if (!p) return;
  const amount = parseAmount(document.getElementById("r_amount").value);
  const title = document.getElementById("r_title").value.trim();
  const cat = document.getElementById("r_cat").value;
  const freq = document.getElementById("r_freq").value;
  let day = parseInt(document.getElementById("r_day").value, 10);
  if (!amount || amount <= 0) { toast("Inserisci l'importo."); return; }
  if (!title) { toast("Inserisci la descrizione."); return; }
  if (!day || day < 1) day = 1;
  if (day > 31) day = 31;
  const c = cfgOf(p.id);
  if (!Array.isArray(c.rec)) c.rec = [];
  c.rec.push({ id: uid(), type: recType, title, amount, cat, freq, day, next: recFirst(day, freq), created: new Date().toISOString() });
  saveCfg();
  renderManage();
  toast("Ricorrenza aggiunta");
}

function addContact() {
  const name = document.getElementById("b_name").value.trim();
  const iban = document.getElementById("b_iban").value.replace(/\s+/g, " ").trim();
  if (!name) { toast("Scrivi il nome."); return; }
  if (iban.replace(/\s/g, "").length < 8) { toast("Scrivi un IBAN valido."); return; }
  contacts.push({ id: uid(), name, iban });
  saveContacts();
  renderManage();
  toast("Contatto salvato");
}

function saveBudget() {
  const p = allPasses().find(x => x.id === manageCard);
  if (!p) return;
  const c = cfgOf(p.id);
  c.budget = c.budget || {};
  manageBody.querySelectorAll("[data-bud]").forEach(inp => {
    const v = parseAmount(inp.value);
    if (v > 0) c.budget[inp.dataset.bud] = v;
    else delete c.budget[inp.dataset.bud];
  });
  saveCfg();
  const spent = spentByCat(p);
  const over = Object.keys(c.budget).filter(k => spent[k] && spent[k] >= c.budget[k]);
  renderManage();
  if (over.length) { toast("Budget superato: " + over[0]); notify("Budget superato", over.join(", ")); }
  else toast("Budget salvato");
}

function saveLimits() {
  const p = allPasses().find(x => x.id === manageCard);
  if (!p) return;
  const c = cfgOf(p.id);
  const daily = parseAmount((document.getElementById("m_daily") || {}).value || "");
  c.daily = daily > 0 ? daily : 0;
  if (p.virtual) {
    const lim = parseAmount((document.getElementById("v_limit") || {}).value || "");
    p.limit = lim > 0 ? lim : 0;
    saveCustom();
  }
  saveCfg();
  renderManage();
  toast("Limiti salvati");
}

function drawCharts(p) {
  const el = document.getElementById("cTrend");
  if (!el) return;
  const dpr = window.devicePixelRatio || 1;
  const W = Math.max(280, el.clientWidth || 320), H = 150;
  el.width = Math.round(W * dpr);
  el.height = Math.round(H * dpr);
  el.style.height = H + "px";
  const g = el.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);
  const w = ensureWallet(p);
  const now = new Date();
  const labels = [], vals = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const k = monthKey(d);
    let net = 0;
    w.tx.forEach(t => { const td = new Date(t.date); if (!Number.isNaN(td.getTime()) && monthKey(td) === k) net += (t.type === "out" ? -t.amount : t.amount); });
    labels.push(new Intl.DateTimeFormat("it-IT", { month: "short" }).format(d).replace(".", ""));
    vals.push(net);
  }
  const max = Math.max(1, ...vals.map(Math.abs));
  const bw = (W - 20) / vals.length;
  const zero = H - 30;
  const scale = (H - 54) / max;
  g.font = "10px -apple-system,Helvetica,Arial,sans-serif";
  g.textAlign = "center";
  vals.forEach((v, i) => {
    const h = Math.abs(v) * scale;
    const x = 10 + i * bw + bw * 0.18;
    g.fillStyle = v >= 0 ? "rgba(201,169,107,.9)" : "rgba(224,164,155,.9)";
    g.fillRect(x, v >= 0 ? zero - h : zero, bw * 0.64, Math.max(2, h));
    g.fillStyle = "#8E8E93";
    g.fillText(labels[i], x + bw * 0.32, H - 10);
  });
  g.strokeStyle = "rgba(255,255,255,.14)";
  g.beginPath(); g.moveTo(10, zero + 0.5); g.lineTo(W - 10, zero + 0.5); g.stroke();

  const ce = document.getElementById("cCats");
  if (!ce) return;
  const rows = Object.entries(spentByCat(p)).sort((a, b) => b[1] - a[1]).slice(0, 6);
  ce.width = Math.round(W * dpr);
  ce.height = Math.round(H * dpr);
  ce.style.height = H + "px";
  const c2 = ce.getContext("2d");
  c2.setTransform(dpr, 0, 0, dpr, 0, 0);
  c2.clearRect(0, 0, W, H);
  if (!rows.length) {
    c2.fillStyle = "#8E8E93"; c2.font = "12px -apple-system,Helvetica,Arial,sans-serif"; c2.textAlign = "center";
    c2.fillText("Nessuna spesa questo mese", W / 2, H / 2);
    return;
  }
  const maxS = rows[0][1] || 1;
  const rowH = (H - 10) / rows.length;
  c2.font = "10px -apple-system,Helvetica,Arial,sans-serif";
  rows.forEach(([cat, v], i) => {
    const y = 8 + i * rowH;
    c2.fillStyle = "#8E8E93"; c2.textAlign = "left";
    c2.fillText(cat, 2, y + 10);
    const cw = Math.max(2, (W - 120) * (v / maxS));
    c2.fillStyle = "rgba(201,169,107,.85)";
    c2.fillRect(78, y + 2, cw, 10);
    c2.fillStyle = "#EDEAE4"; c2.textAlign = "right";
    c2.fillText(euro(v), W - 2, y + 10);
  });
}

function exportCsv(p) {
  const rows = [["Data", "Tipo", "Categoria", "Descrizione", "Nota", "Importo EUR", "Esterno"]];
  [...ensureWallet(p).tx].sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(t => {
    const d = new Date(t.date);
    rows.push([
      Number.isNaN(d.getTime()) ? "" : d.toLocaleString("it-IT"),
      t.type === "out" ? "Uscita" : "Entrata",
      t.cat || "",
      t.title || "",
      t.note || "",
      (t.type === "out" ? "-" : "") + (t.amount / 100).toFixed(2).replace(".", ","),
      t.ext || ""
    ]);
  });
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(";")).join("\r\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "movimenti-" + (last4Of(p) || "carta") + ".csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  toast("CSV esportato");
}

function exportPdf(p) {
  const w = window.open("", "_blank");
  if (!w) { toast("Consenti le finestre per stampare."); return; }
  const list = [...ensureWallet(p).tx].sort((a, b) => new Date(b.date) - new Date(a.date));
  const rows = list.map(t => {
    const d = new Date(t.date);
    return `<tr><td>${Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("it-IT")}</td><td>${esc(t.cat || "")}</td><td>${esc(t.title || "")}</td><td style="text-align:right">${t.type === "out" ? "−" : "+"}${euro(t.amount)}</td></tr>`;
  }).join("");
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Movimenti</title><style>body{font-family:-apple-system,Helvetica,Arial,sans-serif;padding:28px;color:#111}h1{font:400 26px Georgia,serif;margin:0 0 6px}p{color:#555;font-size:13px}table{width:100%;border-collapse:collapse;margin-top:18px;font-size:12px}th,td{padding:8px 6px;border-bottom:1px solid #ddd;text-align:left}th{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:#777}</style></head><body onload="window.print()"><h1>${esc(p.title || "Carta")}</h1><p>Saldo ${euro(ensureWallet(p).balance)} · ${list.length} movimenti</p><table><thead><tr><th>Data</th><th>Categoria</th><th>Descrizione</th><th style="text-align:right">Importo</th></tr></thead><tbody>${rows}</tbody></table></body></html>`);
  w.document.close();
}

function createVirtual(p) {
  let digits = "4026";
  for (let i = 0; i < 12; i++) digits += Math.floor(Math.random() * 10);
  const d = new Date();
  d.setFullYear(d.getFullYear() + 3);
  const exp = String(d.getMonth() + 1).padStart(2, "0") + "/" + String(d.getFullYear()).slice(-2);
  const cvv = String(Math.floor(100 + Math.random() * 900));
  const card = {
    id: "v" + Date.now().toString(36),
    custom: true, virtual: true, theme: "platinum",
    org: "Private Virtual", title: "CARTA VIRTUALE", line: "Solo online", serial: "Usa e getta",
    tag: "Carta", holder: holderName(), meta: "Visa Virtual",
    pan: digits, exp, cvv, network: "Visa Virtual",
    limit: 50000,
    code: "•••• " + digits.slice(-4),
    wallet: { balance: 0, tx: [] },
    rows: [["Circuito", "Visa Virtual"], ["Numero", "•••• •••• •••• " + digits.slice(-4)], ["Scadenza", exp], ["Limite", "500,00 €"]],
    notes: ["Carta virtuale solo per acquisti online. Puoi eliminarla quando vuoi.", "Il numero completo resta su questo dispositivo."]
  };
  custom.unshift(card);
  saveCustom();
  render(search.value);
  renderCard(card);
  toast("Carta virtuale creata");
}

function toggleFreeze(p) {
  const c = cfgOf(p.id);
  c.frozen = !c.frozen;
  if (!c.frozen) c.lost = false;
  saveCfg();
  render(search.value);
  renderCard(p);
  toast(c.frozen ? "Carta congelata" : "Carta sbloccata");
}

function markLost(p) {
  if (!confirm("Segnare la carta come smarrita? Sarà congelata.")) return;
  const c = cfgOf(p.id);
  c.frozen = true;
  c.lost = true;
  saveCfg();
  render(search.value);
  renderCard(p);
  toast("Carta segnalata come smarrita");
}

function openEditTx(id) {
  const p = allPasses().find(x => x.id === openId);
  if (!p) return;
  const w = ensureWallet(p);
  const t = w.tx.find(x => x.id === id);
  if (!t) return;
  moveMode = "edit";
  editTxId = id;
  moveCard = p.id;
  moveTag.textContent = last4Of(p) ? "•••• " + last4Of(p) : "Carta";
  moveTitle.textContent = "Modifica movimento";
  moveSub.textContent = "Cambia importo, categoria o descrizione.";
  mSubmit.textContent = "Salva modifiche";
  mSubmit.disabled = false;
  mErr.hidden = true;
  mToField.hidden = true;
  mExt.hidden = true;
  mCat.innerHTML = catOptions(t.cat || "Altro", t.type === "in" ? "in" : "out");
  mAmount.value = (t.amount / 100).toFixed(2).replace(".", ",");
  mNote.value = t.title || "";
  mNote.closest("label").hidden = false;
  mHint.textContent = "Le modifiche restano su questo dispositivo.";
  moveSheet.classList.add("open");
  moveSheet.setAttribute("aria-hidden", "false");
  moveSheet.scrollTop = 0;
  lockScroll();
}

function filterTxDom() {
  const q = txQuery.trim().toLowerCase();
  const items = sheetBody.querySelectorAll(".txitem");
  items.forEach(item => {
    item.hidden = !!q && !item.textContent.toLowerCase().includes(q);
  });
  sheetBody.querySelectorAll(".wmonth").forEach(m => {
    m.hidden = !Array.from(m.querySelectorAll(".txitem")).some(i => !i.hidden);
  });
  sheetBody.querySelectorAll(".wyear").forEach(y => {
    let node = y.nextElementSibling, any = false;
    while (node && !node.classList.contains("wyear")) {
      if (node.querySelector && Array.from(node.querySelectorAll(".txitem")).some(i => !i.hidden)) any = true;
      node = node.nextElementSibling;
    }
    y.hidden = !any;
  });
}

manageBack.addEventListener("click", closeManage);
manage.addEventListener("click", e => {
  if (e.target === manage) { closeManage(); return; }
  const t = e.target.closest("[data-mtab]");
  if (t) { manageTab = t.dataset.mtab; renderManage(); return; }
  const rt = e.target.closest("[data-rt]");
  if (rt) {
    recType = rt.dataset.rt;
    manageBody.querySelectorAll("[data-rt]").forEach(b => b.classList.toggle("on", b === rt));
    const sel = document.getElementById("r_cat");
    if (sel) sel.innerHTML = catOptions(sel.value, recType);
    return;
  }
  const rd = e.target.closest("[data-recdel]");
  if (rd) {
    const c = cfgOf(manageCard);
    c.rec = (c.rec || []).filter(r => r.id !== rd.dataset.recdel);
    saveCfg();
    renderManage();
    toast("Ricorrenza rimossa");
    return;
  }
  const bd = e.target.closest("[data-bookdel]");
  if (bd) {
    contacts = contacts.filter(c => c.id !== bd.dataset.bookdel);
    saveContacts();
    renderManage();
    toast("Contatto rimosso");
    return;
  }
  if (e.target.id === "budSave") { saveBudget(); return; }
  if (e.target.id === "limitSave") { saveLimits(); return; }
});

manage.addEventListener("submit", e => {
  e.preventDefault();
  if (e.target.id === "recForm") { addRecurring(); return; }
  if (e.target.id === "bookForm") { addContact(); return; }
});

/* ---------- impostazioni ---------- */
const settings = document.getElementById("settings");
const settingsBtn = document.getElementById("settingsBtn");
const brandBtn = document.getElementById("brand");
const settingsBack = document.getElementById("settingsBack");

function msg(el, text, ok) {
  el.textContent = text;
  el.hidden = false;
  el.style.color = ok ? "#C9A96B" : "";
}

function paintNotify() {
  const el = document.getElementById("s_notifyState");
  if (!nativeNotifyAvailable() && !("Notification" in window)) { el.textContent = "Questo dispositivo non supporta gli avvisi."; return; }
  const perm = notifyPermission();
  if (perm === "granted") {
    el.textContent = notifyCfg.on
      ? "Avvisi attivi" + (notifyCfg.threshold ? " sotto " + euro(notifyCfg.threshold) : "") + "."
      : "Permesso concesso: premi Attiva avvisi.";
  } else if (perm === "denied") {
    el.textContent = "Avvisi bloccati: abilitali nelle impostazioni del dispositivo.";
  } else {
    el.textContent = "Premi Attiva avvisi per chiedere il permesso.";
  }
}

function cardPickerLabel(p) {
  const name = (p.org || p.title || "Carta").trim();
  const kind = p.prepaid ? "Prepagata" : (p.network || "Carta");
  return kind + " · " + name + " — " + euro(ensureWallet(p).balance);
}

function paintCardPicker() {
  const sel = document.getElementById("s_card");
  const editBtn2 = document.getElementById("s_cardEdit");
  const delBtn = document.getElementById("s_cardDel");
  const cards = BASE.filter(p => isWallet(p) && !deletedBase.has(p.id)).concat(custom.filter(isWallet));
  document.getElementById("s_cardMsg").hidden = true;
  const prev = sel.value;
  if (!cards.length) {
    sel.innerHTML = '<option value="">Nessuna carta</option>';
    sel.disabled = true;
    editBtn2.disabled = true;
    delBtn.disabled = true;
    return;
  }
  sel.disabled = false;
  editBtn2.disabled = false;
  delBtn.disabled = false;
  sel.innerHTML = cards.map(p => `<option value="${esc(p.id)}">${esc(cardPickerLabel(p))}</option>`).join("");
  if (prev && cards.some(p => p.id === prev)) sel.value = prev;
}

function openSettings() {
  document.getElementById("s_name").value = profile.name || "";
  document.getElementById("s_thr").value = notifyCfg.threshold ? (notifyCfg.threshold / 100).toFixed(2).replace(".", ",") : "";
  document.getElementById("s_nameMsg").hidden = true;
  document.getElementById("s_bkMsg").hidden = true;
  paintCardPicker();
  paintNotify();
  paintMemory();
  const bk = document.getElementById("s_bkMsg");
  if (bk) bk.hidden = true;
  const mm = document.getElementById("s_memMsg");
  if (mm) mm.hidden = true;
  settings.classList.add("open");
  settings.setAttribute("aria-hidden", "false");
  settings.scrollTop = 0;
  lockScroll();
}

function closeSettings() {
  settings.classList.remove("open");
  settings.setAttribute("aria-hidden", "true");
  lockScroll();
}

if (settingsBtn) settingsBtn.addEventListener("click", openSettings);
if (brandBtn) {
  brandBtn.addEventListener("click", openSettings);
  brandBtn.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openSettings(); } });
}
settingsBack.addEventListener("click", closeSettings);

settings.addEventListener("click", e => {
  if (e.target === settings) closeSettings();
});

const memCompactBtn = document.getElementById("s_memCompact");
if (memCompactBtn) memCompactBtn.addEventListener("click", async () => {
  const out = document.getElementById("s_memMsg");
  if (out) out.hidden = true;
  await compactStoredImages(true);
  await persistImages();
  paintMemory();
  if (out) msg(out, "Memoria compattata.", true);
});

document.getElementById("s_nameBtn").addEventListener("click", () => {
  const v = document.getElementById("s_name").value.trim();
  const out = document.getElementById("s_nameMsg");
  if (v.length < 2) { msg(out, "Scrivi il nome, almeno 2 lettere."); return; }
  profile.name = v;
  saveProfile();
  applyProfile();
  BASE.forEach(p => {
    p.holder = v;
    p.rows = (p.rows || []).map(r => (r[0] === "Intestatario" ? [r[0], v] : r));
  });
  custom = custom.map(p => (p.custom && !p.key ? { ...p, holder: v } : p));
  saveCustom();
  render(search.value);
  if (openId) { const o = allPasses().find(x => x.id === openId); if (o) renderCard(o); }
  msg(out, "Nome salvato.", true);
});

document.getElementById("s_notifyBtn").addEventListener("click", async () => {
  const out = document.getElementById("s_notifyState");
  const thr = parseAmount(document.getElementById("s_thr").value);
  if (!thr) { out.textContent = "Scrivi la soglia, ad esempio 50,00."; return; }
  notifyCfg.threshold = thr;
  if (nativeNotifyAvailable()) {
    try { window.webkit.messageHandlers.requestNotifyPermission.postMessage({}); } catch (e) {}
  } else if ("Notification" in window) {
    try {
      if (Notification.permission === "default") await Notification.requestPermission();
    } catch (e) {}
  }
  notifyCfg.on = notifyPermission() === "granted";
  saveNotify();
  paintNotify();
  if (notifyCfg.on) {
    notify("Avvisi attivi", "Ti avviso sotto " + euro(thr) + ".");
  }
});

document.getElementById("s_export").addEventListener("click", () => {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && (k.indexOf("private.") === 0 || k.indexOf("aurum.") === 0)) data[k] = localStorage.getItem(k);
  }
  try {
    const imgs = {};
    collectImages().forEach(item => { imgs[item[0]] = item[1]; });
    data.__images = imgs;
  } catch (e) {}
  const blob = new Blob([JSON.stringify({ app: "PRIVATE HOUSE", v: 1, at: new Date().toISOString(), data }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "private-backup-" + new Date().toISOString().slice(0, 10) + ".json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  msg(document.getElementById("s_bkMsg"), "Backup esportato.", true);
});

document.getElementById("s_import").addEventListener("change", async e => {
  const out = document.getElementById("s_bkMsg");
  const f = e.target.files && e.target.files[0];
  e.target.value = "";
  if (!f) return;
  try {
    const j = JSON.parse(await f.text());
    const data = j && j.data;
    if (data && typeof data === "object" && !Array.isArray(data)) {
      for (const __k of Object.keys(data)) {
        if (__k.indexOf("aurum.") === 0) {
          const __nk = "private." + __k.slice(6);
          if (data[__nk] === undefined) data[__nk] = data[__k];
        }
      }
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("bad");
    const keys = Object.keys(data).filter(k => k.indexOf("private.") === 0 && /^private\.[a-z0-9.]+$/.test(k));
    if (!keys.length) throw new Error("empty");
    const arrayKeys = new Set(["private.custom.v1", "private.order.v1", "private.contacts.v1"]);
    const objectKeys = new Set(["private.cardcfg.v1", "private.cardimg.v1", "private.fxrates.v1", "private.profile.v1", "private.notify.v1", "private.wallets.v1"]);
    const walletIsValid = wallet => wallet && typeof wallet === "object" && !Array.isArray(wallet) &&
      (wallet.balance === undefined || Number.isFinite(Number(wallet.balance))) &&
      (wallet.tx === undefined || (Array.isArray(wallet.tx) && wallet.tx.every(tx =>
        tx && typeof tx === "object" && !Array.isArray(tx) && typeof tx.id === "string" &&
        (tx.type === "in" || tx.type === "out") && Number.isFinite(Number(tx.amount)) &&
        typeof tx.date === "string"
      )));
    for (const key of keys) {
      if (typeof data[key] !== "string") throw new Error("bad");
      if (key === "private.fx.v1") {
        if (!/^[A-Z]{2,5}$/.test(data[key])) throw new Error("bad");
        continue;
      }
      if (key === "private.expday.v1") continue;
      if (key === "private.motion.v1") continue;
      const value = JSON.parse(data[key]);
      if (arrayKeys.has(key) && !Array.isArray(value)) throw new Error("bad");
      if (objectKeys.has(key) && (!value || typeof value !== "object" || Array.isArray(value))) throw new Error("bad");
      if (key === "private.wallets.v1" && Object.values(value).some(wallet => !walletIsValid(wallet))) throw new Error("bad");
      if (key === STORE && value.some(card =>
        !card || typeof card !== "object" || Array.isArray(card) || typeof card.id !== "string" ||
        (card.rows !== undefined && (!Array.isArray(card.rows) || card.rows.some(row => !Array.isArray(row) || row.length < 2))) ||
        (card.notes !== undefined && (!Array.isArray(card.notes) || card.notes.some(note => typeof note !== "string"))) ||
        (card.wallet !== undefined && !walletIsValid(card.wallet))
      )) throw new Error("bad");
      if (key === "private.contacts.v1" && value.some(contact =>
        !contact || typeof contact !== "object" || typeof contact.id !== "string" ||
        typeof contact.name !== "string" || typeof contact.iban !== "string"
      )) throw new Error("bad");
    }
    if (!confirm("Sostituire i dati attuali con quelli del backup?")) return;
    const previous = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.indexOf("private.") === 0 || k.indexOf("aurum.") === 0)) previous.push([k, localStorage.getItem(k)]);
    }
    try {
      previous.forEach(([k]) => localStorage.removeItem(k));
      keys.forEach(k => localStorage.setItem(k, data[k]));
    } catch (writeErr) {
      const partial = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.indexOf("private.") === 0 || k.indexOf("aurum.") === 0)) partial.push(k);
      }
      partial.forEach(k => localStorage.removeItem(k));
      previous.forEach(([k, v]) => localStorage.setItem(k, v));
      throw writeErr;
    }
    const imgs = data.__images;
    if (imgs && typeof imgs === "object" && !Array.isArray(imgs)) {
      try {
        if (!imgDB) { imgDB = await openImageDB(); imgDBReady = true; }
        await idbClear();
        const entries = Object.keys(imgs).filter(k => typeof imgs[k] === "string").map(k => [k, imgs[k]]);
        await idbPutMany(entries);
      } catch (e) {}
    }
    location.reload();
  } catch (err) {
    msg(out, err && err.name === "QuotaExceededError"
      ? "Memoria dell'app insufficiente per il backup; i dati attuali sono stati mantenuti."
      : "File non valido: scegli un backup di PRIVATE HOUSE.");
  }
});

document.getElementById("s_cardEdit").addEventListener("click", () => {
  const id = document.getElementById("s_card").value;
  if (!id) return;
  closeSettings();
  openCardEditor(id);
});

document.getElementById("s_cardDel").addEventListener("click", () => {
  const id = document.getElementById("s_card").value;
  let p = custom.find(x => x.id === id);
  const isBase = !p;
  if (isBase) p = BASE.find(x => x.id === id);
  if (!p) return;
  const w = ensureWallet(p);
  const txt = w.balance > 0
    ? `Eliminare questa carta? Il saldo di ${euro(w.balance)} andrà perso.`
    : "Eliminare questa carta dal portafoglio?";
  if (!confirm(txt)) return;
  if (isBase) {
    deletedBase.add(id);
    saveDeletedBase();
  } else {
    custom = custom.filter(x => x.id !== id);
    saveCustom();
  }
  if (openId === id) closePass();
  render(search.value);
  paintCardPicker();
  toast("Carta eliminata.");
});

document.getElementById("s_wipe").addEventListener("click", () => {
  if (!confirm("Cancellare tutte le carte, i saldi e i movimenti da questo dispositivo?")) return;
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && (k.indexOf("private.") === 0 || k.indexOf("aurum.") === 0)) keys.push(k); }
  keys.forEach(k => localStorage.removeItem(k));
  try { if (imgDB) imgDB.close(); } catch (e) {}
  try { indexedDB.deleteDatabase(IMG_DB_NAME); } catch (e) {}
  location.reload();
});

/* ---------- backup automatico su file (sopravvive alla disinstallazione) ---------- */
function autoBackupDownload() {
  try {
    const last = Number(localStorage.getItem("private.autobackup.ts") || 0);
    if (Date.now() - last < 6 * 60 * 60 * 1000) return;
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.indexOf("private.") === 0 || k.indexOf("aurum.") === 0)) data[k] = localStorage.getItem(k);
    }
    try {
      const imgs = {};
      collectImages().forEach(item => { imgs[item[0]] = item[1]; });
      data.__images = imgs;
    } catch (e) {}
    const blob = new Blob([JSON.stringify({ app: "PRIVATE HOUSE", v: 1, at: new Date().toISOString(), data }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "private-wallet-backup.json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    localStorage.setItem("private.autobackup.ts", String(Date.now()));
  } catch (e) {}
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") autoBackupDownload(); });

/* ---------- avvio ---------- */
applyProfile();
runRecurring(true);
render("");
hydrateCardImages();
checkExpiry();
loadRates();

/* Nell'app iOS il sito è già nel bundle e viene servito da 127.0.0.1:
   il service worker non serve e terrebbe in cache la versione vecchia. */
if ("serviceWorker" in navigator && location.hostname !== "127.0.0.1") {
  const hadController = !!navigator.serviceWorker.controller;
  let swReloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (swReloaded || !hadController) return;
    /* nuova versione pronta: ricarica, ma non durante un pagamento o una scheda aperta */
    if (payBusy || paySheet.classList.contains("open") || sheet.classList.contains("open") || composer.classList.contains("open")) return;
    swReloaded = true;
    location.reload();
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
  });
}
