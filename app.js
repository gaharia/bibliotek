// Bibliotek – webbapp med Google-inloggning och synk via Firebase (Firestore).
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  collection, doc, onSnapshot, setDoc, updateDoc, deleteDoc, writeBatch,
  getDocs, query as fsQuery, orderBy, limit, where
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";
import { getWorks, getSimilar, getOrigin, getAuthorPlace, getCountryAuthors, getSeriesParts, getAuthorBio, getBookSummary, AWARDS, sameTitle, normName } from "./tips.js";

// ---------- Ikoner ----------
const ICON_READ = '<svg viewBox="0 0 24 24"><path d="M12,2C6.48,2 2,6.48 2,12s4.48,10 10,10 10,-4.48 10,-10S17.52,2 12,2zM10,17l-5,-5 1.41,-1.41L10,14.17l7.59,-7.59L19,8l-9,9z"/></svg>';
const ICON_UNREAD = '<svg viewBox="0 0 24 24"><path d="M12,2C6.48,2 2,6.48 2,12s4.48,10 10,10 10,-4.48 10,-10S17.52,2 12,2zM12,20c-4.42,0 -8,-3.58 -8,-8s3.58,-8 8,-8 8,3.58 8,8 -3.58,8 -8,8z"/></svg>';
const ICON_PARTIAL = '<svg viewBox="0 0 24 24"><path d="M12,2C6.48,2 2,6.48 2,12s4.48,10 10,10 10,-4.48 10,-10S17.52,2 12,2zM12,20c-4.42,0 -8,-3.58 -8,-8s3.58,-8 8,-8 8,3.58 8,8 -3.58,8 -8,8z"/><path d="M12,6a6,6 0 0 1 0,12z"/></svg>';
const ICON_OPEN = '<svg viewBox="0 0 24 24"><path d="M19,19H5V5h7V3H5c-1.11,0 -2,0.9 -2,2v14c0,1.1 0.89,2 2,2h14c1.1,0 2,-0.9 2,-2v-7h-2v7zM14,3v2h3.59l-9.83,9.83 1.41,1.41L19,6.41V10h2V3h-7z"/></svg>';
const ICON_TIPS = '<svg viewBox="0 0 24 24"><path d="M9,21c0,0.55 0.45,1 1,1h4c0.55,0 1,-0.45 1,-1v-1L9,20v1zM12,2C8.14,2 5,5.14 5,9c0,2.38 1.19,4.47 3,5.74L8,17c0,0.55 0.45,1 1,1h6c0.55,0 1,-0.45 1,-1v-2.26c1.81,-1.27 3,-3.36 3,-5.74 0,-3.86 -3.14,-7 -7,-7z"/></svg>';
const ICON_BOUGHT = '<svg viewBox="0 0 24 24"><path d="M4,6H2v14c0,1.1 0.9,2 2,2h14v-2H4V6zM20,2H8C6.9,2 6,2.9 6,4v12c0,1.1 0.9,2 2,2h12c1.1,0 2,-0.9 2,-2V4c0,-1.1 -0.9,-2 -2,-2zM19,11h-4v4h-2v-4H9V9h4V5h2v4h4v2z"/></svg>';
const ICON_PLUS = '<svg viewBox="0 0 24 24"><path d="M19,13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>';
const ICON_DOTS = '<svg viewBox="0 0 24 24"><path d="M12,8c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM12,10c-1.1,0 -2,0.9 -2,2s0.9,2 2,2 2,-0.9 2,-2 -0.9,-2 -2,-2zM12,16c-1.1,0 -2,0.9 -2,2s0.9,2 2,2 2,-0.9 2,-2 -0.9,-2 -2,-2z"/></svg>';
const ICON_DELETE = '<svg viewBox="0 0 24 24"><path d="M6,19c0,1.1 0.9,2 2,2h8c1.1,0 2,-0.9 2,-2V7H6v12zM19,4h-3.5l-1,-1h-5l-1,1H5v2h14V4z"/></svg>';
const ICON_BOX = '<svg viewBox="0 0 24 24"><path d="M19,5v14H5V5h14m0,-2H5c-1.1,0 -2,0.9 -2,2v14c0,1.1 0.9,2 2,2h14c1.1,0 2,-0.9 2,-2V5c0,-1.1 -0.9,-2 -2,-2z"/></svg>';
const ICON_BOX_ON = '<svg viewBox="0 0 24 24"><path d="M19,3H5c-1.11,0 -2,0.9 -2,2v14c0,1.1 0.89,2 2,2h14c1.11,0 2,-0.9 2,-2V5c0,-1.1 -0.89,-2 -2,-2zM10,17l-5,-5 1.41,-1.41L10,14.17l7.59,-7.59L19,8l-9,9z"/></svg>';
const ICON_AWARD = '<svg class="award-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a6 6 0 0 0-3.6 10.8L7 22l5-2.5 5 2.5-1.4-9.2A6 6 0 0 0 12 2zm0 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"/></svg>';
const ICON_CHEV ='<svg class="chev" viewBox="0 0 24 24"><path d="M10,6L8.59,7.41 13.17,12l-4.58,4.59L10,18l6,-6z"/></svg>';

// ---------- Hjälpfunktioner ----------
const collator = new Intl.Collator("sv", { sensitivity: "accent" });
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Författare lagras i normal ordning ("Förnamn Efternamn") men visas och
// sorteras som "Efternamn, Förnamn". Namn som redan skrivits med kommatecken
// visas som de är.
const NAME_EXCEPTIONS = [
  // [normal ordning, visning]
  ["Gabriel García Márquez", "García Márquez, Gabriel"],
  ["Han Kang", "Han, Kang"],
  ["Ngũgĩ wa Thiong'o", "Ngũgĩ wa Thiong'o"]
];
// Är strängen en lista med flera författare? & / och / and skiljer alltid. Kommatecken skiljer när det står flera
// hela namn ("Richard G. Wilkinson, Kate Pickett", "Lenin, Radek, Varga m.fl."), men ett ensamt kommatecken följt av
// bara förnamn, initialer eller småskrivet prefix är ett omvänt namn: "García Márquez, Gabriel", "Le Guin, Ursula K.",
// "Beauvoir, Simone de", "Han, Kang".
function isNameList(name) {
  const raw = splitEditor(String(name || "").trim().replace(/\s+/g, " "))[0];
  if (/&|\soch\s|\sand\s/i.test(raw)) return true;
  const mfl = /\s*m\.\s?fl\.?$/i.test(raw);
  const s = raw.replace(/\s*m\.\s?fl\.?$/i, "").trim();
  const parts = s.split(",").map((x) => x.trim()).filter((x) => x && !/^[\d\s–-]+$/.test(x)); // årtal ("1858-1940") räknas inte
  if (parts.length < 2) return false;
  if (nameException(s)) return false;
  if (parts.length > 2 || mfl) return true;
  const L = parts[0].split(" "), R = parts[1].split(" "), last = R[R.length - 1];
  return L.length >= 2 && R.length >= 2 && /^\p{Lu}/u.test(last) && !/\.$/.test(last);
}
const nameException = (a) => NAME_EXCEPTIONS.find(([n, d]) => normName(n) === normName(a) && (a.includes(",") === d.includes(",") || !a.includes(",")));
// Redaktörsmarkering, t.ex. "(red.)", flyttas sist och påverkar inte sorteringen.
const EDITOR_RE = /\s*\((red|reds|ed|eds|utg)\.?\)\s*$/i;
const splitEditor = (a) => { const m = a.match(EDITOR_RE); return m ? [a.slice(0, m.index).trim(), m[0].trim()] : [a, ""]; };
// Prefix som hör till efternamnet: "Ursula K. Le Guin" → "Le Guin, Ursula K.", "Daphne du Maurier" → "du Maurier, Daphne".
// Småskrivna "de", "von", "van" stannar efter förnamnet enligt bibliotekspraxis: "Beauvoir, Simone de".
const SURNAME_PREFIX = /^(le|la|les|du|des|Le|La|Les|Du|Des|De|Di|Da|Del|Della|Van|Von|Ten|Ter|Mac|Mc|St\.?)$/;
function invertOne(a) {
  if (a.includes(",")) return a;
  const p = a.split(" ");
  if (p.length === 1) return a;
  // Suffix som "Jr." följer med förnamnet.
  let last = p.length - 1;
  if (/^(jr|sr|d\.?\s?y|d\.?\s?ä|ii|iii)\.?$/i.test(p[last]) && last > 1) last--;
  let start = last;
  while (start - 1 >= 1 && SURNAME_PREFIX.test(p[start - 1])) start--;
  return `${p.slice(start, last + 1).join(" ")}, ${p.slice(0, start).concat(p.slice(last + 1)).join(" ")}`;
}
// Organisationer, band och föreningar vänds inte ("Föreningen Arbetarskrivare", "The Clash").
const ORG_RE = /^(the|föreningen|förbundet|sällskapet|kollektivet|kommittén|institutet|förlaget|partiet)\s|(förening|förbund|organisation(en)?|partiet|kollektiv(et)?|kommitté(n)?|institut(et)?|förlag(et)?|sällskap(et)?|akademi(en)?|fackförbund(et)?)$/i;
// Författare med kön Organisation (X) i biblioteket räknas också som organisationer, även när namnet inte
// matchar ORG_RE ("Arbetshistoriska seminariet", "Ung Vänster"). Byggs om vid varje synk.
let orgNames = new Set();
const updateOrgNames = () => { orgNames = new Set(books.filter((b) => b.gender === "X" && !(b.genders || []).slice(1).some(Boolean)).map((b) => normName(String(b.author || "").trim())).filter(Boolean)); };
const isOrg = (a) => ORG_RE.test(a.trim()) || orgNames.has(normName(a.trim()));
function displayAuthor(name) {
  const [a, ed] = splitEditor(String(name || "").trim().replace(/\s+/g, " "));
  if (!a) return ed;
  const tail = ed ? " " + ed : "";
  if (isOrg(a)) return a + tail;
  const ex = nameException(a);
  if (ex) return ex[1] + tail;
  const multi = a.match(/^(.+?)(\s*(?:,|&|\soch\s|\sand\s)\s*)(.+)$/i);
  if (multi && isNameList(a)) {
    // Bara kommatecken: "Richard G. Wilkinson, Kate Pickett" → "Wilkinson, Richard G. & Kate Pickett"
    if (!/&|\soch\s|\sand\s/i.test(a)) {
      const mfl = /\s*m\.\s?fl\.?$/i.test(multi[3]) ? " m.fl." : "";
      const rest = multi[3].replace(/\s*m\.\s?fl\.?$/i, "").split(/\s*,\s*/);
      const tailNames = rest.length > 1 ? rest.slice(0, -1).join(", ") + " & " + rest[rest.length - 1] : rest[0];
      return invertOne(multi[1]) + (rest.length > 1 ? ", " : " & ") + tailNames + mfl + tail;
    }
    if (multi[1].includes(" ")) {
      // Flera fullständiga namn: "Anders Burman & Anders Bartonek" → "Burman, Anders & Anders Bartonek"
      return invertOne(multi[1]) + multi[2] + multi[3] + tail;
    }
    // Delat efternamn: "Charlotte, Emily & Anne Brontë" → "Brontë, Charlotte, Emily & Anne"
    const m = a.match(/^(.*\S)\s+(\S+)$/);
    return (m ? `${m[2]}, ${m[1]}` : a) + tail;
  }
  return invertOne(a) + tail;
}
// Omvänt: "Efternamn, Förnamn" → "Förnamn Efternamn" (för sökningar och jämförelser).
function naturalName(name) {
  const a = splitEditor(String(name || "").trim())[0];
  const ex = nameException(a);
  if (ex) return ex[0];
  if (isNameList(a)) return a;
  const m = a.match(/^([^,]+),\s*([^,]+)$/);
  return m ? `${m[2].trim()} ${m[1].trim()}` : a;
}
// "Antologi", "Diverse", "Okänd" m.fl. är inga författarnamn och hamnar sist i listan.
function authorSortKey(b) {
  const a = (b.author || "").trim();
  if (!a) return "\uffff\uffff";
  if (ANTHOLOGY.includes(normName(a))) return "\uffff" + a;
  // Inledande "Föreningen", "The" m.fl. räknas inte vid sortering: "Föreningen Arbetarskrivare" sorteras under A.
  if (isOrg(a)) return a.replace(/^(the|föreningen|förbundet|sällskapet|kollektivet|kommittén|institutet|förlaget|partiet)\s+/i, "");
  return displayAuthor(a);
}
const groupKey = (b) => normName(naturalName(b.author)) || (b.author || "").trim().toLowerCase();
// En bok med flera författare ("Karl Marx & Friedrich Engels") hör till var och en av dem:
// den visas under varje författare i listan och räknas för var och en i statistiken.
// Antologier, "Okänd" m.fl. är en enda grupp som förut.
function personNames(b) {
  const a = String(b.author || "").trim();
  if (!a || ANTHOLOGY.includes(normName(a))) return [];
  const names = authorNames(a);
  const ps = (names.length > 1 ? names.slice(0, -1) : names).map((x) => x.replace(/\s*m\.\s?fl\.?$/i, "").trim()).filter(Boolean);
  return [...new Map(ps.map((x) => [normName(x), x])).values()];
}
function authorGroups(b) {
  const ps = personNames(b);
  return ps.length > 1 ? ps.map((x) => ({ key: normName(x), name: x })) : [{ key: groupKey(b), name: b.author.trim() }];
}
function goodreadsUrl(b) {
  const q = b.isbn ? b.isbn : [b.title, b.author].filter((x) => x && x.trim()).join(" ");
  return "https://www.goodreads.com/search?q=" + encodeURIComponent(q).replace(/%20/g, "+");
}
function normalizeIsbn(raw) {
  let s = String(raw ?? "").trim();
  if (/e/i.test(s) && !isNaN(Number(s))) s = BigInt(Math.round(Number(s))).toString();
  return s.toUpperCase().replace(/[^0-9X]/g, "");
}
function isValidIsbn(i) {
  return (i.length === 13 && (i.startsWith("978") || i.startsWith("979")) && /^\d+$/.test(i)) ||
    (i.length === 10 && /^\d{9}[\dX]$/.test(i));
}
const parseTags = (s) => [...new Set(String(s).split(/[,;|]/).map((t) => t.trim()).filter(Boolean))];
const LANGS = ["Svenska", "Engelska", "Ryska", "Övrigt"];
const READERS = ["David", "Felicia"];
// Metataggar visas som egen rad; övriga taggar och ursprung finns i filterpanelen.
const META = ["Skönlitteratur", "Sakprosa", "Fiktion", "Serier", "Poesi"];
const ORIGINS = ["Svenskt", "Nordiskt", "Brittiskt", "Amerikanskt", "Övrigt engelskspråkigt", "Ryskt", "Östeuropeiskt",
  "Franskt", "Tyskspråkigt", "Italienskt", "Iberiskt", "Latinamerikanskt", "Afrikanskt", "Mellanöstern", "Asiatiskt", "Antiken", "Övrigt europeiskt", "Övrigt/Okänd"];
// Politisk sakprosa: Sakprosa med någon av taggarna Socialism, Anarkism eller Antikolonialism.
const POLITICAL_TAGS = ["Socialism", "Anarkism", "Antikolonialism"];
function politicsOnly(b) {
  return b.tags.includes("Sakprosa") && b.tags.some((t) => POLITICAL_TAGS.includes(t));
}
function normLang(v) {
  const x = String(v || "").trim().toLowerCase();
  if (!x) return "";
  if (["sv", "swe", "svenska", "swedish"].includes(x)) return "Svenska";
  if (["en", "eng", "engelska", "english"].includes(x)) return "Engelska";
  if (["ru", "rus", "ryska", "russian"].includes(x)) return "Ryska";
  return "Övrigt";
}
const plural = (n) => n === 1 ? "1 bok" : n + " böcker";

// ---------- Tema (sparas per enhet) ----------
const THEME_KEY = "bibliotek-tema";
const darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
let themePref = "system";
try { themePref = localStorage.getItem(THEME_KEY) || "system"; } catch (e) {}
function applyTheme() {
  const dark = themePref === "dark" || (themePref === "system" && darkQuery && darkQuery.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = dark ? "#141218" : "#FFFBFE"; // samma som sidans bakgrund (ingen titelrad längre)
}
if (darkQuery) {
  const onChange = () => { if (themePref === "system") applyTheme(); };
  darkQuery.addEventListener ? darkQuery.addEventListener("change", onChange) : darkQuery.addListener(onChange);
}
applyTheme();

// ---------- Firebase ----------
let app, auth, db, booksCol, wishCol, logCol, listsCol, tipsCol, settingsCol = null;
let lists = [], bookTips = [], listsDenied = false, listsReady = false, unsubscribeLists = null; // läslistor (en per konto) och tips till varandra
let unsubscribe = null;
let unsubscribeWishes = null;
let wishes = [];
let mode = "library"; // "library" eller "wish"
let user = null;
let books = [];
let returned = [];                  // inlånade böcker som lämnats tillbaka: syns bara i Min läsning och under Verktyg
let shelfCfg = { on: false, rooms: [] }, shelvesReady = false, shelvesDenied = false, unsubscribeSettings = null; // rum och hyllor (Inställningar → Hyllor)
let syncState = "";

function firebaseConfigured() {
  return firebaseConfig && firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("KLISTRA") && firebaseConfig.projectId;
}

function showLogin(message, showButton) {
  $("login").hidden = false;
  $("loginMsg").textContent = message;
  $("loginBtn").hidden = !showButton;
}

function startFirebase() {
  if (!firebaseConfigured()) {
    showLogin("Firebase är inte konfigurerat ännu.\nFyll i firebase-config.js enligt README.", false);
    return;
  }
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  try {
    db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  } catch (e) {
    db = initializeFirestore(app, {});
  }
  booksCol = collection(db, "books");
  wishCol = collection(db, "wishlist");
  logCol = collection(db, "log");
  listsCol = collection(db, "lists");
  tipsCol = collection(db, "tips");
  settingsCol = collection(db, "settings");

  onAuthStateChanged(auth, (u) => {
    user = u;
    if (unsubscribe) { unsubscribe(); unsubscribe = null; }
    if (unsubscribeWishes) { unsubscribeWishes(); unsubscribeWishes = null; }
    if (unsubscribeLists) { unsubscribeLists(); unsubscribeLists = null; }
    if (unsubscribeSettings) { unsubscribeSettings(); unsubscribeSettings = null; }
    lists = []; bookTips = []; listsReady = false; shelfCfg = { on: false, rooms: [] }; shelvesReady = false;
    if (!u) {
      books = []; returned = [];
      wishes = [];
      showLogin("Logga in för att se ert gemensamma bibliotek.", true);
      return;
    }
    $("login").hidden = true;
    listen();
    renderMenu();
  });
}

$("loginBtn").onclick = async () => {
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
  } catch (err) {
    if (err && (err.code === "auth/popup-closed-by-user" || err.code === "auth/cancelled-popup-request")) return;
    showLogin("Inloggningen misslyckades.\n" + (err && err.message ? err.message : err), true);
  }
};

let soonTimer = 0;
const refreshSoon = () => { if (!soonTimer) soonTimer = setTimeout(refreshAll, 50); };
// Bara synkstatusen har ändrats: skriv om den utan att rita om listan.
function showSync() {
  const c = $("count"), old = c.querySelector(".sync");
  if (old) old.remove();
  if (syncState) c.insertAdjacentHTML("beforeend", `<span class="sync"> · ${esc(syncState)}</span>`);
}
function listen() {
  let loaded = false;
  unsubscribe = onSnapshot(booksCol, { includeMetadataChanges: true }, (snap) => {
    const changed = !loaded || snap.docChanges().length > 0; // bara riktiga ändringar, inte när synkstatusen ändras
    loaded = true;
    if (changed) {
      const all = snap.docs.map((d) => fromDoc(d.id, d.data()));
      books = all.filter((b) => !b.returned); returned = all.filter((b) => b.returned);
      updateOrgNames();
      dataVer++;
    }
    syncState = snap.metadata.hasPendingWrites ? "sparar …" : (snap.metadata.fromCache ? (navigator.onLine ? "synkar …" : "offline") : "");
    if (changed) refreshAll(); else showSync();
    if (!snap.metadata.fromCache) checkBackup();
    if (!unsubscribeWishes) listenWishes();
    if (!unsubscribeLists) listenLists();
    if (!unsubscribeSettings) listenSettings();
  }, async (err) => {
    if (err && err.code === "permission-denied") {
      const email = user ? user.email : "";
      await signOut(auth);
      showLogin(`Kontot ${email} har inte behörighet till biblioteket.\nLägg till e-postadressen i databasreglerna (se README) eller logga in med ett annat konto.`, true);
    } else {
      toast("Synkfel: " + (err && err.message ? err.message : err));
    }
  });
}

function listenWishes() {
  unsubscribeWishes = onSnapshot(wishCol, (snap) => {
    wishes = snap.docs.map((d) => wishFromDoc(d.id, d.data()));
    if (snap.docChanges().length) dataVer++;
    refreshSoon();
  }, (err) => {
    if (!err || err.code !== "permission-denied") toast("Synkfel (önskelista): " + (err && err.message ? err.message : err));
  });
}
// Läslistorna: ett dokument per konto (lists/<uid> med läsarens namn och kön av böcker) och tipsen (tips/<till_bok>).
// Saknas databasreglerna för dem fungerar resten av appen som vanligt; vyn Läslista säger då till.
function listenLists() {
  const denied = (err) => {
    if (err && err.code === "permission-denied") { listsDenied = true; lists = []; bookTips = []; refreshAll(); }
    else toast("Synkfel (läslista): " + (err && err.message ? err.message : err));
  };
  let claimed = false;
  const a = onSnapshot(listsCol, { includeMetadataChanges: true }, (snap) => {
    listsDenied = false;
    lists = snap.docs.map((d) => { const x = d.data() || {}; return { id: d.id, reader: READERS.includes(x.reader) ? x.reader : "",
      queue: (Array.isArray(x.queue) ? x.queue : []).filter((q) => q && q.id).map((q) => ({ id: String(q.id), from: String(q.from || ""), at: Number(q.at) || 0 })) }; });
    if (!snap.metadata.fromCache || myList().id) listsReady = true;
    // Första gången: kontot får den läsare som redan är vald på enheten (om inget annat konto har den).
    if (!snap.metadata.fromCache && !claimed && user) {
      claimed = true;
      const own = myList(), r = currentReader();
      if (!own.reader && r && !lists.some((l) => l.reader === r)) saveList({ reader: r });
    }
    if (snap.docChanges().length || !snap.docs.length) refreshSoon();
  }, denied);
  const b = onSnapshot(tipsCol, (snap) => {
    bookTips = snap.docs.map((d) => { const x = d.data() || {}; return { id: d.id, book: String(x.book || ""), to: String(x.to || ""), from: String(x.from || ""), note: String(x.note || ""), at: Number(x.at) || 0 }; });
    if (snap.docChanges().length) refreshSoon();
  }, (err) => { if (!err || err.code !== "permission-denied") denied(err); });
  unsubscribeLists = () => { a(); b(); };
}
// ---------- Hyllor ----------
// Rum och hyllor delas av båda: settings/shelves { on, rooms: [{ id, name, shelves: [{ id, name }] }] }.
// Boken sparar hyllans id i fältet shelf (eller rummets id om ingen hylla valts), så ett namnbyte rör inga böcker.
function listenSettings() {
  unsubscribeSettings = onSnapshot(settingsCol, { includeMetadataChanges: true }, (snap) => {
    shelvesDenied = false;
    const d = snap.docs.find((x) => x.id === "shelves"), x = d ? d.data() || {} : {};
    const item = (o) => ({ id: String(o.id), name: String(o.name || "") });
    shelfCfg = { on: !!x.on, rooms: (Array.isArray(x.rooms) ? x.rooms : []).filter((o) => o && o.id)
      .map((o) => ({ ...item(o), shelves: (Array.isArray(o.shelves) ? o.shelves : []).filter((h) => h && h.id).map(item) })) };
    if (!snap.metadata.fromCache || d) shelvesReady = true;
    if (snap.docChanges().length) refreshSoon();
  }, (err) => {
    if (err && err.code === "permission-denied") { shelvesDenied = true; shelfCfg = { on: false, rooms: [] }; }
    else toast("Synkfel (hyllor): " + (err && err.message ? err.message : err));
  });
}
function saveShelves(next) {
  if (!shelvesReady) { toast("Hyllorna har inte hämtats ännu – försök igen när du har uppkoppling"); return false; }
  shelfCfg = next;
  setDoc(doc(settingsCol, "shelves"), { on: next.on, rooms: next.rooms, at: Date.now() }).catch(writeFailed);
  refreshAll();
  return true;
}
const newShelfId = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// Var en bok står: { room, shelf } (shelf saknas om bara rummet är valt), eller null.
function shelfPlace(id) {
  if (id) for (const room of shelfCfg.rooms) {
    if (room.id === id) return { room, shelf: null };
    const shelf = room.shelves.find((h) => h.id === id);
    if (shelf) return { room, shelf };
  }
  return null;
}
const shelfName = (id, sep = " / ") => { const p = shelfPlace(id); return !p ? "" : p.room.name + (p.shelf ? sep + p.shelf.name : ""); };
const shelfOf = (b) => (collectionOf(b) || b).shelf; // en text står där dess samling står
const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
const cloneShelves = () => JSON.parse(JSON.stringify(shelfCfg));
// Lägger till ett rum eller en hylla. done får det nya id:t.
function addShelfDialog(roomId, done) {
  const room = shelfCfg.rooms.find((x) => x.id === roomId), f = field(room ? "Hyllans namn" : "Rummets namn", "", 'maxlength="60"'), inp = f.querySelector("input");
  dialog({ title: room ? `Ny hylla i ${room.name}` : "Nytt rum", body: f, buttons: [{ label: "Avbryt" }, { label: "Lägg till", action: () => {
    const name = inp.value.trim(), next = cloneShelves(), list = room ? next.rooms.find((x) => x.id === roomId).shelves : next.rooms;
    if (!name) { toast("Skriv ett namn"); return false; }
    if (list.some((x) => sameName(x.name, name))) { toast(`”${name}” finns redan`); return false; }
    if (list.length >= 50) { toast("Högst 50"); return false; }
    const id = newShelfId(room ? "h" : "r");
    list.push(room ? { id, name } : { id, name, shelves: [] });
    if (!saveShelves(next)) return false;
    done(id);
  } }] });
  setTimeout(() => inp.focus(), 50);
}
// Byt namn på eller ta bort ett rum eller en hylla.
function editShelfDialog(id, done) {
  const p = shelfPlace(id), cur = p.shelf || p.room, f = field(p.shelf ? "Hyllans namn" : "Rummets namn", cur.name, 'maxlength="60"'), inp = f.querySelector("input");
  const ids = p.shelf ? [id] : [id, ...p.room.shelves.map((h) => h.id)], hit = [...books, ...returned].filter((b) => ids.includes(b.shelf));
  const d = dialog({ title: p.shelf ? "Hylla" : "Rum", body: f, neutral: { label: "Ta bort", action: () => {
    dialog({ body: `Ta bort ${p.shelf ? "hyllan" : "rummet"} ”${cur.name}”${!p.shelf && p.room.shelves.length ? " och dess hyllor" : ""}?\n\n${hit.length ? `${plural(hit.length)} blir utan hylla. ` : ""}Böckerna finns kvar i biblioteket.`, buttons: [
      { label: "Avbryt" }, { label: "Ta bort", action: () => {
        const next = cloneShelves();
        if (p.shelf) { const rm = next.rooms.find((x) => x.id === p.room.id); rm.shelves = rm.shelves.filter((h) => h.id !== id); } else next.rooms = next.rooms.filter((x) => x.id !== id);
        if (!saveShelves(next)) return;
        commit(hit.map((b) => bookChange(b.id, { shelf: "" })), `Tog bort ${p.shelf ? "hyllan" : "rummet"} ”${short(cur.name)}”`);
        d.close(); done();
      } }] });
    return false;
  } }, buttons: [{ label: "Avbryt" }, { label: "Spara", action: () => {
    const name = inp.value.trim(), next = cloneShelves(), list = p.shelf ? next.rooms.find((x) => x.id === p.room.id).shelves : next.rooms;
    if (!name) { toast("Skriv ett namn"); return false; }
    if (list.some((x) => x.id !== id && sameName(x.name, name))) { toast(`”${name}” finns redan`); return false; }
    list.find((x) => x.id === id).name = name;
    if (!saveShelves(next)) return false;
    done();
  } }] });
}
function shelvesDialog() {
  const body = document.createElement("div");
  const dots = (id, name) => `<button type="button" class="icon-btn" data-edit="${esc(id)}" aria-label="Ändra ${esc(name)}" title="Byt namn eller ta bort">${ICON_DOTS}</button>`;
  const at = (ids) => books.filter((b) => !isPart(b) && ids.includes(b.shelf));
  const draw = () => {
    body.innerHTML = shelvesDenied ? `<p class="muted small">Hyllor är inte påslagna i databasen ännu. Databasreglerna i Firebase behöver uppdateras.</p>`
      : `<div class="sh-on"><span>Använd hyllor</span><div class="segmented"><button type="button" data-on=""${shelfCfg.on ? "" : ' class="on"'}>Av</button><button type="button" data-on="1"${shelfCfg.on ? ' class="on"' : ""}>På</button></div></div>` +
        `<p class="muted small">Gäller för er båda. Stängs det av göms hyllorna, men inget raderas.</p>` + (!shelfCfg.on ? "" :
        shelfCfg.rooms.map((m) => `<div class="sh-room"><h3>${esc(m.name)}</h3><button type="button" class="sh-n" data-list="${esc(m.id)}" aria-label="Visa böckerna i ${esc(m.name)}">${at([m.id, ...m.shelves.map((h) => h.id)]).length}</button>${dots(m.id, m.name)}</div>` +
          m.shelves.map((h) => `<div class="sh-row"><button type="button" class="sh-name" data-list="${esc(h.id)}">${esc(h.name)}</button><small>${at([h.id]).length}</small>${dots(h.id, h.name)}</div>`).join("") +
          `<button type="button" class="btn-text small sh-add" data-add="${esc(m.id)}">+ Lägg till hylla</button>`).join("") +
        `<button type="button" class="btn-text sh-add sh-addroom" data-add="">+ Lägg till rum</button>`);
    body.querySelectorAll("[data-on]").forEach((b) => { b.onclick = () => { if (saveShelves({ ...cloneShelves(), on: !!b.dataset.on })) draw(); }; });
    body.querySelectorAll("[data-add]").forEach((b) => { b.onclick = () => addShelfDialog(b.dataset.add, draw); });
    body.querySelectorAll("[data-edit]").forEach((b) => { b.onclick = () => editShelfDialog(b.dataset.edit, draw); });
    body.querySelectorAll("[data-list]").forEach((b) => { b.onclick = () => { const p = shelfPlace(b.dataset.list); if (p) bookListPopup(shelfName(b.dataset.list), at(p.shelf ? [p.shelf.id] : [p.room.id, ...p.room.shelves.map((h) => h.id)])); }; });
  };
  draw();
  return dialog({ title: "Hyllor", body, buttons: [{ label: "Stäng" }] });
}
// Rum och hylla i bokrutan: två rullmenyer, med "Lägg till" sist. value() ger id att spara.
function shelfPicker(id) {
  const row = document.createElement("div");
  row.className = "field-row shelf-row";
  row.innerHTML = `<div class="field"><label>Rum</label><select class="in-room"></select></div><div class="field"><label>Hylla</label><select class="in-shelf"></select></div>`;
  const sr = row.querySelector(".in-room"), sh = row.querySelector(".in-shelf");
  const opt = (v, t, cur) => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(t)}</option>`;
  const draw = () => {
    const p = shelfPlace(id), room = p && p.room;
    sr.innerHTML = opt("", "–", room ? room.id : "") + shelfCfg.rooms.map((m) => opt(m.id, m.name, room && room.id)).join("") + `<option value="+">+ Lägg till nytt rum</option>`;
    sh.innerHTML = opt("", "–", p && p.shelf ? "x" : "") + (room ? room.shelves.map((h) => opt(h.id, h.name, p.shelf && p.shelf.id)).join("") + `<option value="+">+ Lägg till ny hylla</option>` : "");
    sh.disabled = !room;
  };
  sr.onchange = () => { const v = sr.value; if (v !== "+") id = v; draw(); if (v === "+") addShelfDialog("", (n) => { id = n; draw(); }); };
  sh.onchange = () => { const v = sh.value, room = shelfPlace(id).room; if (v !== "+") id = v || room.id; draw(); if (v === "+") addShelfDialog(room.id, (n) => { id = n; draw(); }); };
  draw();
  return { row, value: () => id };
}
// Önskelistan har två delar: Skönlitteratur och Sakprosa. Äldre önskningar utan del räknas som Skönlitteratur.
const WISH_KINDS = ["Skönlitteratur", "Sakprosa"];
let wishKind = "Alla"; // "Alla" eller en av WISH_KINDS; "Alla" är förvald när önskelistan öppnas
const inWishKind = (w) => wishKind === "Alla" || w.kind === wishKind;
const newWishKind = () => (wishKind === "Alla" ? "Skönlitteratur" : wishKind); // sort för nya önskningar
const kindFromTags = (tags) => ((tags || []).some((t) => normName(t) === "sakprosa") ? "Sakprosa" : "Skönlitteratur");
function wishFromDoc(id, d) {
  return { id, author: String(d.author || ""), title: String(d.title || ""), note: String(d.note || ""), added: Number(d.added) || 0,
    kind: WISH_KINDS.includes(d.kind) ? d.kind : "Skönlitteratur", isbn: String(d.isbn || ""), gift: !!d.gift };
}

function fromDoc(id, d) {
  return {
    id,
    author: String(d.author || ""),
    title: String(d.title || ""),
    tags: Array.isArray(d.tags) ? d.tags.map(String) : [],
    read: !!d.read,
    isbn: String(d.isbn || ""),
    added: Number(d.added) || 0,
    pages: Number(d.pages) || 0,
    language: String(d.language || ""),
    note: String(d.note || ""),
    readBy: Array.isArray(d.readBy) ? d.readBy.map(String) : [],
    origin: Array.isArray(d.origin) ? d.origin.map(String) : [],
    gender: GENDERS.includes(d.gender) ? d.gender : "",
    // Kön per författare, i samma ordning som personNames(b). Plats 0 följer alltid fältet gender.
    genders: (Array.isArray(d.genders) ? d.genders : []).map((g) => (GENDERS.includes(g) ? g : "")),
    awards: Array.isArray(d.awards) ? d.awards.filter((a) => a && a.p).map((a) => ({ p: String(a.p), y: Number(a.y) || 0, w: String(a.w || "") })) : [],
    country: Array.isArray(d.country) ? d.country.map(String) : [],
    year: Number(d.year) || 0,
    loanTo: String(d.loanTo || ""),
    loanDate: Number(d.loanDate) || 0,
    series: String(d.series || ""),
    seriesNo: d.series && d.seriesNo !== undefined && d.seriesNo !== null && d.seriesNo !== "" ? Number(d.seriesNo) : -1,
    pagesRead: Math.max(0, Number(d.pagesRead) || 0),
    pagesBy: cleanPagesBy(d.pagesBy, d.readBy),
    borrowedFrom: String(d.borrowedFrom || ""),
    returnDate: Number(d.returnDate) || 0,
    shelf: String(d.shelf || ""),
    shelfLevel: String(d.shelfLevel || ""),
    readOn: cleanReadOn(d.readOn, Array.isArray(d.readBy) ? d.readBy : []),
    favBy: READERS.filter((r) => Array.isArray(d.favBy) && d.favBy.includes(r)),
    returned: Math.max(0, Number(d.returned) || 0)
  };
}
// Kön: K kvinna, M man, Ö övrigt, U okänd, X organisation (förlag, förening, band m.m. – räknas inte i könsstatistiken).
const GENDERS = ["K", "M", "Ö", "U", "X"];
const genderAt = (b, i) => (i === 0 ? b.gender : b.genders[i]) || "";
// Inlånad bok (lånad av någon annan eller från biblioteket): räknas inte som ägd i statistiken.
const isBorrowed = (b) => !!b.borrowedFrom;
// Delvis läst: inte utläst men med antal lästa sidor (t.ex. några essäer i en samling). Räknas inte som läst bok,
// men de lästa sidorna räknas med.
const isPartial = (b) => !b.read && b.pagesRead > 0;
// Lästa sidor per person: pagesBy = { Felicia: 120 } sparas bara när det behövs, dvs. när läsarna har läst olika långt
// (olika sidor, eller en har läst hela och den andra en del). Annars gäller pagesRead för alla i readBy, som förut.
function cleanPagesBy(o, readBy) {
  const out = {};
  if (o && typeof o === "object") for (const r of READERS) {
    const n = Math.max(0, Math.round(Number(o[r]) || 0));
    if (n && (!readBy || readBy.includes(r))) out[r] = n;
  }
  return out;
}
// Läsdatum per person: readOn = { David: "2026-12", Felicia: "2019" }. Bara för den som läst hela boken; månaden får saknas.
function cleanReadOn(o, readBy) {
  const out = {};
  if (o && typeof o === "object") for (const r of READERS) if (/^\d{4}(-(0[1-9]|1[0-2]))?$/.test(String(o[r] || "")) && (!readBy || readBy.includes(r))) out[r] = String(o[r]);
  return out;
}
const thisMonth = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };
const readOnText = (v) => (v.length > 4 ? `${MONTHS[+v.slice(5) - 1]} ${v.slice(0, 4)}` : v);
// Läsdatum efter en ändrad läsning: behålls för dem som fortfarande läst hela. stamp = nya läsningar får innevarande månad.
function nextReadOn(b, rf, stamp) {
  const was = readStates(b), now = readStates({ ...b, ...rf }), old = b.readOn || {}, out = {};
  for (const r of READERS) if (now[r] && now[r].full) {
    if (was[r] && was[r].full) { if (old[r]) out[r] = old[r]; } else if (stamp) out[r] = thisMonth();
  }
  return out;
}
// Läsarnas läge i en bok: { David: { full: true }, Felicia: { pages: 120 } }. Den som inte finns med har inte läst.
function readStates(b) {
  const st = {};
  for (const r of b.readBy || []) { const n = (b.pagesBy || {})[r] || (isPartial(b) ? b.pagesRead : 0); st[r] = n ? { pages: n } : { full: true }; }
  return st;
}
// Tillbaka till bokens fält. st[""] = delvis läst utan vald läsare.
function readFields(st, order = []) {
  const readBy = [...order.filter((r) => st[r]), ...READERS.filter((r) => st[r] && !order.includes(r))];
  const read = readBy.some((r) => st[r].full);
  const part = READERS.filter((r) => st[r] && !st[r].full);
  const n = (r) => Math.max(1, Math.round(st[r].pages || 0));
  const pagesBy = part.length && (read || new Set(part.map(n)).size > 1) ? Object.fromEntries(part.map((r) => [r, n(r)])) : {};
  return { read, readBy, pagesBy, pagesRead: read ? 0 : Math.max(0, ...part.map(n), st[""] ? n("") : 0) };
}
// En läsares nya läge i en bok, de andras oförändrat (null = har inte läst).
const withState = (b, r, state) => { const st = readStates(b); if (state) st[r] = state; else delete st[r]; const f = readFields(st, b.readBy || []); return { ...f, readOn: nextReadOn(b, f, true) }; };
// Lästa sidor för en läsare som läst en del.
const partPages = (b, r) => (readStates(b)[r] || {}).pages || 0;
// ---------- Samlingar ----------
// En del är en post vars titel slutar med "(i X)" där X är titeln på en samlingspost: författare "Antologi" m.fl.,
// eller samma författare som delen (samlingsvolym med en författare, t.ex. "Gorgias (i Skrifter, del 2)" under Platon).
// Delar räknas inte som egna böcker i statistiken (samlingen räknas), men syns under sina författare.
// Sista "(i …)" i titeln; samlingens namn får själv innehålla parenteser: "Text (i Samling (del 2))".
const PART_RE = /\s*\(i ((?:(?!\(i ).)+)\)\s*$/;
const colKey = (t) => String(t || "").trim().toLowerCase().replace(/\s+/g, " ");
let colCache = { books: null };
function colIndex() {
  if (colCache.books === books) return colCache;
  const byTitle = new Map(), own = new Map(), parts = new Map(), partOf = new Map();
  for (const b of books) {
    if (PART_RE.test(b.title)) continue;
    const k = colKey(b.title);
    if (ANTHOLOGY.includes(normName(b.author))) byTitle.set(k, b);
    else { if (!own.has(k)) own.set(k, []); own.get(k).push(b); }
  }
  for (const b of books) {
    const m = b.title.match(PART_RE);
    const c = m && colLookup(byTitle, own, colKey(m[1]), b.author);
    if (!c || c.id === b.id) continue;
    partOf.set(b.id, c);
    if (!parts.has(c.id)) parts.set(c.id, []);
    parts.get(c.id).push(b);
  }
  colCache = { books, byTitle, own, parts, partOf };
  return colCache;
}
// Antologi med titeln först, annars en post med titeln och samma författare som delen.
const colLookup = (byTitle, own, key, author) => byTitle.get(key) || (own.get(key) || []).find((c) => sameAuthor(c.author, author)) || null;
const colForBook = (x) => { const m = String(x.title || "").match(PART_RE); if (!m) return null; const ix = colIndex(); return colLookup(ix.byTitle, ix.own, colKey(m[1]), x.author); };
const collectionOf = (b) => colIndex().partOf.get(b.id) || null;
const isPart = (b) => colIndex().partOf.has(b.id);
// Delarna i innehållsordning: efter sidan i anteckningen ("s. 13–62"), annars efter titel.
const partStart = (p) => { const m = String(p.note || "").match(/s\.\s*(\d+)/); return m ? +m[1] : 1e9; };
const partsOf = (c) => (colIndex().parts.get(c.id) || []).slice().sort((a, b) => partStart(a) - partStart(b) || natCollator.compare(a.title, b.title));
const isCollection = (b) => colIndex().parts.has(b.id);
const partTitle = (p) => p.title.replace(PART_RE, "");
// Statistikens böcker: allt utom delar; en samling räknas om den själv eller någon av dess delar finns i urvalet.
function statBooks(list) {
  const out = new Set(list.filter((b) => !isPart(b)));
  for (const b of list) if (isPart(b)) { const c = collectionOf(b); if (c && !isBorrowed(c) && statusMatch(c)) out.add(c); }
  return [...out];
}
// Samlingens länder = delarnas länder (samlingens eget landsfält behövs inte).
const colCountries = (c) => [...new Set([...(c.country || []), ...partsOf(c).flatMap((p) => p.country)])];
// Lästa sidor i en samling för en läsare: summan av lästa delars sidor, aldrig mer än samlingens sidantal.
// Alla delar lästa = hela samlingen läst.
function colReading(c, r, parts = partsOf(c)) {
  const total = c.pages || parts.reduce((s, p) => s + (p.pages || 0), 0);
  const mine = parts.filter((p) => (p.readBy || []).includes(r));
  // En text som själv är delvis läst räknas med sina lästa sidor, inte som läst.
  const full = mine.filter((p) => !partPages(p, r));
  const all = parts.length > 0 && full.length === parts.length;
  const pg = full.reduce((s, p) => s + (p.pages || 0), 0) + mine.reduce((s, p) => s + partPages(p, r), 0);
  return { all, any: mine.length > 0, n: full.length, of: parts.length, pages: all ? total : Math.min(total, pg), total };
}
// Läsläge för en läsare: "all" | "part" | "none". Samlingar räknas per läsare ur sina texter.
function readFor(b, r) {
  if (isCollection(b)) { const x = colReading(b, r); return x.all ? "all" : x.any ? "part" : "none"; }
  if (!(b.readBy || []).includes(r)) return "none";
  return partPages(b, r) ? "part" : "all";
}
// Samlingens läst-fält räknas fram ur delarna. Saknar delarna sidantal blir delvis läst minst 1 sida (annars syns det inte).
function colReadFields(c, parts) {
  const per = READERS.map((r) => ({ r, ...colReading(c, r, parts) }));
  const read = per.some((x) => x.all);
  const readBy = per.filter((x) => x.any).map((x) => x.r);
  const pagesRead = read || !readBy.length ? 0 : Math.max(1, ...per.filter((x) => x.any).map((x) => x.pages));
  return { read, readBy, pagesRead };
}
// Läggs till i varje commit: ändras en del (läst, sidor, titel, ny, borttagen) räknas samlingens läst-status om.
function collectionSync(changes) {
  const after = new Map(), touched = new Map();
  for (const ch of changes) {
    if (ch.c !== "books") continue;
    const cur = bookById(ch.id);
    const st = ch.a === null ? null : cur ? { ...cur, ...ch.a } : fromDoc(ch.id, ch.a);
    after.set(ch.id, st);
    for (const x of [cur, st]) { const c = x && colForBook(x); if (c) touched.set(c.id, c); }
    if (cur && isCollection(cur)) touched.set(cur.id, cur);
  }
  const out = [];
  for (const [cid, c0] of touched) {
    if (after.has(cid) && after.get(cid) === null) continue;
    const c = after.get(cid) || c0, key = colKey(c.title);
    const ids = new Set([...(colIndex().parts.get(cid) || []).map((p) => p.id), ...[...after.keys()]]);
    const anth = ANTHOLOGY.includes(normName(c.author));
    const inCol = (p) => { const m = p && p.id !== cid && p.title.match(PART_RE); return !!m && colKey(m[1]) === key && (anth || sameAuthor(p.author, c.author)); };
    let parts = [...ids].map((id) => (after.has(id) ? after.get(id) : bookById(id))).filter(inCol);
    // Läst-status satt direkt på samlingen (Redigera markerade, Excel-import) utan att texterna ändras:
    // för den vidare till texterna, så att den inte skrivs över av omräkningen.
    const own0 = changes.find((ch) => ch.c === "books" && ch.id === cid && ch.a);
    const partTouched = changes.some((ch) => ch.c === "books" && ch.id !== cid && inCol(after.get(ch.id) || bookById(ch.id)));
    if (own0 && !partTouched && ("readBy" in own0.a || "read" in own0.a)) {
      const by = "readBy" in own0.a ? own0.a.readBy || [] : own0.a.read ? (c0.readBy || []).length ? c0.readBy : [currentReader() || READERS[0]] : [];
      const want = READERS.filter((r) => by.includes(r));
      parts = parts.map((p) => {
        const ch = bookChange(p.id, { readBy: want, read: want.length > 0, pagesRead: 0, pagesBy: {} });
        if (ch) out.push(ch);
        return { ...p, readBy: want, read: want.length > 0, pagesRead: 0, pagesBy: {} };
      });
    }
    const f = colReadFields(c, parts);
    // Samlingens läsdatum: det som redan står, annars den senaste textens datum när samlingen blir helt läst.
    f.readOn = {};
    for (const r of READERS) {
      if (!colReading(c, r, parts).all) continue;
      const keep = (c.readOn || {})[r];
      if (keep) f.readOn[r] = keep;
      else if (!(own0 && "readOn" in own0.a) && !(isCollection(c0) && colReading(c0, r).all)) {
        const last = parts.map((p) => (p.readOn || {})[r] || "").sort().pop();
        if (last) f.readOn[r] = last;
      }
    }
    const own = changes.find((ch) => ch.c === "books" && ch.id === cid && ch.a);
    if (own) { Object.assign(own.a, f); if (own.b) for (const k of Object.keys(f)) if (!(k in own.b)) own.b[k] = c0[k]; continue; }
    const ch = bookChange(cid, f);
    if (ch) out.push(ch);
  }
  return out;
}
// Databasreglerna har gränser (t.ex. högst 3000 tecken anteckning, 50 taggar, 10 ursprung).
// En enda bok över gränsen skulle stoppa en hel import, så värdena kortas av innan de sparas.
const LIMITS = { author: 300, title: 500, isbn: 20, language: 20, note: 3000, tags: 50, origin: 10, country: 4, readBy: 2, loanTo: 100, series: 200, borrowedFrom: 100, shelf: 100, shelfLevel: 10, genders: 10 };
const clip = (v, n) => String(v ?? "").slice(0, n);
const num = (v) => { const x = Number(v); return Number.isFinite(x) ? Math.round(x) : 0; };
// Seriedel får vara t.ex. 2.5 (novell mellan del 2 och 3).
const num1 = (v) => { const x = Number(String(v ?? "").replace(",", ".")); return Number.isFinite(x) ? Math.round(x * 10) / 10 : 0; };
function cleanFields(f) {
  const o = { ...f };
  for (const k of ["author", "title", "isbn", "language", "note", "loanTo", "series", "borrowedFrom", "shelf", "shelfLevel"]) if (k in o) o[k] = clip(o[k], LIMITS[k]).trim();
  if ("tags" in o) o.tags = [...new Set((o.tags || []).map((t) => clip(t, 100)).filter(Boolean))].slice(0, LIMITS.tags);
  if ("origin" in o) o.origin = [...new Set((o.origin || []).map((t) => clip(t, 100)).filter(Boolean))].slice(0, LIMITS.origin);
  if ("gender" in o) o.gender = GENDERS.includes(o.gender) ? o.gender : "";
  if ("genders" in o) { o.genders = (o.genders || []).slice(0, LIMITS.genders).map((g) => (GENDERS.includes(g) ? g : "")); while (o.genders.length && !o.genders[o.genders.length - 1]) o.genders.pop(); }
  if ("returnDate" in o) o.returnDate = Math.max(0, num(o.returnDate));
  if ("pagesRead" in o) o.pagesRead = Math.max(0, Math.round(num(o.pagesRead)));
  if ("pagesBy" in o) o.pagesBy = cleanPagesBy(o.pagesBy);
  if ("readOn" in o) o.readOn = cleanReadOn(o.readOn);
  if ("favBy" in o) o.favBy = READERS.filter((r) => (o.favBy || []).includes(r));
  if ("returned" in o) o.returned = Math.max(0, num(o.returned));
  if ("awards" in o) o.awards = (o.awards || []).filter((a) => a && /^Q\d+$/.test(a.p)).slice(0, 20).map((a) => ({ p: a.p, y: Number(a.y) || 0, w: clip(String(a.w || ""), 300) }));
  if ("country" in o) o.country = [...new Set((o.country || []).map((c) => String(c).toUpperCase().trim()).filter((c) => /^[A-Z]{2}$/.test(c)))].slice(0, LIMITS.country);
  if ("readBy" in o) o.readBy = [...new Set(o.readBy || [])].filter((n) => READERS.includes(n)).slice(0, LIMITS.readBy);
  if ("pages" in o) o.pages = Math.max(0, num(o.pages));
  if ("year" in o) o.year = num(o.year);
  if ("loanDate" in o) o.loanDate = Math.max(0, num(o.loanDate));
  if ("seriesNo" in o) o.seriesNo = Math.max(-1, num1(o.seriesNo));
  if ("read" in o) o.read = !!o.read;
  return o;
}
const BOOK_FIELDS = ["author", "title", "tags", "read", "isbn", "added", "pages", "language", "note", "readBy", "origin", "year", "loanTo", "loanDate", "series", "seriesNo", "country", "gender", "awards", "genders", "borrowedFrom", "returnDate", "shelf", "shelfLevel", "pagesRead", "pagesBy", "readOn", "favBy", "returned"];
const WISH_FIELDS = ["author", "title", "note", "added", "kind", "isbn", "gift"];
function toData(b) {
  const o = { updatedBy: user ? user.email : "" };
  for (const k of BOOK_FIELDS) o[k] = b[k];
  o.read = !!b.read; o.isbn = b.isbn || ""; o.added = b.added || Date.now();
  for (const k of ["language", "note", "loanTo", "series", "borrowedFrom", "shelf", "shelfLevel"]) o[k] = o[k] || "";
  for (const k of ["readBy", "origin", "tags", "country", "awards", "genders"]) o[k] = o[k] || [];
  o.gender = o.gender || "";
  for (const k of ["pages", "year", "loanDate", "seriesNo", "returnDate", "pagesRead"]) o[k] = o[k] || 0;
  const c = cleanFields(o);
  // Tomma nya fält skickas inte, så att appen fungerar även innan databasreglerna uppdaterats.
  for (const k of ["loanTo", "loanDate", "series", "borrowedFrom", "returnDate", "shelf", "shelfLevel", "pagesRead"]) if (!c[k]) delete c[k];
  if (!c.genders.length) delete c.genders;
  if (!Object.keys(c.pagesBy || {}).length) delete c.pagesBy;
  if (!Object.keys(c.readOn || {}).length) delete c.readOn;
  if (!(c.favBy || []).length) delete c.favBy;
  if (!c.returned) delete c.returned;
  if (!c.series) delete c.seriesNo;
  if (!c.country.length) delete c.country;
  if (!c.gender) delete c.gender;
  if (!c.awards.length) delete c.awards;
  return c;
}
const cleanWish = (w) => {
  const o = { ...w };
  if ("author" in o) o.author = clip(o.author, 300);
  if ("title" in o) o.title = clip(o.title, 500);
  if ("note" in o) o.note = clip(o.note, 1000);
  if ("kind" in o) o.kind = WISH_KINDS.includes(o.kind) ? o.kind : "Skönlitteratur";
  if ("isbn" in o) o.isbn = clip(o.isbn, 20);
  if ("gift" in o) o.gift = !!o.gift;
  return o;
};
const wishData = (w) => { const o = cleanWish({ author: w.author || "", title: w.title || "", note: w.note || "", added: w.added || Date.now(),
  kind: w.kind || "Skönlitteratur", isbn: w.isbn || "", gift: !!w.gift, updatedBy: user ? user.email : "" }); if (!o.gift) delete o.gift; return o; };
// Skrivningar sparas lokalt direkt och synkas när det finns nät.
function writeFailed(err) {
  const code = err && err.code;
  if (code === "not-found") toast("Kunde inte spara: posten har tagits bort på en annan enhet");
  else if (code === "permission-denied") toast("Kunde inte spara: databasen nekade ändringen");
  else if (code === "resource-exhausted") toast("Kunde inte spara: dagens gratiskvot hos Firebase är slut (nollställs kl. 09)");
  else toast("Kunde inte spara: " + (err && err.message ? err.message : err));
}

// ---------- Ändringar och ändringslogg ----------
// Alla ändringar går genom commit(): en lista med { c: "books"|"wishlist", id, b: före, a: efter }.
// b = null betyder ny post, a = null betyder borttagen. Vid uppdatering innehåller b och a bara de ändrade fälten.
// Varje commit sparar en rad i ändringsloggen (samlingen "log") så att den kan ångras därifrån.
const colRef = (c) => (c === "books" ? booksCol : wishCol);
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => k !== "updatedBy").map((k) => [k, o ? o[k] : undefined]));
const sameVal = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const LOG_MAX = 900000;
const whoAmI = () => currentReader() || ((user && user.displayName) || "").trim().split(" ")[0] || "Okänd";
function commit(changes, label, { log = true, sync = true } = {}) {
  changes = changes.filter(Boolean);
  if (!changes.length) return null;
  if (sync) changes = [...changes, ...collectionSync(changes)];
  const by = user ? user.email : "";
  const ops = changes.map((ch) => (batch) => {
    const ref = doc(colRef(ch.c), ch.id);
    if (ch.a === null) batch.delete(ref);
    else if (ch.b === null) batch.set(ref, { ...ch.a, updatedBy: by });
    else batch.update(ref, { ...ch.a, updatedBy: by });
  });
  if (changes.length === 1) {
    const ch = changes[0], ref = doc(colRef(ch.c), ch.id);
    (ch.a === null ? deleteDoc(ref) : ch.b === null ? setDoc(ref, { ...ch.a, updatedBy: by }) : updateDoc(ref, { ...ch.a, updatedBy: by })).catch(writeFailed);
  } else runBatches(ops);
  return log ? writeLog(changes, label) : null;
}
function writeLog(changes, label) {
  if (!logCol) return null;
  const strip = (o) => (o ? Object.fromEntries(Object.entries(o).filter(([k]) => k !== "updatedBy")) : null);
  let json = JSON.stringify(changes.map((ch) => ({ c: ch.c, id: ch.id, b: strip(ch.b), a: strip(ch.a) })));
  let lbl = clip(label || "Ändring", 280);
  // Firestore tillåter högst 1 MiB per dokument (räknat i byte, å/ä/ö tar två).
  if (new TextEncoder().encode(json).length > LOG_MAX) { json = "[]"; lbl = clip(lbl, 240) + " (för stor för att kunna ångras)"; }
  const ref = doc(logCol);
  // Loggen får aldrig stoppa själva ändringen: fel här visas inte.
  setDoc(ref, { at: Date.now(), who: clip(whoAmI(), 40), label: lbl, changes: json, undone: false }).catch(() => {});
  return ref.id;
}
async function runBatches(ops) {
  // Firestore tillåter högst 500 ändringar per batch.
  for (let i = 0; i < ops.length; i += 400) {
    const batch = writeBatch(db);
    ops.slice(i, i + 400).forEach((op) => op(batch));
    batch.commit().catch(writeFailed);
  }
}
const bookById = (id) => books.find((b) => b.id === id) || returned.find((b) => b.id === id);
const wishById = (id) => wishes.find((w) => w.id === id);
const short = (t) => { t = String(t || "Utan titel"); return t.length > 60 ? t.slice(0, 57) + "…" : t; };
// Uppdatering av en bok: bara ändrade fält, med före-värden för loggen.
function bookChange(id, fields) {
  const cur = bookById(id);
  const f = cleanFields(fields);
  // Läsdatum tas bort för den som inte längre har läst hela boken.
  if (cur && !("readOn" in f) && ("readBy" in f || "read" in f || "pagesBy" in f) && Object.keys(cur.readOn).length) f.readOn = nextReadOn(cur, f, false);
  delete f.updatedBy;
  const keys = Object.keys(f).filter((k) => !cur || !sameVal(f[k], cur[k]));
  if (!keys.length) return null;
  return { c: "books", id, b: cur ? pick(cur, keys) : {}, a: pick(f, keys) };
}
function addBookDoc(b) {
  if (!(b.country || []).length) b = { ...b, country: authorCountry(b.author) };
  if (!b.gender) { const o = String(b.author || "").trim() && books.find((x) => x.gender && sameAuthor(x.author, b.author)); if (o) b = { ...b, gender: o.gender, awards: (b.awards || []).length ? b.awards : o.awards }; }
  const id = doc(booksCol).id; commit([{ c: "books", id, b: null, a: toData(b) }], `La till ”${short(b.title)}”`); return id; }
function updateBookDoc(id, fields, label) {
  const ch = bookChange(id, fields);
  if (!ch) return;
  const cur = bookById(id);
  commit([ch], label || `Ändrade ”${short(cur ? cur.title : "")}”: ${fieldNames(Object.keys(ch.a))}`);
}
function wishChange(id, fields) {
  const cur = wishById(id);
  const f = cleanWish(fields);
  delete f.updatedBy;
  const keys = Object.keys(f).filter((k) => !cur || !sameVal(f[k], cur[k]));
  if (!keys.length) return null;
  return { c: "wishlist", id, b: cur ? pick(cur, keys) : {}, a: pick(f, keys) };
}
const wishLabel = (w) => w.title ? `”${short(w.title)}”` : `${displayAuthor(w.author)} (författarskapet)`;
function addWishDoc(w, id = null) { id = id || doc(wishCol).id; commit([{ c: "wishlist", id, b: null, a: wishData(w) }], `Önskelista: la till ${wishLabel(w)}`); return id; }
function updateWishDoc(id, fields) { const ch = wishChange(id, fields); if (ch) commit([ch], `Önskelista: ändrade ${wishLabel(wishById(id) || fields)}`); }
const FIELD_NAMES = { author: "författare", title: "titel", tags: "taggar", read: "läst", readBy: "läst av", isbn: "ISBN", pages: "sidor", language: "språk",
  note: "anteckning", origin: "ursprung", year: "år", loanTo: "utlånad", loanDate: "utlåningsdatum", series: "serie", seriesNo: "del", country: "land", gender: "kön", genders: "kön", awards: "utmärkelser", pagesRead: "lästa sidor", pagesBy: "lästa sidor", readOn: "läsdatum", favBy: "favorit", returned: "återlämnad", borrowedFrom: "inlånad", returnDate: "återlämning", shelf: "hylla", shelfLevel: "hyllplan", kind: "del av listan", gift: "presenttips" };
const fieldNames = (keys) => [...new Set(keys.map((k) => FIELD_NAMES[k] || k))].join(", ");

// ---------- Tillstånd ----------
let query = "";
const selectedTags = new Set();     // övriga taggar (alla måste finnas)
const selectedMeta = new Set(); // metataggar (någon av dem); tom = "Alla". Startvärdet kommer från startvyn nedan.
const selectedCountries = new Set(), excludedCountries = new Set(); // länder (något av dem)
const selectedOrigins = new Set();  // ursprung (något av dem)
let includePolitics = false;
let includeSW = false;              // Star Wars-böckerna (taggen Star Wars) när Fiktion är vald
let showParts = false;              // Samlingstexter: visa delarna ur samlingar i listan
const SW_TAG = "Star Wars";
const isSW = (b) => b.tags.includes(SW_TAG);
const excludedTags = new Set();     // taggar som filtreras bort (andra trycket i filterpanelen)
const excludedOrigins = new Set();  // ursprung som filtreras bort
const SORT_KEY = "bibliotek-sortering";
const SORTS = [["author", "Författare (efternamn)"], ["title", "Titel"], ["year", "Utgivningsår"], ["added", "Senast tillagd"]];
let sortMode = "author";
try { const v = localStorage.getItem(SORT_KEY); if (SORTS.some(([k]) => k === v)) sortMode = v; } catch (e) {}
let loanOnly = false;               // bara utlånade böcker
let borrowedOnly = false;           // bara inlånade böcker
let dupOnly = false;                // böcker vars författare och titel finns på fler än en post
const favFilter = new Set();         // favoriter för någon av de valda läsarna
let awardOnly = false;              // bara prisbelönta författare
const missingFilter = new Set();    // böcker som saknar någon av dessa uppgifter
const MISSING = [["isbn", "ISBN"], ["year", "år"], ["pages", "sidor"], ["origin", "ursprung"], ["country", "land"], ["language", "språk"]];
const isMissing = (b, k) => k === "country" ? !b.country.length : k === "origin" ? !b.origin.length || b.origin.every((o) => o === "Övrigt/Okänd") : !b[k];
let statusFilter = "all";
let ignorePop = 0, guardTimer = null; // bakåtknappen: se syncGuard
let dataVer = 0; // ökar vid varje ändring i böcker/önskelista (för rutor som ritas om när de syns igen)
let statusReader = null; // null = vem som helst, annars "David"/"Felicia"
let langFilter = "all";
// Okänt språk räknas som Övrigt.
const langOf = (b) => (["Svenska", "Engelska", "Ryska"].includes(b.language) ? b.language : "Övrigt");
const expanded = new Set();
let currentSelection = [];
// Startvy: det filter appen öppnas med. Grundinställningen gäller alla; var och en kan spara en egen på sin telefon
// (Inställningar → Startvy). "Rensa filter" går tillbaka till startvyn.
const START_KEY = "bibliotek-startvy";
const DEFAULT_VIEW = { meta: ["Skönlitteratur", "Sakprosa", "Poesi"], politics: false, sw: false, parts: false, status: "all", reader: null, lang: "all" };
function loadStartView() {
  try { const v = JSON.parse(localStorage.getItem(START_KEY) || "null"); if (v && Array.isArray(v.meta)) return { ...DEFAULT_VIEW, ...v, own: true }; } catch (e) {}
  return { ...DEFAULT_VIEW, own: false };
}
function currentView() {
  return { meta: META.filter((m) => selectedMeta.has(m)), politics: includePolitics, sw: includeSW, parts: showParts, status: statusFilter, reader: statusReader, lang: langFilter };
}
// Alla metataggar valda betyder samma sak som "Alla" (inget kategorifilter).
function applyView(v) {
  selectedMeta.clear();
  const meta = (v.meta || []).filter((m) => META.includes(m));
  if (meta.length < META.length) meta.forEach((m) => selectedMeta.add(m));
  includePolitics = !!v.politics;
  includeSW = !!v.sw;
  showParts = !!v.parts;
  statusFilter = ["all", "unread", "partial", "read"].includes(v.status) ? v.status : "all";
  statusReader = statusFilter === "all" || statusFilter === "partial" ? null : READERS.includes(v.reader) ? v.reader : null;
  langFilter = v.lang || "all";
}
function viewSummary(v) {
  const meta = (v.meta || []).filter((m) => META.includes(m));
  const cats = !meta.length || meta.length === META.length ? "Alla" : meta.join(", ") + (meta.includes("Sakprosa") && v.politics ? " (inkl. politik)" : "") + (meta.includes("Fiktion") && v.sw ? " (inkl. Star Wars)" : "");
  const st = { all: "Alla", unread: "Olästa", partial: "Delvis", read: "Lästa" }[v.status] || "Alla";
  return `${cats} · ${st}${v.reader ? " av " + v.reader : ""}${v.lang && v.lang !== "all" ? " · " + v.lang : ""}${v.parts ? " · med samlingstexter" : ""}`;
}
applyView(loadStartView());
let selectMode = false;             // markera flera böcker (massredigering, tipslista)
const selected = new Set();
let giftOnly = false;               // önskelistan: bara presenttips

// ---------- Länder ----------
// Lagras som ISO-koder (t.ex. ["RU", "US"]) per bok men sätts per författare. Namnen visas på svenska.
const ISO2 = "AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW".split(" ");
let regionNames = null;
try { regionNames = new Intl.DisplayNames(["sv"], { type: "region" }); } catch (e) {}
const countryName = (c) => { try { return (regionNames && regionNames.of(c)) || c; } catch (e) { return c; } };
const countriesText = (b) => b.country.map(countryName).join(", ");
const COUNTRY_ALIASES = { england: "GB", skottland: "GB", wales: "GB", nordirland: "GB", uk: "GB", britannien: "GB", usa: "US", amerika: "US",
  sovjet: "RU", sovjetunionen: "RU", ryssland: "RU", tjeckoslovakien: "CZ", holland: "NL", "vasttyskland": "DE", "osttyskland": "DE", preussen: "DE",
  "osterrike-ungern": "AT", jugoslavien: "RS", persien: "IR", burma: "MM", "elfenbenskusten": "CI", kosovo: "XK" };
let countryIndex = null;
function countryCode(s) {
  const k = fold(String(s || "").trim());
  if (!k) return "";
  if (!countryIndex) {
    countryIndex = new Map(Object.entries(COUNTRY_ALIASES));
    let en = null; try { en = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) {}
    for (const c of [...ISO2, "XK"]) { countryIndex.set(c.toLowerCase(), c); countryIndex.set(fold(countryName(c)), c); if (en) try { countryIndex.set(fold(en.of(c)), c); } catch (e) {} }
  }
  return countryIndex.get(k) || "";
}
const parseCountries = (s) => [...new Set(String(s || "").split(/[,;/&]| och | and /).map(countryCode).filter(Boolean))];
// Samma land för alla böcker av en författare: nya böcker ärver det som redan finns.
// Gäller inte antologier: de har olika författare, så landet får inte smitta mellan dem.
const authorCountry = (author) => { const b = String(author || "").trim() && !ANTHOLOGY.includes(normName(author)) && books.find((x) => x.country.length && sameAuthor(x.author, author)); return b ? [...b.country] : []; };
// Övriga böcker av samma författare som har ett annat land (för att hålla landet lika per författare).
const otherCountryChanges = (author, country, exceptId) => country.length && !ANTHOLOGY.includes(normName(author)) ? books.filter((x) => x.id !== exceptId && sameAuthor(x.author, author) && !sameVal(x.country, country))
  .map((x) => bookChange(x.id, { country })).filter(Boolean) : [];
let countryListMade = false;
function ensureCountryList() {
  if (countryListMade) return;
  countryListMade = true;
  const dl = document.createElement("datalist");
  dl.id = "countryList";
  dl.innerHTML = [...ISO2, "XK"].map((c) => countryName(c)).filter((n) => n.length > 2).sort(collator.compare).map((n) => `<option value="${esc(n)}">`).join("");
  document.body.appendChild(dl);
}
// Noveller i en novellsamling (taggarna Antologi + Noveller, titel "… (i Samlingen)" eller samma titel som samlingen)
// räknas som EN bok per land och samling på kartan och i landsstatistiken. Romansamlingar (t.ex. Brontë) saknar
// taggen Noveller och räknas som vanligt.
const storyCollection = (b) => {
  const col = collectionOf(b);
  if (col) return "id:" + col.id;
  if (!b.tags.includes("Antologi") || !b.tags.includes("Noveller")) return "";
  const m = b.title.match(/\(i ([^)]+)\)\s*$/);
  return normName(m ? m[1] : b.title);
};
function countryUnits(list) {
  const seen = new Set(), m = new Map();
  for (const b of list) {
    if (isCollection(b)) continue; // samlingens länder räknas via dess texter
    const col = storyCollection(b);
    for (const c of b.country) {
      if (col) { const k = c + "|" + col; if (seen.has(k)) continue; seen.add(k); }
      m.set(c, (m.get(c) || 0) + 1);
    }
  }
  return m;
}
const REGION_OF = new Map(Object.entries({
  "Norden": "SE NO DK FI IS FO GL AX",
  "Brittiska öarna": "GB IE IM JE GG",
  "Västeuropa": "FR BE NL LU DE AT CH LI MC",
  "Sydeuropa": "ES PT IT GR MT SM VA AD CY GI",
  "Östeuropa": "RU UA BY PL CZ SK HU RO BG MD EE LV LT SI HR BA RS ME MK AL XK GE AM AZ",
  "Nordamerika": "US CA",
  "Latinamerika": "MX GT BZ HN SV NI CR PA CU DO HT JM TT BB BS DM GD LC VC AG KN PR CO VE EC PE BO CL AR UY PY BR GY SR GF",
  "Mellanöstern och Nordafrika": "TR IL PS LB SY IQ IR JO SA AE KW QA BH OM YE EG LY TN DZ MA EH",
  "Afrika": "NG GH SN ML NE BF CI LR SL GN GW GM MR CV TG BJ CM TD CF CG CD GA GQ ST SD SS ET ER DJ SO KE UG TZ RW BI MW ZM ZW MZ AO NA BW ZA LS SZ MG MU SC KM",
  "Asien": "CN JP KR KP TW HK MO MN IN PK BD LK NP BT MV AF KZ UZ TM KG TJ VN TH KH LA MM MY SG ID PH BN TL",
  "Oceanien": "AU NZ PG FJ SB VU WS TO KI TV NR PW FM MH"
}).flatMap(([r, cs]) => cs.split(" ").map((c) => [c, r])));
// "Varifrån böckerna kommer": stora länder var för sig, de små ihopslagna i regioner (efter land, inte ursprungstagg).
const BIG_SHARE = 0.03; // minst 3 % av böckerna (och minst 2 böcker) för att visas som eget land
function originRows(all) {
  const units = countryUnits(all), n = statBooks(all).length;
  const thr = Math.max(2, Math.ceil(BIG_SHARE * n));
  const big = [...units].filter(([, k]) => k >= thr);
  const bigSet = new Set(big.map(([c]) => c));
  const regions = new Map();
  for (const [c, k] of units) {
    if (bigSet.has(c)) continue;
    const r = REGION_OF.get(c) || "Övriga världen";
    if (!regions.has(r)) regions.set(r, { k: 0, cs: [] });
    regions.get(r).k += k; regions.get(r).cs.push(c);
  }
  const rows = big.map(([c, k]) => ({ label: countryName(c), k, open: () => countryPopup(c) }));
  for (const [r, { k, cs }] of regions) {
    if (cs.length === 1) { rows.push({ label: countryName(cs[0]), k, open: () => countryPopup(cs[0]) }); continue; }
    const label = [...bigSet].some((c) => REGION_OF.get(c) === r) ? `Övriga ${r}` : r;
    const names = cs.sort((a, b) => units.get(b) - units.get(a)).map(countryName);
    rows.push({ label, k, sub: names.join(", "), open: () => bookListPopup(`${label}: ${names.join(", ")}`, books.filter((b) => b.country.some((c) => cs.includes(c))), true) });
  }
  return rows.sort((a, b) => b.k - a.k || collator.compare(a.label, b.label));
}
function countryCounts() {
  const m = new Map();
  for (const b of books) for (const c of b.country) m.set(c, (m.get(c) || 0) + 1);
  return [...m.entries()].sort((a, b) => collator.compare(countryName(a[0]), countryName(b[0])));
}
function tagCounts() {
  const m = new Map();
  for (const b of books) for (const t of b.tags) m.set(t, (m.get(t) || 0) + 1);
  return [...m.entries()].sort((a, b) => collator.compare(a[0], b[0]));
}
function originCounts() {
  const m = new Map();
  for (const b of books) for (const o of b.origin) m.set(o, (m.get(o) || 0) + 1);
  return [...m.entries()].sort((a, b) => collator.compare(a[0], b[0]));
}
// Titlar jämförs "naturligt": Del 2 före Del 10, och romerska siffror (Anna Karenina II) som tal.
const natCollator = new Intl.Collator("sv", { sensitivity: "accent", numeric: true });
const ROMAN = { i: 1, v: 5, x: 10, l: 50, c: 100 };
function romanToInt(r) { let n = 0; for (let i = 0; i < r.length; i++) { const v = ROMAN[r[i]], w = ROMAN[r[i + 1]] || 0; n += v < w ? -v : v; } return n; }
const natTitle = (t) => String(t || "").replace(/\b([ivxlc]+)\b/gi, (m) => /^(i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii|xiii|xiv|xv|xx|xxx|l|c)$/i.test(m) ? String(romanToInt(m.toLowerCase())).padStart(3, "0") : m);
const titleCmp = (a, b) => natCollator.compare(natTitle(a.title), natTitle(b.title));
// Inom en författare: utgivningsår först (så bokserier som Wheel of Time hamnar i ordning), böcker utan år sist.
const yearCmp = (a, b) => (a.year || 99999) - (b.year || 99999);
// Bokserier: en serie hålls ihop och står vid sitt första utgivningsår, inom serien i delnummerordning.
const seriesKey = (b) => b.series ? groupKey(b) + "|" + b.series.trim().toLowerCase() : "";
function sortByAuthor(list) {
  const sy = new Map();
  for (const b of list) if (b.series) { const k = seriesKey(b), y = b.year || 99999; sy.set(k, Math.min(sy.get(k) ?? 99999, y)); }
  const eff = (b) => (b.series ? sy.get(seriesKey(b)) : b.year || 99999);
  const ka = new Map(list.map((b) => [b, authorSortKey(b)]));
  return list.slice().sort((a, b) => collator.compare(ka.get(a), ka.get(b)) || eff(a) - eff(b) ||
    (a.series && seriesKey(a) === seriesKey(b) ? (a.seriesNo >= 0 ? a.seriesNo : 999) - (b.seriesNo >= 0 ? b.seriesNo : 999) : collator.compare(seriesKey(a), seriesKey(b))) ||
    yearCmp(a, b) || titleCmp(a, b));
}

// Dubbletter: samma titel och minst en gemensam författare på två poster, oavsett namnordning, skiljetecken och accenter. "(i Samlingen)" räknas inte
// som del av titeln, men en text med samma namn som sin egen samling är ingen dubblett.
let dupCache = { books: null };
function dupIds() {
  if (dupCache.books === books) return dupCache.ids;
  const by = new Map(), key = (t) => fold(t).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  for (const b of books) {
    const c = collectionOf(b), k = key(c ? partTitle(b) : b.title);
    if (!k || (c && key(c.title) === k)) continue;
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(b);
  }
  const ids = new Set(), who = (b) => { const n = personNames(b).map(normName); return n.length ? n : [normName(b.author)]; };
  for (const l of by.values()) for (const b of l.length > 1 ? l : []) if (l.some((x) => x !== b && who(x).some((n) => who(b).includes(n)))) ids.add(b.id);
  dupCache = { books, ids };
  return dupCache.ids;
}
// Läst-filtret (Alla / Olästa / Delvis / Lästa, ev. för en läsare).
function statusMatch(b) {
  if (statusFilter === "read") return statusReader ? readFor(b, statusReader) === "all" : b.read;
  if (statusFilter === "unread") return statusReader ? readFor(b, statusReader) === "none" : !b.read && !isPartial(b);
  // Delvis utan läsare: någon har läst en del (för samlingar per läsare, även om den andra läst allt).
  if (statusFilter === "partial") return statusReader ? readFor(b, statusReader) === "part" : isPartial(b) || READERS.some((r) => readFor(b, r) === "part");
  return true;
}
let textCache = {};
function searchText(b) {
  if (textCache.books !== books || textCache.shelf !== shelfCfg || textCache.org !== orgNames) textCache = { books, shelf: shelfCfg, org: orgNames, m: new WeakMap() };
  let t = textCache.m.get(b);
  if (t === undefined) {
    t = [b.author, displayAuthor(b.author), b.title, ...b.tags, ...b.origin, ...b.country.map(countryName), b.note, ...(b.readBy || []), b.series, b.loanTo, b.borrowedFrom,
      shelfCfg.on ? shelfName(shelfOf(b)) : ""].map(fold).join("\n");
    textCache.m.set(b, t);
  }
  return t;
}
function matches(b, q) {
  if (selectedMeta.size && !b.tags.some((t) => selectedMeta.has(t))) return false;
  if (selectedMeta.has("Sakprosa") && !includePolitics && politicsOnly(b)) return false;
  if (selectedMeta.has("Fiktion") && !includeSW && isSW(b)) return false;
  if (selectedOrigins.size && !b.origin.some((o) => selectedOrigins.has(o))) return false;
  if (excludedOrigins.size && b.origin.some((o) => excludedOrigins.has(o))) return false;
  if (selectedCountries.size && !b.country.some((c) => selectedCountries.has(c))) return false;
  if (excludedCountries.size && b.country.some((c) => excludedCountries.has(c))) return false;
  if (excludedTags.size && b.tags.some((t) => excludedTags.has(t))) return false;
  for (const t of selectedTags) if (!b.tags.includes(t)) return false;
  if (!statusMatch(b)) return false;
  if (langFilter !== "all" && langOf(b) !== langFilter) return false;
  if (loanOnly && !b.loanTo) return false;
  if (borrowedOnly && !isBorrowed(b)) return false;
  if (awardOnly && !b.awards.length) return false;
  if (dupOnly && !dupIds().has(b.id)) return false;
  if (favFilter.size && !b.favBy.some((r) => favFilter.has(r))) return false;
  if (missingFilter.size && ![...missingFilter].some((k) => isMissing(b, k))) return false;
  return queryMatch(q, (t) => {
    const sp = specialTerm(t);
    if (sp) return sp(b);
    return searchText(b).includes(fold(t)) || (b.isbn || "").includes(t);
  });
}
// Särskilda sökord: år ("1900-1950", ">1900", "<1800"), sidor (">500 s", "<150 s", "200-300 s") och "läst"/"oläst".
// Kan kombineras med ; och - som vanligt: "ryskt; 1850-1900; -läst".
function specialTerm(t) {
  const s = t.trim().toLowerCase().replace(/\s+/g, " ");
  if (s === "läst" || s === "last") return (b) => b.read;
  if (s === "oläst" || s === "olast") return (b) => !b.read && !isPartial(b);
  if (s === "delvis" || s === "delvis läst" || s === "delvis last") return (b) => isPartial(b) || READERS.some((r) => readFor(b, r) === "part");
  if (s === "favorit" || s === "favoriter") return (b) => b.favBy.length > 0;
  const PG = "\\s*(s|s\\.|sid|sid\\.|sidor)$";
  let m = s.match(new RegExp("^(\\d+)\\s*[-–]\\s*(\\d+)" + PG));
  if (m) { const lo = +m[1], hi = +m[2]; return (b) => b.pages > 0 && b.pages >= Math.min(lo, hi) && b.pages <= Math.max(lo, hi); }
  m = s.match(new RegExp("^([<>]=?)\\s*(\\d+)" + PG));
  if (m) return cmpTerm(m[1], +m[2], (b) => b.pages);
  m = s.match(/^(\d{1,4})\s*[-–]\s*(\d{1,4})$/);
  if (m) { const lo = +m[1], hi = +m[2]; return (b) => !!b.year && b.year >= Math.min(lo, hi) && b.year <= Math.max(lo, hi); }
  m = s.match(/^([<>]=?)\s*(\d{1,4})$/);
  if (m) return cmpTerm(m[1], +m[2], (b) => b.year);
  return null;
}
const cmpTerm = (op, n, get) => (b) => { const v = get(b); if (!v) return false; return op === ">" ? v > n : op === ">=" ? v >= n : op === "<" ? v < n : v <= n; };
// Sökning: semikolon delar upp i flera villkor som alla måste uppfyllas; "-ord" utesluter träffar på ordet.
// "ryskt; poli" = ryskt OCH poli · "ryskt; -poli" = ryskt men inte poli.
function queryMatch(q, test) {
  for (const raw of String(q || "").split(";")) {
    const t = raw.trim();
    if (!t || t === "-") continue;
    if (t[0] === "-") { const n = t.slice(1).trim(); if (n && test(n)) return false; }
    else if (!test(t)) return false;
  }
  return true;
}

// ---------- Rendering ----------
// Typ-raden: "Alla" = inget kategorifilter (bara "Alla" markerad, alla böcker visas, även politisk sakprosa).
// Tryck på en kategori → bara den. Avmarkeras sista kategorin → tillbaka till "Alla". Används i huvudvyn och i filterrutan.
function metaChips(el, counts, changed) {
  const chip = (label, on, onclick, cls = "") => {
    const c = document.createElement("button");
    c.className = "chip" + (on ? " on" : "") + (cls ? " " + cls : "");
    c.textContent = label;
    c.onclick = onclick;
    el.appendChild(c);
    return c;
  };
  const allOn = selectedMeta.size === 0;
  chip("Alla", allOn, () => { if (!allOn) { selectedMeta.clear(); changed(); } }, "all-meta");
  for (const m of META) {
    const c = chip(m, selectedMeta.has(m), () => {
      selectedMeta.has(m) ? selectedMeta.delete(m) : selectedMeta.add(m);
      if (selectedMeta.size === META.length) selectedMeta.clear(); // alla valda = "Alla"
      changed();
    });
    c.insertAdjacentHTML("beforeend", `<small>${counts.get(m) || 0}</small>`);
    if (m === "Sakprosa" && selectedMeta.has("Sakprosa")) {
      const n = books.filter(politicsOnly).length;
      const t = chip(`Inkl. politik ${n}`, includePolitics, () => { includePolitics = !includePolitics; changed(); }, "toggle");
      t.title = "Sakprosa med taggen Socialism, Anarkism eller Antikolonialism";
    }
    if (m === "Fiktion" && selectedMeta.has("Fiktion")) {
      const n = books.filter(isSW).length;
      if (n) {
        const t = chip(`Inkl. Star Wars ${n}`, includeSW, () => { includeSW = !includeSW; changed(); }, "toggle");
        t.title = "Böcker med taggen Star Wars";
      }
    }
  }
  // Samlingstexter (sist): av = bara samlingen syns, på = även texterna i samlingarna.
  const np = colIndex().partOf.size;
  if (np) {
    const t = chip(`Samlingstexter ${np}`, showParts, () => { showParts = !showParts; changed(); }, "toggle parts-chip");
    t.title = "Visa texterna i samlingar (noveller, dikter m.m.) som egna rader";
  }
}
function renderChips() {
  const counts = new Map(tagCounts());
  const origins = new Map(originCounts());
  for (const t of [...selectedTags]) if (!counts.has(t)) selectedTags.delete(t);
  for (const o of [...selectedOrigins]) if (!origins.has(o)) selectedOrigins.delete(o);
  for (const t of [...excludedTags]) if (!counts.has(t)) excludedTags.delete(t);
  for (const o of [...excludedOrigins]) if (!origins.has(o)) excludedOrigins.delete(o);
  const cset = new Set(books.flatMap((b) => b.country));
  for (const c of [...selectedCountries]) if (!cset.has(c)) selectedCountries.delete(c);
  for (const c of [...excludedCountries]) if (!cset.has(c)) excludedCountries.delete(c);
  // Rad 3: metataggar
  const el = $("chips");
  el.style.display = books.length ? "flex" : "none";
  el.classList.add("labeled");
  el.innerHTML = `<span class="flab">Typ</span>`;
  metaChips(el, counts, () => { renderChips(); renderList(); });
  // Rad 4: aktiva filter från filterpanelen
  const act = $("activeFilters");
  const active = [
    ...(statusFilter !== "all" ? [["s", statusText()]] : []),
    ...(langFilter !== "all" ? [["l", langFilter]] : []),
    ...(loanOnly ? [["loan", "Utlånade"]] : []),
    ...(borrowedOnly ? [["bor", "Inlånade"]] : []),
    ...(awardOnly ? [["award", "Prisbelönta"]] : []),
    ...[...favFilter].map((r) => ["fav", r]),
    ...(dupOnly ? [["dup", "Dubbletter"]] : []),
    ...[...missingFilter].map((k) => ["m", k]),
    ...[...selectedOrigins].map((o) => ["o", o]), ...[...excludedOrigins].map((o) => ["xo", o]),
    ...[...selectedCountries].map((o) => ["c", o]), ...[...excludedCountries].map((o) => ["xc", o]),
    ...[...selectedTags].map((t) => ["t", t]), ...[...excludedTags].map((t) => ["xt", t])];
  act.style.display = active.length ? "flex" : "none";
  act.innerHTML = "";
  const sets = { o: selectedOrigins, t: selectedTags, xo: excludedOrigins, xt: excludedTags, c: selectedCountries, xc: excludedCountries };
  for (const [k, v] of active) {
    const c = document.createElement("button");
    c.className = "chip removable " + (k.startsWith("x") ? "excluded" : "on");
    c.textContent = (k.startsWith("x") ? "Ej " : "") + (k === "fav" ? `${v}s favoriter` : k === "m" ? "Saknar " + MISSING.find((x) => x[0] === v)[1] : k.endsWith("c") ? countryName(v) : v) + " ✕";
    c.onclick = () => {
      if (k === "s") { statusFilter = "all"; statusReader = null; } else if (k === "l") langFilter = "all"; else if (k === "loan") loanOnly = false; else if (k === "bor") borrowedOnly = false; else if (k === "award") awardOnly = false; else if (k === "fav") favFilter.delete(v); else if (k === "dup") dupOnly = false; else if (k === "m") missingFilter.delete(v); else sets[k].delete(v);
      renderChips(); renderList();
    };
    act.appendChild(c);
  }
  if (active.length > 1) {
    const r = document.createElement("button");
    r.className = "btn-text small";
    r.textContent = "Rensa";
    r.onclick = clearFilters;
    act.appendChild(r);
  }
  filterCount = active.length;
  const badge = $("filterBadge");
  badge.textContent = active.length || "";
  badge.style.display = active.length ? "" : "none";
  $("filterBtn").classList.toggle("on", active.length > 0);
}

let filterCount = 0; // antal aktiva val i filterpanelen (märket på filterikonen)
// Rensa: tillbaka till startvyn (den egna om en sådan är sparad) och inga filter från filterpanelen.
function clearFilters() {
  selectedOrigins.clear(); selectedTags.clear(); excludedOrigins.clear(); excludedTags.clear();
  selectedCountries.clear(); excludedCountries.clear();
  loanOnly = false; borrowedOnly = false; awardOnly = false; favFilter.clear(); dupOnly = false; missingFilter.clear();
  applyView(loadStartView());
  syncStatusUI();
  renderChips(); renderList();
}
// Filterpanel: Läst, Typ, Taggar (alla valda), Ursprung (något av), Land, Språk och Övrigt.
// Tryck en gång = visa bara dessa, två gånger = filtrera bort dem, tre gånger = av.
// Rubrikerna i filterpanelen fälls ut/in; Land och Övrigt är stängda från början. Valet gäller tills appen laddas om.
const filterOpen = { "Läst": true, "Typ": true, "Ursprung": true, "Taggar": true, "Land": false, "Språk": false, "Övrigt": false };
function openFilters() {
  const body = document.createElement("div");
  body.className = "filters";
  const draw = () => {
    body.innerHTML = "";
    // Returnerar om sektionen är utfälld. En stängd sektion visar hur många val som är aktiva.
    const head = (title, hint, active = 0) => {
      const open = filterOpen[title] !== false;
      const h = document.createElement("button");
      h.type = "button";
      h.className = "f-head" + (open ? " open" : "");
      h.setAttribute("aria-expanded", open);
      h.innerHTML = `<svg class="chev" viewBox="0 0 24 24"><path d="M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6z"/></svg><span>${esc(title)}</span>` +
        (active ? `<b class="f-act">${active}</b>` : "") + (open && hint ? `<small>${esc(hint)}</small>` : "");
      h.onclick = () => { filterOpen[title] = !open; draw(); };
      body.appendChild(h);
      return open;
    };
    const refresh = () => { draw(); renderChips(); renderList(); };
    // Läst: Alla | Olästa | Delvis | Lästa (Olästa/Lästa frågar vems läsning som gäller).
    if (head("Läst", "", statusFilter !== "all" ? 1 : 0)) {
      const g = document.createElement("div");
      g.className = "segmented f-status";
      for (const k of ["all", "unread", "partial", "read"]) {
        const c = document.createElement("button");
        c.dataset.s = k;
        if (statusFilter === k) c.className = "on";
        c.textContent = STATUS_LABEL[k] + (statusFilter === k && statusReader ? " · " + statusReader : "");
        c.onclick = () => pickStatus(k, draw);
        g.appendChild(c);
      }
      body.appendChild(g);
    }
    // Typ: samma val som raden i huvudvyn.
    if (head("Typ", "", selectedMeta.size ? 1 : 0)) {
      const g = document.createElement("div");
      g.className = "sugg f-meta";
      metaChips(g, new Map(tagCounts()), refresh);
      body.appendChild(g);
    }
    const section = (title, hint, entries, inc, exc, label = (v) => v) => {
      if (!head(title, hint, inc.size + exc.size)) return;
      const g = document.createElement("div");
      g.className = "sugg";
      for (const [v, n] of entries) {
        const c = document.createElement("button");
        const st = inc.has(v) ? "on" : exc.has(v) ? "excluded" : "";
        c.className = "chip " + st;
        c.textContent = (st === "excluded" ? "Ej " : "") + `${label(v)} (${n})`;
        c.onclick = () => {
          if (inc.has(v)) { inc.delete(v); exc.add(v); }
          else if (exc.has(v)) exc.delete(v);
          else inc.add(v);
          refresh();
        };
        g.appendChild(c);
      }
      if (!entries.length) g.innerHTML = `<p class="muted">Inga ännu.</p>`;
      body.appendChild(g);
    };
    const tags = tagCounts().filter(([t]) => !META.includes(t));
    section("Taggar", "1 tryck: visa (alla valda) · 2: dölj · 3: av", tags, selectedTags, excludedTags);
    section("Ursprung", "1 tryck: visa · 2: dölj · 3: av", originCounts(), selectedOrigins, excludedOrigins);
    section("Land", "1 tryck: visa · 2: dölj · 3: av", countryCounts(), selectedCountries, excludedCountries, countryName);
    // Språk: ett val åt gången
    const lgOpen = head("Språk", "", langFilter !== "all" ? 1 : 0);
    const lg = document.createElement("div");
    lg.className = "sugg";
    const lc = new Map();
    for (const b of books) lc.set(langOf(b), (lc.get(langOf(b)) || 0) + 1);
    for (const [v, label] of [["all", "Alla"], ...["Svenska", "Engelska", "Ryska", "Övrigt"].map((x) => [x, `${x} (${lc.get(x) || 0})`])]) {
      const c = document.createElement("button");
      c.className = "chip" + (langFilter === v ? " on" : "");
      c.textContent = label;
      c.onclick = () => { langFilter = v; refresh(); };
      lg.appendChild(c);
    }
    if (lgOpen) body.appendChild(lg);
    // Övrigt: utlånade och böcker som saknar uppgifter (någon av de valda).
    const oOpen = head("Övrigt", "", (loanOnly ? 1 : 0) + (borrowedOnly ? 1 : 0) + (awardOnly ? 1 : 0) + favFilter.size + (dupOnly ? 1 : 0) + missingFilter.size);
    const og = document.createElement("div");
    og.className = "sugg";
    const toggleChip = (label, on, fn) => { const c = document.createElement("button"); c.className = "chip" + (on ? " on" : ""); c.textContent = label; c.onclick = () => { fn(); refresh(); }; og.appendChild(c); };
    for (const r of READERS) toggleChip(`★ ${r}s favoriter (${books.filter((b) => b.favBy.includes(r)).length})`, favFilter.has(r), () => { favFilter.has(r) ? favFilter.delete(r) : favFilter.add(r); });
    toggleChip(`Utlånade (${books.filter((b) => b.loanTo).length})`, loanOnly, () => { loanOnly = !loanOnly; });
    toggleChip(`Inlånade (${books.filter(isBorrowed).length})`, borrowedOnly, () => { borrowedOnly = !borrowedOnly; });
    toggleChip(`Prisbelönta (${books.filter((b) => b.awards.length).length})`, awardOnly, () => { awardOnly = !awardOnly; });
    // Dubbletter söks i hela biblioteket, så typ- och läst-filtren nollställs när det slås på.
    toggleChip(`Dubbletter (${dupIds().size})`, dupOnly, () => { dupOnly = !dupOnly; if (dupOnly) { selectedMeta.clear(); statusFilter = "all"; statusReader = null; langFilter = "all"; } });
    for (const [k, label] of MISSING) toggleChip(`Saknar ${label} (${books.filter((b) => isMissing(b, k)).length})`, missingFilter.has(k),
      () => { missingFilter.has(k) ? missingFilter.delete(k) : missingFilter.add(k); });
    if (oOpen) body.appendChild(og);
    const n = selectedOrigins.size + selectedTags.size + excludedOrigins.size + excludedTags.size + selectedCountries.size + excludedCountries.size + (langFilter !== "all" ? 1 : 0) + (loanOnly ? 1 : 0) + (borrowedOnly ? 1 : 0) + (awardOnly ? 1 : 0) + favFilter.size + (dupOnly ? 1 : 0) + missingFilter.size;
    const foot = document.createElement("div");
    foot.className = "f-foot";
    const res = document.createElement("p");
    res.className = "muted";
    res.textContent = `${plural(books.filter((b) => matches(b, query.toLowerCase())).length)} matchar`;
    foot.appendChild(res);
    if (n || statusFilter !== "all") {
      const r = document.createElement("button");
      r.className = "btn-text small";
      r.textContent = "Rensa filter";
      r.onclick = () => { clearFilters(); draw(); };
      foot.appendChild(r);
    }
    // Startvyn (Typ, Inkl. politik, Läst och språk) sparas på den här telefonen.
    const sv = document.createElement("button");
    sv.className = "btn-text small";
    sv.textContent = "Spara som startvy";
    sv.onclick = () => {
      const now = currentView();
      try { localStorage.setItem(START_KEY, JSON.stringify(now)); snackbar(`Startvyn sparad: ${viewSummary(now)}`); } catch (e) { snackbar("Kunde inte spara startvyn"); }
    };
    foot.appendChild(sv);
    body.appendChild(foot);
  };
  draw();
  dialog({ title: "Filter", body, buttons: [{ label: "Klar" }] });
}

// Läst-knappen utgår från den som läser på enheten: grön = jag har läst, gul = bara den andra, grå = ingen.
function readState(b) {
  const me = currentReader(), by = b.readBy || [];
  if (me && isCollection(b)) {
    const mine = readFor(b, me), oth = READERS.filter((r) => r !== me).map((r) => readFor(b, r));
    return mine === "all" ? "me" : mine === "part" ? "pme" : oth.includes("all") ? "other" : oth.includes("part") ? "pother" : "none";
  }
  if (isPartial(b)) return !me || by.includes(me) || !by.length ? "pme" : "pother";
  if (me && by.includes(me)) return partPages(b, me) ? "pme" : "me";
  if (b.read) return me ? "other" : "me";
  return "none";
}
function readButton(b) {
  const st = readState(b), me = currentReader();
  const others = (b.readBy || []).filter((n) => n !== me);
  if (st === "pme" || st === "pother") {
    const pr = isCollection(b) ? colReading(b, st === "pme" ? me : READERS.find((r) => readFor(b, r) === "part")).pages : (me && partPages(b, me)) || b.pagesRead;
    const lbl = isCollection(b) ? `Delvis läst (${pr}${b.pages ? " av " + b.pages : ""} s.) – välj lästa texter` : `Delvis läst (${pr}${b.pages ? " av " + b.pages : ""} s.) – markera som läst`;
    return `<button class="icon-btn read-btn ${st === "pme" ? "on" : "other"}" aria-label="${esc(lbl)}" title="${esc(lbl)}">${ICON_PARTIAL}</button>`;
  }
  const label = st === "me" ? "Markera som oläst för " + (me || "dig") : st === "other" ? `Läst av ${others.join(" och ") || "någon annan"} – markera som läst av ${me}` : "Markera som läst";
  return `<button class="icon-btn read-btn ${st === "me" ? "on" : st === "other" ? "other" : ""}" aria-label="${esc(label)}" title="${esc(label)}">${st === "none" ? ICON_UNREAD : ICON_READ}</button>`;
}
// Sökning utan hänsyn till accenter: "kristof" hittar "Kristóf", "zizek" hittar "Žižek".
const FOLD = { "ø": "o", "æ": "ae", "œ": "oe", "ł": "l", "đ": "d", "ß": "ss", "ı": "i" };
const fold = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[øæœłđßı]/g, (c) => FOLD[c]);
const MONTHS = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
const fmtDate = (ms) => { const d = new Date(ms); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
// Serieraden visas inte när titeln redan börjar med serienamnet (flerbandsverk: "Krig och fred, del 2").
const seriesText = (b) => !b.series || b.title.toLowerCase().startsWith(b.series.trim().toLowerCase()) ? "" :
  b.series + (b.seriesNo >= 0 ? ", del " + String(b.seriesNo).replace(".", ",") : "");
// ---------- Utmärkelser ----------
// Priserna ligger på varje bok men gäller författaren; ett pris med verk (w) gäller också den boken.
const AWARD_NAME = new Map(AWARDS);
// Länktext som alltid visar källan: "Läs mer på Wikipedia", "Läs mer på Google Books" …
const srcLabel = (x) => `Läs mer på ${x.src === "engelska Wikipedia" || (!x.src && x.lang === "en") ? "Wikipedia (engelska)" : x.src || "Wikipedia"}`;
const GENDER_NAME = { K: "Kvinna", M: "Man", "Ö": "Övrigt", U: "Okänd", X: "Organisation" };
const awardText = (a) => `${AWARD_NAME.get(a.p) || "Pris"}${a.y ? " " + a.y : ""}`;
const bookAward = (b) => b.awards.find((a) => a.w && a.w.split("|").some((t) => sameTitle(b.title, t)));
const awardsOpen = new Set();
function awardLine(gb, key) {
  const aw = gb.reduce((m, b) => (b.awards.length > m.length ? b.awards : m), []);
  if (!aw.length) return null;
  const d = document.createElement("div");
  d.className = "award-line";
  const draw = () => {
    const all = awardsOpen.has(key);
    d.innerHTML = `${ICON_AWARD}<span>${esc((all ? aw : aw.slice(0, 1)).map(awardText).join(" · "))}</span>` +
      (aw.length > 1 ? ` <button class="award-more">${all ? "visa färre" : `och ${aw.length - 1} till`}</button>` : "");
    const m = d.querySelector(".award-more");
    if (m) m.onclick = (e) => { e.stopPropagation(); awardsOpen.has(key) ? awardsOpen.delete(key) : awardsOpen.add(key); draw(); };
  };
  draw();
  return d;
}
// Stjärna: fylld = min favorit, ofylld = bara den andras.
const favMark = (b) => { if (!b.favBy.length) return ""; const me = currentReader(), own = !me || b.favBy.includes(me);
  return ` <span class="fav" title="${esc(b.favBy.map((r) => r + "s favorit").join(", "))}">${own ? "★" : "☆"}</span>`; };
function toggleFav(b, me) { const cur = bookById(b.id) || b, on = !cur.favBy.includes(me); updateBookDoc(b.id, { favBy: on ? [...cur.favBy, me] : cur.favBy.filter((r) => r !== me) }, `”${short(b.title)}”: ${on ? "favorit för" : "inte längre favorit för"} ${me}`); return on; }
function bookRow(b, grouped) {
  const row = document.createElement("div");
  const sel = selectMode && selected.has(b.id);
  row.className = "row" + (grouped ? " grouped" : "") + (selectMode ? " selecting" : "") + (sel ? " sel" : "");
  const showAuthor = !grouped && b.author;
  const nParts = isCollection(b) ? partsOf(b).length : 0;
  const readTxt = nParts ? READERS.map((r) => { const x = colReading(b, r); return x.all ? `Läst av ${r}` : x.any ? `${r} ${x.n}/${x.of}` : ""; }).filter(Boolean).join(" · ")
    : Object.keys(b.pagesBy).length ? b.readBy.map((r) => (partPages(b, r) ? `${r} ${partPages(b, r)} s.` : `Läst av ${r}`)).join(" · ")
    : (b.readBy || []).length ? "Läst av " + b.readBy.join(" och ") : "";
  const meta = [seriesText(b), nParts ? `${nParts} texter` : "", b.language, b.origin.join(", "), b.year ? String(b.year) : "", b.pages ? b.pages + " s." : "", readTxt, shelfCfg.on ? shelfName(shelfOf(b), " · ") : "", (bookAward(b) && AWARD_NAME.get(bookAward(b).p)) || ""].filter(Boolean).join(" · ");
  row.innerHTML = (selectMode ? `<span class="sel-box">${sel ? ICON_BOX_ON : ICON_BOX}</span>` : "") +
    `<div class="txt"><div class="t">${esc(b.title || "Utan titel")}${favMark(b)}</div>` +
    (showAuthor ? `<div class="a">${esc(displayAuthor(b.author))}</div>` : "") +
    (meta ? `<div class="m">${esc(meta)}</div>` : "") +
    (b.loanTo ? `<div class="loan">Utlånad till ${esc(b.loanTo)}${b.loanDate ? " sedan " + fmtDate(b.loanDate) : ""}</div>` : "") +
    (isBorrowed(b) ? `<div class="loan borrowed${b.returnDate && b.returnDate < Date.now() - 432e5 ? " late" : ""}">Inlånad från ${esc(b.borrowedFrom)}${b.returnDate ? " · åter " + fmtDate(b.returnDate) : ""}</div>` : "") +
    (b.note ? `<div class="nt">${esc(b.note.length > 90 ? b.note.slice(0, 90) + " …" : b.note)}</div>` : "") +
    (b.tags.length ? `<div class="g">${esc(b.tags.join("  ·  "))}</div>` : "") + `</div>` +
    (selectMode ? "" : readButton(b) +
    `<a class="icon-btn" href="${esc(goodreadsUrl(b))}" target="_blank" rel="noopener" aria-label="Öppna på Goodreads">${ICON_OPEN}</a>`);
  if (selectMode) { row.onclick = () => { selected.has(b.id) ? selected.delete(b.id) : selected.add(b.id); renderList(); }; return row; }
  row.onclick = () => editBook(b);
  row.querySelector(".read-btn").onclick = (e) => { e.stopPropagation(); toggleRead(b); };
  row.querySelector("a").onclick = (e) => e.stopPropagation();
  const al = row.querySelector(".a");
  if (al && !ANTHOLOGY.includes(normName(b.author))) { al.classList.add("link"); al.onclick = (e) => { e.stopPropagation(); showTips(b.author.trim()); }; }
  return row;
}

// "2 böcker · 3 texter · 1 läst": texter ur samlingar (och poster med taggen Noveller) räknas för sig.
function groupCounts(list) {
  const shorts = list.filter((b) => isPart(b) || b.tags.includes("Noveller")).length, nb = list.length - shorts;
  const read = list.filter((x) => x.read).length, part = list.filter(isPartial).length;
  return [nb ? (nb === 1 ? "1 bok" : `${nb} böcker`) : "", shorts ? (shorts === 1 ? "1 text" : `${shorts} texter`) : "",
    `${read} ${read === 1 ? "läst" : "lästa"}`, part ? `${part} delvis` : ""].filter(Boolean).join(" · ");
}
// Listans urval: delar visas när Samlingstexter är på eller vid sökning. Annars visas bara samlingen, utom när
// ett filter träffar delar men inte deras samling: då visas samlingen och de träffade delarna.
let lastHit = []; // alla träffar i senaste urvalet, även samlingstexter som inte visas
function visibleBooks(q) {
  const hit = lastHit = books.filter((b) => matches(b, q));
  if (showParts || q || dupOnly) return hit;
  const set = new Set(hit), out = hit.filter((b) => !isPart(b));
  for (const b of hit) if (isPart(b)) { const c = collectionOf(b); if (!set.has(c)) { out.push(b); if (statusMatch(c) && !out.includes(c)) out.push(c); } }
  return out;
}
// Ritar listan: först det som syns (och en skärm till), resten i korta bitar så att appen svarar under tiden.
// items är funktioner som lägger sina rader i ett fragment. En ny ritning avbryter den gamla.
let fillJob = 0;
function fillList(list, items, scroll) {
  const job = fillJob;
  let i = 0;
  const some = (n) => { const f = document.createDocumentFragment(); for (const end = Math.min(items.length, i + n); i < end; i++) items[i](f); list.appendChild(f); };
  do some(30); while (i < items.length && list.scrollHeight < scroll + 2 * list.clientHeight);
  list.scrollTop = scroll;
  const more = () => {
    if (job !== fillJob) return;
    const t = performance.now();
    while (i < items.length && performance.now() - t < 12) some(10);
    if (i < items.length) setTimeout(more, 0);
  };
  if (i < items.length) setTimeout(more, 0);
}
function renderList() {
  fillJob++;
  if (mode === "wish") { renderWishList(); return; }
  if (mode === "stats") { renderStats(); return; }
  if (mode === "queue") { renderQueue(); return; }
  const q = query.toLowerCase();
  const filtered = visibleBooks(q);
  const list = $("list");
  const scroll = list.scrollTop, items = [];
  list.innerHTML = "";

  const sortBy = dupOnly ? "title" : sortMode; // dubbletter visas bredvid varandra
  if (sortBy === "author") {
    const sorted = sortByAuthor(filtered);
    currentSelection = sorted;
    // Grupper per författare; en gemensam bok hamnar under varje författare.
    const gmap = new Map();
    for (const b of sorted) for (const { key, name } of authorGroups(b)) {
      if (!gmap.has(key)) gmap.set(key, { name: "", books: [] });
      const g = gmap.get(key);
      if (!g.name || (personNames(b).length <= 1 && name)) g.name = g.name && personNames(b).length > 1 ? g.name : name;
      g.books.push(b);
    }
    const groups = new Map([...gmap.entries()]
      .sort((x, y) => collator.compare(authorSortKey({ author: x[1].name }), authorSortKey({ author: y[1].name })))
      .map(([k, g]) => [k, sortByAuthor(g.books.map((b) => ({ ...b, author: g.name, __b: b }))).map((x) => x.__b)]));
    const groupName = new Map([...gmap.entries()].map(([k, g]) => [k, g.name]));
    for (const [k, gb] of groups) {
      const open = q !== "" || expanded.has(k);
      items.push((list) => {
      const h = document.createElement("div");
      h.className = "header" + (open ? " open" : "");
      const allSel = selectMode && gb.every((b) => selected.has(b.id));
      h.innerHTML = (selectMode ? `<button class="icon-btn sel-group" aria-label="Markera alla av författaren">${allSel ? ICON_BOX_ON : ICON_BOX}</button>` : "") +
        `${ICON_CHEV}<div class="n">${esc(displayAuthor(groupName.get(k)) || "Okänd författare")}</div>` +
        `<div class="c">${groupCounts(gb)}</div>`;
      if (selectMode) h.querySelector(".sel-group").onclick = (e) => { e.stopPropagation(); gb.forEach((b) => (allSel ? selected.delete(b.id) : selected.add(b.id))); renderList(); };
      else addTipsButton(h, groupName.get(k));
      h.onclick = () => { if (query) return; expanded.has(k) ? expanded.delete(k) : expanded.add(k); renderList(); };
      list.appendChild(h);
      if (open) { const al = awardLine(gb.filter((b) => authorGroups(b)[0].key === k), k); if (al) list.appendChild(al); }
      });
      if (open) for (const b of gb) items.push((list) => list.appendChild(bookRow(b, true)));
    }
  } else {
    const cmp = sortBy === "title" ? titleCmp : sortBy === "year" ? (a, b) => yearCmp(a, b) || titleCmp(a, b) : (a, b) => b.added - a.added;
    const sorted = filtered.slice().sort(cmp);
    currentSelection = sorted;
    for (const b of sorted) items.push((list) => list.appendChild(bookRow(b, false)));
  }

  if (!books.length) {
    const e = document.createElement("div");
    e.className = "empty";
    e.textContent = "Inga böcker ännu.\n\nImportera en Excelfil via menyn (⋮) eller tryck på Lägg till för att skanna en streckkod (håll in för att skriva in).";
    list.appendChild(e);
  }
  fillList(list, items, scroll);
  // Räknaren följer statistiken: delar räknas för sig ("+12 texter ur samlingar").
  const fb = filtered.filter((b) => !isPart(b)), np = lastHit.filter(isPart).length;
  $("count").innerHTML = `${plural(fb.length).replace(/ böcker| bok/, "")} av ${plural(books.filter((b) => !isPart(b)).length)}` +
    (np ? ` (+${np} ${np === 1 ? "text" : "texter"} ur samlingar)` : "") + ` · ${fb.filter((b) => b.read).length} lästa` +
    (sortBy !== "author" ? ` · sorterat på ${SORTS.find((x) => x[0] === sortBy)[1].toLowerCase()}` : "") +
    (syncState ? ` <span class="sync">· ${esc(syncState)}</span>` : "");
  renderSelBar();
}

function refreshAll() {
  clearTimeout(soonTimer); soonTimer = 0;
  { const top = [...document.querySelectorAll("#phone > .scrim")].pop(); if (top && top._checkReveal) setTimeout(top._checkReveal, 0); }
  const wish = mode === "wish", queue = mode === "queue", stats = mode === "stats" || queue; // stats: vyer utan sökrad och antal
  document.querySelector(".appbar h1").textContent = wish ? "Önskelista" : queue ? "Läslista" : stats ? "Statistik" : "Bibliotek";
  $("wishBtn").classList.toggle("on", wish);
  $("wishBtn").querySelector("span").textContent = wishes.length ? `Önskelista (${wishes.length})` : "Önskelista";
  $("wishBtn").setAttribute("aria-label", "Visa önskelistan");
  // Läst-filtret ligger i filterrutan; raden under sökrutan används bara av önskelistans Alla | Skönlitteratur | Sakprosa.
  document.querySelector(".toolrow").style.display = wish ? "" : "none";
  // Navigeringsraden längst ner ersätter önskelisteknappen, tillbakapilen och Statistik i menyn.
  document.querySelectorAll("#bottomNav button").forEach((b) => b.classList.toggle("on", b.dataset.mode === mode));
  $("wishCount").textContent = wishes.length || "";
  $("queueCount").textContent = tipsFor(currentReader()).length || ""; // tips som väntar på svar
  $("wishKindGroup").style.display = wish ? "" : "none";
  $("backBtn").hidden = true;
  // Statistiken är en egen vy utan sök, filter och knappar.
  // Statistiken har filter (kategori, läst-status, filterknappen) men ingen sökruta och inga lägg till-knappar.
  $("searchRow").style.display = stats ? "none" : "";
  document.querySelector(".countrow").style.display = stats ? "none" : "";
  $("wishBtn").style.display = "none";
  $("addMain").style.display = selectMode ? "none" : "";
  $("addMain").title = wish ? "Lägg till önskning – håll in för att skanna" : "Lägg till – håll in för att skriva in";
  $("addMain").setAttribute("aria-label", wish ? "Lägg till önskning (håll in för att skanna)" : "Lägg till (håll in för att skriva in)");
  $("filterBtn").style.display = wish ? "none" : "";
  $("searchWrap").classList.toggle("nofilt", wish);
  if (wish) { renderWishChips(); $("activeFilters").style.display = "none"; } else renderChips();
  if (queue) { $("chips").style.display = "none"; $("activeFilters").style.display = "none"; }
  renderList();
  renderSelBar();
  renderMenu();
}
// Byte av vy via navigeringsraden. Önskelista och Statistik läggs i webbläsarens historik, så att
// bakåtknappen (Android) tar en tillbaka till Böcker.
function setMode(m, fromPop = false) {
  if (m !== "library") exitSelect(false);
  if (!fromPop) {
    const st = history.state || {};
    const inHist = st.bibMode;
    try {
      // Byte av vy medan något är öppet: överst ligger då bakåtknappens steg (guard, depth st).
      if (st.guard) {
        if (m === "library") { if (inHist) { ignorePop++; history.go(-(st.depth || 1) - 1); } }
        else if (inHist) history.replaceState({ ...st, bibMode: m }, "");
        else history.pushState({ bibMode: m }, "");
      } else if (m === "library") { if (inHist) history.back(); }
      else if (inHist) history.replaceState({ bibMode: m }, "");
      else history.pushState({ bibMode: m }, "");
    } catch (e) {}
  }
  mode = m;
  if (m === "wish") { wishKind = "Alla"; giftOnly = false; }
  if (m === "queue") queueOther = false;
  $("list").scrollTop = 0;
  refreshAll();
}

// ---------- Meny ----------
function renderMenu() {
  const m = $("menu");
  const wish = mode === "wish";
  let items;
  // Fäll ut/ihop: en rad som växlar. Är någon författare utfälld står det "Fäll ihop alla".
  const foldItem = () => {
    const set = wish ? expandedWish : expanded;
    const keys = new Set(wish ? wishes.filter(inWishKind).map(groupKey) : books.flatMap((b) => authorGroups(b).map((g) => g.key)));
    return keys.size && [...keys].every((k) => set.has(k))
      ? ["Fäll ihop alla författare", () => { set.clear(); renderList(); renderMenu(); }]
      : ["Fäll ut alla författare", () => { keys.forEach((k) => set.add(k)); renderList(); renderMenu(); }];
  };
  if (mode === "stats") items = [["Inställningar …", settingsDialog]];
  else if (mode === "queue") items = [["Vad ska jag läsa?", randomBook], ["Inställningar …", settingsDialog]];
  else if (wish) items = [
    ["Dela önskelistan som text", shareWishes],
    [`Dela presenttips (${wishes.filter((w) => w.gift).length})`, () => shareWishes(true)],
    foldItem(),
    ["Import/Export …", excelDialog],
    ["Inställningar …", settingsDialog],
  ];
  else {
    items = [
      ["Vad ska jag läsa?", randomBook],
      ["Markera flera", enterSelect],
      ["Dela listan som text", shareLibrary],
      [`Sortera: ${SORTS.find((x) => x[0] === sortMode)[1]}`, chooseSort],
    ];
    if (sortMode === "author") items.push(foldItem());
    items.push(["Import/Export …", excelDialog], ["Verktyg …", toolsDialog], ["Inställningar …", settingsDialog]);
  }
  m.innerHTML = "";
  for (const [label, fn] of items) {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = () => { m.classList.remove("open"); fn(); };
    m.appendChild(b);
  }
}
// Samlingsdialoger för menyn: en lista med stora knappar (lättare att träffa än undermenyer på telefon).
// Startvyn sparas bara på den här telefonen, så var och en kan ha sin egen.
function startViewDialog() {
  const sv = loadStartView(), now = currentView();
  const entries = [
    [`Spara nuvarande filter som startvy (${viewSummary(now)})`, () => {
      try { localStorage.setItem(START_KEY, JSON.stringify(now)); snackbar("Startvyn sparad på den här telefonen"); } catch (e) { snackbar("Kunde inte spara startvyn"); }
    }],
  ];
  if (sv.own) entries.push([`Återställ till grundinställning (${viewSummary(DEFAULT_VIEW)})`, () => {
    try { localStorage.removeItem(START_KEY); } catch (e) {}
    snackbar("Startvyn återställd till grundinställningen");
  }]);
  return listDialog("Startvy", entries, `Appen öppnar med: ${viewSummary(sv)}${sv.own ? "" : " (grundinställning)"}. Startvyn gäller bara den här telefonen. ”Rensa filter” går tillbaka till den.`, startViewDialog);
}
// Meny med val (Inställningar, Verktyg, Import/Export, Startvy). Öppnar ett val en ny ruta ligger menyn kvar under,
// så att bakåt/Stäng går tillbaka hit; menyn ritas då om (raderna visar aktuella inställningar). Annars stängs menyn.
function listDialog(title, entries, note, reopen = null) {
  const body = document.createElement("div");
  if (note) { const p = document.createElement("p"); p.className = "muted small"; p.textContent = note; body.appendChild(p); }
  const d = dialog({ title, body, buttons: [{ label: "Stäng" }], revealAlways: !!reopen, onReveal: reopen ? () => reopenDialog(d, reopen) : null });
  d.el.parentElement.dataset.menu = "1";
  for (const [label, fn, cls] of entries) {
    const b = document.createElement("button");
    b.className = "list-choice" + (cls ? " " + cls : "");
    b.textContent = label;
    b.onclick = () => {
      const n = document.querySelectorAll("#phone > .scrim").length;
      fn();
      // Öppnade valet direkt en ny ruta ligger menyn kvar under; annars (t.ex. filväljaren, tema) stängs den som förut.
      if (document.querySelectorAll("#phone > .scrim").length <= n) { closeMenusBelow(d.el.parentElement); d.close(); }
    };
    body.appendChild(b);
  }
  return d;
}
function excelDialog() {
  const wish = mode === "wish";
  return listDialog("Import/Export", [
    [wish ? "Importera önskelista" : "Importera böcker", () => { importTarget = wish ? "wish" : "library"; $("importInput").click(); }],
    [wish ? "Exportera önskelista" : "Exportera biblioteket", wish ? exportWishes : chooseExport],
  ], wish ? "" : "En export av hela biblioteket får önskelistan som en andra flik.", excelDialog);
}
function toolsDialog() {
  const entries = [
    ["Hantera taggar", manageTags],
    [`Hämta sidantal och år (${books.filter(needsFill).length} saknas)`, fetchAllPages],
    [`Hämta ursprung, land, kön och priser (${originCandidates().length} saknar)`, fetchAllOrigins],
    [`Kontrollera samlingar${collectionProblems().length ? ` (${collectionProblems().length} att se över)` : ""}`, checkCollections],
    ...(returned.length ? [[`Återlämnade böcker (${returnedMain().length})`, () => readingPopup("Återlämnade böcker", returnedMain)]] : []),
    ["Ändringslogg", showLog],
  ];
  const oldOrigin = books.filter((b) => b.tags.some((t) => ORIGINS.includes(t))).length;
  if (oldOrigin) entries.push([`Flytta ursprungstaggar till Ursprung (${oldOrigin})`, migrateOriginTags]);
  entries.push(["Radera alla böcker", confirmDeleteAll, "danger"]);
  return listDialog("Verktyg", entries, null, toolsDialog);
}
// Texter vars "(i X)" inte hittar sin samling, och texter som saknar "(i …)": en post med en person som författare
// och exakt samma titel som en samling (så såg felet i Rysk berättarkonst ut). Antologier med namngivna
// redaktörer eller flera författare (Socialistiskt bibliotek m.fl.) är vanliga böcker och flaggas inte.
function collectionProblems() {
  const byT = colIndex().byTitle;
  return books.filter((b) => (PART_RE.test(b.title) && !isPart(b)) ||
    (!PART_RE.test(b.title) && !ANTHOLOGY.includes(normName(b.author)) && byT.has(colKey(b.title))));
}
function checkCollections() {
  const bad = collectionProblems();
  const orphan = bad.filter((b) => PART_RE.test(b.title)), loose = bad.filter((b) => !PART_RE.test(b.title));
  const body = document.createElement("div");
  body.className = "land-pop";
  if (!bad.length) body.innerHTML = `<p class="muted small">Alla ${colIndex().partOf.size} texter hör till en samling. Inget att åtgärda.</p>`;
  if (orphan.length) { body.insertAdjacentHTML("beforeend", `<h3>Samlingen hittas inte (${orphan.length})</h3><p class="muted small">Titeln slutar med ”(i …)” men det finns ingen samling med det namnet (författare Antologi eller samma författare som texten). Rätta namnet i texten eller i samlingen.</p>`); renderBookGroups(body, orphan); }
  if (loose.length) { body.insertAdjacentHTML("beforeend", `<h3>Saknar ”(i …)” (${loose.length})</h3><p class="muted small">Har samma titel som en samling men en person som författare. Troligen en text i samlingen som saknar ”(i Samlingens namn)” i titeln. Den räknas därför som en egen bok.</p>`); renderBookGroups(body, loose); }
  const dlg = dialog({ title: "Kontrollera samlingar", body, buttons: [{ label: "Stäng" }], onReveal: () => reopenDialog(dlg, checkCollections) });
  return dlg;
}
function settingsDialog() {
  const entries = [
    [`Läsare för ditt konto: ${currentReader() || "inte vald"}`, () => askReader(() => refreshAll())],
    [`Startvy: ${viewSummary(loadStartView())}${loadStartView().own ? "" : " (grundinställning)"}`, startViewDialog],
    [`Hyllor: ${shelfCfg.on ? "på" : "av"}`, shelvesDialog],
    ["Tema", chooseTheme],
  ];
  if (user) entries.push([`Logga ut (${user.email})`, () => signOut(auth)]);
  return listDialog("Inställningar", entries, null, settingsDialog);
}
// ⋮ sitter till höger om sökrutan (i Statistik på raden "Baserat på …"); menyn öppnas under knappen.
function toggleMenu(e) {
  e.stopPropagation();
  const m = $("menu");
  if (m.classList.contains("open")) { m.classList.remove("open"); return; }
  const r = e.currentTarget.getBoundingClientRect(), pr = $("phone").getBoundingClientRect();
  m.style.top = Math.round(r.bottom - pr.top + 4) + "px";
  m.classList.add("open");
}
$("menuBtn").onclick = toggleMenu;
document.addEventListener("click", (e) => { if (!$("menu").contains(e.target)) $("menu").classList.remove("open"); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("menu").classList.remove("open"); });

function choiceDialog(title, opts, current, onPick) {
  const body = document.createElement("div");
  const d = dialog({ title, body, buttons: [{ label: "Avbryt" }] });
  for (const [k, label] of opts) {
    const b = document.createElement("button");
    b.className = "list-choice" + (current === k ? " on" : "");
    b.textContent = label;
    b.onclick = () => { closeMenusBelow(d.el.parentElement); d.close(); onPick(k); };
    body.appendChild(b);
  }
}
function chooseSort() {
  choiceDialog("Sortera", SORTS, sortMode, (k) => {
    sortMode = k;
    try { localStorage.setItem(SORT_KEY, k); } catch (e) {}
    $("list").scrollTop = 0; renderList(); renderMenu();
  });
}
function chooseTheme() {
  choiceDialog("Tema", [["system", "Följ systemet"], ["light", "Ljust"], ["dark", "Mörkt"]], themePref, (k) => {
    themePref = k;
    try { localStorage.setItem(THEME_KEY, k); } catch (e) {}
    applyTheme();
  });
}

// ---------- Dialoger, snackbar, toast ----------
// onReveal: anropas när en ruta som legat ovanpå den här stängs och biblioteket har ändrats under tiden
// (t.ex. en bok som öppnats ur listan och markerats som läst), så att rutan kan ritas om.
// revealAlways: anropa onReveal varje gång rutan syns igen efter att ha legat under en annan (t.ex. menyer vars rader visar inställningar).
function dialog({ title, body, buttons = [], neutral = null, cancelable = true, stacked = false, onReveal = null, revealAlways = false }) {
  const scrim = document.createElement("div");
  scrim.className = "scrim";
  const d = document.createElement("div");
  d.className = "dialog";
  if (title) { const h = document.createElement("h2"); h.textContent = title; d.appendChild(h); }
  const bd = document.createElement("div");
  bd.className = "body";
  if (typeof body === "string") bd.textContent = body; else if (body) bd.appendChild(body);
  d.appendChild(bd);
  const close = () => scrim.remove();
  if (buttons.length || neutral) {
    const act = document.createElement("div");
    act.className = "actions" + (stacked ? " stacked" : "");
    const mk = (b) => {
      const el = document.createElement("button");
      el.className = "btn-text";
      el.textContent = b.label;
      el.onclick = () => { if (b.action && b.action() === false) return; if (b.action) closeMenusBelow(scrim); close(); };
      return el;
    };
    if (neutral) act.appendChild(mk(neutral));
    const sp = document.createElement("div"); sp.className = "spacer"; act.appendChild(sp);
    for (const b of buttons) act.appendChild(mk(b));
    d.appendChild(act);
  }
  scrim.appendChild(d);
  scrim.dataset.cancelable = cancelable ? "1" : "0";
  if (cancelable) scrim.addEventListener("click", (e) => { if (e.target === scrim) close(); });
  $("phone").appendChild(scrim);
  if (onReveal) {
    // Ritas om när den ligger överst och biblioteket har ändrats sedan den ritades – antingen när rutan ovanpå
    // stängs, eller när ändringen sparas strax efteråt (refreshAll anropar checkReveal).
    let ver = dataVer, done = false, covered = false;
    const check = () => {
      if (done || !scrim.isConnected) { obs.disconnect(); return; }
      if ([...document.querySelectorAll("#phone > .scrim")].pop() !== scrim) { covered = true; return; }
      if (revealAlways ? !covered : ver === dataVer) return;
      done = true; obs.disconnect(); onReveal();
    };
    const obs = new MutationObserver(check);
    obs.observe($("phone"), { childList: true });
    scrim._checkReveal = check;
  }
  return { close, el: d };
}

let snackTimer = null;
function snackbar(text, actionLabel, action, ms = 4000) {
  document.querySelectorAll(".snackbar").forEach((s) => s.remove());
  $("phone").classList.remove("snack");
  const s = document.createElement("div");
  s.className = "snackbar";
  s.innerHTML = `<span>${esc(text)}</span>`;
  if (actionLabel) {
    const b = document.createElement("button");
    b.textContent = actionLabel;
    b.onclick = () => action();
    s.appendChild(b);
  }
  $("phone").appendChild(s);
  $("phone").classList.add("snack");
  const done = () => { s.remove(); if (!document.querySelector(".snackbar")) $("phone").classList.remove("snack"); };
  s.querySelectorAll("button").forEach((b) => b.addEventListener("click", done));
  clearTimeout(snackTimer);
  snackTimer = setTimeout(done, ms);
}
function toast(text) {
  document.querySelectorAll(".toast").forEach((t) => t.remove());
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = text;
  $("phone").appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

function field(label, value = "", attrs = "") {
  const w = document.createElement("div");
  w.className = "field";
  w.innerHTML = `<label>${esc(label)}</label><input ${attrs}>`;
  w.querySelector("input").value = value;
  return w;
}
function suggestions(container, labelText, onPick, exclude = []) {
  const tags = tagCounts().map((c) => c[0]).filter((t) => !exclude.includes(t));
  if (!tags.length) return;
  const l = document.createElement("div");
  l.className = "sugg-label";
  l.textContent = labelText;
  const g = document.createElement("div");
  g.className = "sugg sugg-tags";
  for (const t of tags) {
    const c = document.createElement("button");
    c.className = "chip";
    c.textContent = t;
    c.dataset.tag = t;
    c.onclick = () => onPick(t);
    g.appendChild(c);
  }
  container.append(l, g);
}

// ---------- Läst / oläst ----------
// Vem som läser: läsaren som hör till Google-kontot (sparas i databasen, gäller alla kontots enheter),
// annars valet som sparats på enheten, annars förnamnet i det inloggade kontot.
const READER_KEY = "bibliotek-reader";
function currentReader() {
  const own = myList().reader;
  if (own) return own;
  try { const s = localStorage.getItem(READER_KEY); if (READERS.includes(s)) return s; } catch (e) {}
  const dn = ((user && user.displayName) || "").trim().toLowerCase();
  return READERS.find((n) => dn.startsWith(n.toLowerCase())) || null;
}
function askReader(then) {
  choiceDialog("Vem är du?", READERS.map((n) => [n, n]), currentReader(), (n) => {
    try { localStorage.setItem(READER_KEY, n); } catch (e) {}
    if (user && listsReady) saveList({ reader: n });
    if (then) then(n);
  });
}
function withReader(fn) { const r = currentReader(); if (r) fn(r); else askReader(fn); }

// Läst-ändring för en del: delen och samlingens status sparas tillsammans (samlingen räknas om i commit).
function partReadChanges(parts, me, on) {
  return parts.map((p) => {
    const by = p.readBy || [], has = by.includes(me);
    if (on === has) return null;
    return bookChange(p.id, withState(p, me, on ? { full: true } : null));
  }).filter(Boolean);
}
// Läst-knappen på en samling öppnar alltid rutan med texterna (kryssa i lästa; Alla/Inga för hela samlingen).
function toggleCollectionRead(c, me) {
  partsDialog(c, me);
}
// Ruta med samlingens texter: kryssa i de lästa (Alla/Inga för hela samlingen). Läsaren kan bytas i rutan.
// Läsaren kan bytas i rutan. Sidorna räknas ihop medan man kryssar.
function partsDialog(c, reader, onDone = null) {
  const parts = partsOf(c);
  if (!parts.length) return;
  reader = reader || currentReader() || READERS[0];
  const body = document.createElement("div");
  body.className = "parts-pick";
  let marked;
  const reset = () => { marked = new Set(parts.filter((p) => (p.readBy || []).includes(reader)).map((p) => p.id)); };
  reset();
  const total = c.pages || parts.reduce((s, p) => s + (p.pages || 0), 0);
  const draw = () => {
    const readIds = marked;
    const pg = Math.min(total, parts.filter((p) => readIds.has(p.id)).reduce((s, p) => s + (p.pages || 0), 0));
    const allRead = readIds.size === parts.length;
    body.innerHTML = `<div class="who"><span>Läsare</span>${READERS.map((r) => `<button class="chip${r === reader ? " on" : ""}" data-r="${esc(r)}">${esc(r)}</button>`).join("")}</div>` +
      `<p class="muted small">Kryssa i de texter som är lästa.</p>` +
      `<div class="pp-tools"><button class="btn-text small pp-all">Alla</button><button class="btn-text small pp-none">Inga</button>` +
      `<span class="pp-sum">${allRead ? "Hela samlingen läst" : readIds.size ? `${readIds.size} av ${parts.length} texter · ${pg}${total ? " av " + total : ""} s.` : "Inget läst"}</span></div>` +
      parts.map((p) => `<label class="pp-row"><input type="checkbox" data-id="${esc(p.id)}"${marked.has(p.id) ? " checked" : ""}>` +
        `<span><b>${esc(partTitle(p))}</b><small>${esc(displayAuthor(p.author))}${p.pages ? " · " + p.pages + " s." : ""}</small></span></label>`).join("");
    body.querySelectorAll(".who .chip").forEach((b) => { b.onclick = () => { reader = b.dataset.r; reset(); draw(); }; });
    body.querySelectorAll(".pp-row input").forEach((i) => { i.onchange = () => { i.checked ? marked.add(i.dataset.id) : marked.delete(i.dataset.id); draw(); }; });
    body.querySelector(".pp-all").onclick = () => { parts.forEach((p) => marked.add(p.id)); draw(); };
    body.querySelector(".pp-none").onclick = () => { marked.clear(); draw(); };
  };
  draw();
  dialog({ title: "Lästa texter – " + short(c.title), body, buttons: [
    { label: "Avbryt" },
    { label: "Spara", action: () => {
      const on = parts.filter((p) => marked.has(p.id));
      const off = parts.filter((p) => !on.includes(p));
      const ch = [...partReadChanges(on, reader, true), ...partReadChanges(off, reader, false)];
      if (ch.length) commitWithUndo(ch, `”${short(c.title)}”: ${on.length} av ${parts.length} texter lästa av ${reader}`);
      if (onDone) onDone();
    } }
  ] });
}

function toggleRead(b) {
  if (isCollection(b)) { withReader((me) => toggleCollectionRead(b, me)); return; }
  if (isPart(b)) {
    withReader((me) => {
      const on = readFor(b, me) !== "all";
      const ch = [bookChange(b.id, withState(b, me, on ? { full: true } : null))].filter(Boolean);
      if (ch.length) commitWithUndo(ch, `”${short(partTitle(b))}” ${on ? "läst av" : "oläst för"} ${me}`);
    });
    return;
  }
  const prev = { read: b.read, readBy: [...(b.readBy || [])], pagesRead: b.pagesRead || 0, pagesBy: { ...b.pagesBy }, readOn: { ...b.readOn } };
  withReader((me) => {
    // Oläst eller delvis läst → läst av mig; läst → oläst för mig. Den andras läsning ändras inte. Ångra tar tillbaka även sidorna.
    const on = readFor(b, me) !== "all";
    updateBookDoc(b.id, withState(b, me, on ? { full: true } : null));
    snackbar(`”${b.title}” markerad som ${on ? "läst av" : "oläst för"} ${me}`, "Ångra", () => updateBookDoc(b.id, prev));
  });
}

// ---------- Lägg till / redigera ----------
function editBook(book, prefill = null, prefillIsbn = "", fromScan = false, fromWishId = null) {
  const body = document.createElement("div");
  const fA = field("Författare", book ? book.author : (prefill?.author || ""), 'maxlength="300"');
  const fT = field("Titel", book ? book.title : (prefill?.title || ""), 'maxlength="500"');
  const fI = field("ISBN", book ? (book.isbn || "") : prefillIsbn, 'inputmode="numeric"');
  fI.classList.add("isbn-field");
  fI.insertAdjacentHTML("beforeend", `<button type="button" class="btn-text small isbn-search">Sök</button>`);
  // Läst-läge: Oläst / Delvis läst / Läst. Vid Delvis läst anges hur många sidor som är lästa.
  const sw = document.createElement("div");
  sw.className = "read-row";
  let readBy = book ? [...(book.readBy || [])] : [];
  const st0 = book ? readStates(book) : {};
  let partial = book ? isPartial(book) || readBy.some((r) => !st0[r].full) : false;
  let read = book ? !!book.read && !partial : false; // Oläst är standard
  sw.innerHTML = `<div class="seg read-seg"><button type="button" data-r="unread">Oläst</button><button type="button" data-r="partial">Delvis läst</button><button type="button" data-r="read">Läst</button></div><div class="pr-rows" hidden></div>`;
  // Delvis läst: en rad med lästa sidor. Har båda läst i boken blir det en rad per person.
  const prRow = sw.querySelector(".pr-rows");
  const prVal = {}, prFull = {}; // text i fältet per läsare ("" = ingen läsare vald); prFull = värdet som betyder "läst hela"
  for (const r of ["", ...READERS]) {
    const x = r ? st0[r] : book && isPartial(book) && !readBy.length ? { pages: book.pagesRead } : null;
    if (x && x.full) prFull[r] = book.pages ? String(book.pages) : "";
    prVal[r] = !x ? "" : x.full ? prFull[r] : String(x.pages);
  }
  const prKeys = () => (readBy.length ? READERS.filter((r) => readBy.includes(r)) : [""]);
  let syncWho = () => {};
  let syncBar = () => {};
  let drawDates = () => {}; // läsdatumen, definieras längre ner
  const drawPr = () => {
    const keys = prKeys();
    if (prRow.dataset.k === keys.join("|") && prRow.firstChild) return;
    if (keys[0] && prVal[""]) { if (!prVal[keys[0]]) prVal[keys[0]] = prVal[""]; prVal[""] = ""; }
    prRow.dataset.k = keys.join("|");
    prRow.innerHTML = keys.map((r) => `<div class="partial-row" data-r="${esc(r)}"><div class="field pages-read"><label>${keys.length > 1 ? esc(r) : "Sidor lästa"}</label>` +
      `<input class="in-pread" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="Sidor lästa${r ? " av " + esc(r) : ""}"${r in prFull ? ' placeholder="hela"' : ""} value="${esc(prVal[r])}"></div><span class="pr-of"></span><div class="pr-bar"><i></i></div></div>`).join("");
    prRow.querySelectorAll(".in-pread").forEach((i) => { i.oninput = () => { prVal[i.closest(".partial-row").dataset.r] = i.value; syncBar(); drawDates(); }; });
    syncBar();
  };
  const setR = (r, byUser) => {
    read = r === "read"; partial = r === "partial";
    sw.querySelectorAll(".read-seg button").forEach((x) => x.classList.toggle("on", x.dataset.r === r));
    prRow.hidden = !partial;
    if (byUser) {
      if (r !== "unread" && !readBy.length) { const me = currentReader(); if (me) readBy = [me]; }
      if (r === "unread") readBy = [];
      syncWho();
    }
    drawPr();
    drawDates();
    if (byUser && partial) { const e = [...prRow.querySelectorAll(".in-pread")].find((i) => !i.value); if (e) e.focus(); }
  };
  sw.querySelectorAll(".read-seg button").forEach((x) => { x.onclick = () => setR(x.dataset.r, true); });
  // Läst av (valfritt): att välja en person markerar boken som läst.
  const who = document.createElement("div");
  who.className = "who";
  who.innerHTML = `<span>Läst av (valfritt)</span>`;
  READERS.forEach((name) => {
    const c = document.createElement("button");
    c.className = "chip" + (readBy.includes(name) ? " on" : "");
    c.textContent = name;
    c.onclick = () => {
      readBy = readBy.includes(name) ? readBy.filter((n) => n !== name) : [...readBy, name];
      c.classList.toggle("on", readBy.includes(name));
      if (readBy.length && !read && !partial) setR("read", false);
      drawPr();
      drawDates();
    };
    who.appendChild(c);
  });
  syncWho = () => who.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", readBy.includes(c.textContent)));
  // Samling med texter: läsningen räknas fram ur texterna och väljs i en egen ruta.
  const isCol = !!(book && isCollection(book));
  if (isCol) {
    const parts = partsOf(book);
    sw.classList.add("col-read");
    sw.querySelector(".read-seg").hidden = true;
    prRow.style.display = "none";
    const statusHtml = () => { const cur = bookById(book.id) || book, ps = partsOf(cur); return READERS.map((r) => { const x = colReading(cur, r, ps);
      return `<div><b>${esc(r)}:</b> ${x.all ? "hela samlingen läst" : x.any ? `${x.n} av ${x.of} texter (${x.pages}${x.total ? " av " + x.total : ""} s.)` : "inget läst"}</div>`; }).join(""); };
    sw.insertAdjacentHTML("beforeend", `<div class="col-status">${statusHtml()}</div><button type="button" class="btn-text small col-pick">Välj lästa texter …</button>`);
    // Statusraden ritas om när valet sparats (databasen svarar strax efter).
    const redraw = () => setTimeout(() => { const el = sw.querySelector(".col-status"); if (el && el.isConnected) { el.innerHTML = statusHtml(); loadDates(bookById(book.id) || book); drawDates(); } }, 250);
    sw.querySelector(".col-pick").onclick = () => partsDialog(book, currentReader(), redraw);
    who.hidden = true;
  }
  const fG = document.createElement("div");
  fG.className = "field";
  fG.innerHTML = `<label>Taggar (separera med kommatecken)</label><textarea class="tags-input" rows="1"></textarea>`;
  fG.querySelector("textarea").value = book ? book.tags.join(", ") : (prefill?.tags || []).join(", ");
  // Ursprung (författarens), ett eller flera
  let origin = book ? [...book.origin] : [...(prefill?.origin || [])];
  const fO = document.createElement("div");
  fO.className = "field origin-field";
  fO.innerHTML = `<label>Ursprung (författarens)</label><div class="sugg"></div><button class="btn-text small fetch-origin">Hämta ursprung och land</button>`;
  const oBox = fO.querySelector(".sugg");
  // Land (författarens): ett eller flera, sätts för alla författarens böcker.
  ensureCountryList();
  let country = book ? [...book.country] : [...(prefill?.country || [])];
  // Kön och utmärkelser gäller författaren; för nya böcker följer de med från skanning/sökning.
  let favBy = [];
  const extra = { gender: prefill?.gender || "", awards: prefill?.awards || [] };
  const fC = document.createElement("div");
  fC.className = "field origin-field country-field";
  fC.innerHTML = `<label>Land (författarens, gäller alla hens böcker)</label><div class="sugg c-box"></div><input class="in-country" list="countryList" placeholder="Lägg till land …" autocomplete="off">`;
  const cBox = fC.querySelector(".c-box"), inC = fC.querySelector(".in-country");
  const drawCountries = () => {
    cBox.innerHTML = "";
    for (const c of country) {
      const b = document.createElement("button");
      b.className = "chip on removable";
      b.textContent = countryName(c) + " ✕";
      b.title = "Ta bort";
      b.onclick = () => { country = country.filter((x) => x !== c); drawCountries(); };
      cBox.appendChild(b);
    }
    if (!country.length) cBox.innerHTML = `<span class="muted small">Inget land valt</span>`;
  };
  const addCountry = () => {
    const v = inC.value.trim();
    if (!v) return;
    const cs = parseCountries(v);
    if (!cs.length) { toast(`Hittar inget land som heter ”${v}”`); return; }
    country = [...new Set([...country, ...cs])].slice(0, LIMITS.country);
    inC.value = ""; drawCountries();
  };
  // Sök på ISBN: hämtar uppgifter som vid skanning och fyller i de fält som är tomma.
  const isbnBtn = fI.querySelector(".isbn-search");
  isbnBtn.onclick = async () => {
    const isbn = normalizeIsbn(fI.querySelector("input").value);
    if (!/^(\d{9}[\dX]|\d{13})$/.test(isbn)) { toast("Skriv ett ISBN med 10 eller 13 siffror först"); return; }
    const dup = !book && books.find((b) => b.isbn && b.isbn === isbn);
    if (dup) {
      dialog({ title: "Boken finns redan", body: `”${dup.title}” av ${displayAuthor(dup.author)} finns redan i biblioteket.`,
        buttons: [{ label: "Avbryt" }, { label: "Öppna", action: () => { editBook(dup); return false; } }] });
      return;
    }
    isbnBtn.disabled = true; isbnBtn.textContent = "Söker …";
    let f = null;
    try { f = await lookup(isbn); } catch (e) {}
    isbnBtn.disabled = false; isbnBtn.textContent = "Sök";
    if (!f) { toast("Hittade inget på det ISBN-numret"); return; }
    const filled = [];
    const fill = (inp, v, name) => { if (v && !inp.value.trim()) { inp.value = v; inp.dispatchEvent(new Event("change")); filled.push(name); } };
    fill(inT, f.title, "titel"); fill(inA, f.author, "författare");
    fill(inP, f.pages ? String(f.pages) : "", "sidor"); fill(inY, f.year ? String(f.year) : "", "år");
    if (f.language && !selLang.value) { selLang.value = LANGS.includes(f.language) ? f.language : "Övrigt"; filled.push("språk"); }
    if ((f.origin || []).length && !origin.length) { origin = [...f.origin]; drawOrigins(); filled.push("ursprung"); }
    if ((f.country || []).length && !country.length) { country = [...f.country]; drawCountries(); filled.push("land"); }
    if (f.gender && !extra.gender) { extra.gender = f.gender; extra.awards = f.awards || []; }
    updGr();
    toast(filled.length ? `Fyllde i ${filled.join(", ")}` : "Alla fält var redan ifyllda");
  };
  inC.addEventListener("change", addCountry);
  inC.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addCountry(); } });
  drawCountries();
  const drawOrigins = () => {
    oBox.innerHTML = "";
    const all = [...new Set([...ORIGINS, ...originCounts().map((x) => x[0]), ...origin])].sort(collator.compare);
    for (const o of all) {
      const c = document.createElement("button");
      c.className = "chip" + (origin.includes(o) ? " on" : "");
      c.textContent = o;
      c.onclick = () => {
        if (!origin.includes(o) && origin.length >= LIMITS.origin) { toast(`Högst ${LIMITS.origin} ursprung`); return; }
        origin = origin.includes(o) ? origin.filter((x) => x !== o) : [...origin, o]; drawOrigins();
      };
      oBox.appendChild(c);
    }
  };
  drawOrigins();
  // Språk och sidantal
  const langRow = document.createElement("div");
  langRow.className = "field-row";
  const lang0 = book ? book.language : (prefill?.language || "");
  const langSel = !lang0 ? "" : LANGS.includes(lang0) ? lang0 : "Övrigt";
  langRow.innerHTML = `<div class="field"><label>Språk</label><select><option value=""${langSel === "" ? " selected" : ""}>–</option>${LANGS.map((l) => `<option value="${l}"${l === langSel ? " selected" : ""}>${l}</option>`).join("")}</select></div>` +
    `<div class="field"><label>Sidor</label><input class="in-pages" inputmode="numeric" value="${(book ? book.pages : prefill?.pages) || ""}"></div>` +
    `<div class="field"><label>Utgiven</label><input class="in-year" inputmode="numeric" placeholder="år" value="${(book ? book.year : prefill?.year) || ""}"></div>` +
    `<button class="btn-text small fetch-pages">Hämta sidor och år</button>`;
  const selLang = langRow.querySelector("select"), inP = langRow.querySelector(".in-pages"), inY = langRow.querySelector(".in-year");
  // "120 av 600" och en liten stapel bredvid Sidor lästa.
  syncBar = () => {
    const tot = Math.max(0, parseInt(inP.value, 10) || 0);
    prRow.querySelectorAll(".partial-row").forEach((x) => {
      const done = Math.max(0, parseInt(x.querySelector(".in-pread").value, 10) || 0);
      x.querySelector(".pr-of").textContent = tot ? `av ${tot}` : "";
      x.querySelector(".pr-bar").hidden = !tot;
      x.querySelector(".pr-bar i").style.width = tot ? Math.min(100, (100 * done) / tot) + "%" : "0";
    });
  };
  inP.addEventListener("input", () => { syncBar(); if (partial) drawDates(); });
  setR(read ? "read" : partial ? "partial" : "unread", false);
  // Bokserie och del
  const serRow = document.createElement("div");
  serRow.className = "field-row";
  const ser0 = book ? book.series : (prefill?.series || ""), no0 = book ? (book.series ? book.seriesNo : -1) : (prefill?.series ? prefill.seriesNo ?? -1 : -1);
  serRow.innerHTML = `<div class="field grow"><label>Serie (valfritt)</label><input class="in-series" maxlength="200" list="seriesList"></div>` +
    `<div class="field narrow"><label>Del</label><input class="in-no" inputmode="decimal"></div>` +
    `<datalist id="seriesList">${[...new Set(books.map((b) => b.series).filter(Boolean))].sort(collator.compare).map((x) => `<option value="${esc(x)}">`).join("")}</datalist>`;
  const inSer = serRow.querySelector(".in-series"), inNo = serRow.querySelector(".in-no");
  inSer.value = ser0 || ""; inNo.value = no0 >= 0 ? String(no0).replace(".", ",") : "";
  // Utlånad: namn och datum (dagens datum fylls i när ett namn skrivs in)
  const loanRow = document.createElement("div");
  loanRow.className = "field-row";
  const toIso = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  loanRow.innerHTML = `<div class="field grow"><label>Utlånad till</label><input class="in-loan" maxlength="100"></div>` +
    `<div class="field narrow2 date-field"><label>Sedan</label><input class="in-loandate" type="date"><button type="button" class="clear-date" aria-label="Ta bort datumet" title="Ta bort datumet">✕</button></div>`;
  const inLoan = loanRow.querySelector(".in-loan"), inLoanD = loanRow.querySelector(".in-loandate");
  inLoan.value = book ? book.loanTo : "";
  inLoanD.value = book && book.loanDate ? toIso(book.loanDate) : "";
  // Dagens datum fylls i när man börjar skriva ett namn i ett tomt fält. Krysset tar bort datumet (utlånad, datum okänt).
  let hadLoan = !!inLoan.value.trim();
  // Krysset visas bara när det finns ett datum. Webbläsarens egen kalenderpil är dold; ett tryck i fältet öppnar kalendern.
  const dateField = loanRow.querySelector(".date-field");
  const syncDate = () => dateField.classList.toggle("has-date", !!inLoanD.value);
  inLoan.addEventListener("input", () => {
    const has = !!inLoan.value.trim();
    if (has && !hadLoan && !inLoanD.value) inLoanD.value = toIso(Date.now());
    if (!has) inLoanD.value = "";
    hadLoan = has;
    syncDate();
  });
  inLoanD.addEventListener("input", syncDate);
  inLoanD.addEventListener("change", syncDate);
  inLoanD.addEventListener("click", () => { try { inLoanD.showPicker(); } catch (e) {} });
  loanRow.querySelector(".clear-date").onclick = () => { inLoanD.value = ""; syncDate(); };
  syncDate();
  // Inlånad: från vem (t.ex. biblioteket) och när den ska lämnas tillbaka. Inlånade böcker räknas inte som ägda i statistiken.
  const borRow = document.createElement("div");
  borRow.className = "field-row";
  const borOpts = [...new Set(["Biblioteket", ...books.map((b) => b.borrowedFrom).filter(Boolean)])].sort(collator.compare);
  borRow.innerHTML = `<div class="field grow"><label>Inlånad från (valfritt)</label><input class="in-bor" maxlength="100" list="borList" autocomplete="off"></div>` +
    `<div class="field narrow2 date-field"><label>Lämnas tillbaka</label><input class="in-ret" type="date"><button type="button" class="clear-date" aria-label="Ta bort datumet" title="Ta bort datumet">✕</button></div>` +
    `<datalist id="borList">${borOpts.map((x) => `<option value="${esc(x)}">`).join("")}</datalist>`;
  const inBor = borRow.querySelector(".in-bor"), inRet = borRow.querySelector(".in-ret"), retField = borRow.querySelector(".date-field");
  inBor.value = book ? book.borrowedFrom : "";
  inRet.value = book && book.returnDate ? toIso(book.returnDate) : "";
  const syncRet = () => retField.classList.toggle("has-date", !!inRet.value);
  inRet.addEventListener("input", syncRet); inRet.addEventListener("change", syncRet);
  inRet.addEventListener("click", () => { try { inRet.showPicker(); } catch (e) {} });
  borRow.querySelector(".clear-date").onclick = () => { inRet.value = ""; syncRet(); };
  syncRet();
  // Placering: rum/hylla (fritext eller tidigare hyllor) och hyllplan. Visas bara här, inte i listan.
  // Hylla: bara när Hyllor är påslaget. Texter i en samling står där samlingen står.
  const picker = shelfCfg.on && !(book && isPart(book)) ? shelfPicker(book ? book.shelf : "") : null;
  // Läsdatum: en rad per person som läst hela boken. Ny läsning får innevarande månad; månad och år får tömmas.
  const dates = {}, wasFull = new Set();
  const loadDates = (b) => { for (const r of READERS) { const v = (b.readOn || {})[r]; if (v) dates[r] = { y: v.slice(0, 4), m: v.slice(5) }; else delete dates[r]; } };
  if (book) { loadDates(book); READERS.forEach((r) => { if (readFor(book, r) === "all") wasFull.add(r); }); }
  const dateBox = document.createElement("div");
  dateBox.className = "read-dates";
  const fullReaders = () => {
    if (isCol) { const cur = bookById(book.id) || book; return READERS.filter((r) => colReading(cur, r).all); }
    if (read) return READERS.filter((r) => readBy.includes(r));
    if (!partial) return [];
    const tot = parseInt(inP.value, 10) || 0;
    return prKeys().filter((r) => r && ((r in prFull && prVal[r].trim() === prFull[r]) || (tot && (parseInt(prVal[r], 10) || 0) >= tot)));
  };
  drawDates = () => {
    const rs = fullReaders();
    for (const r of rs) if (!dates[r]) { const now = thisMonth(); dates[r] = wasFull.has(r) ? { y: "", m: "" } : { y: now.slice(0, 4), m: now.slice(5) }; }
    dateBox.hidden = !rs.length;
    dateBox.innerHTML = `<div class="sugg-label">Läsdatum (månaden kan utelämnas)</div>` + rs.map((r) => `<div class="rd-date" data-r="${esc(r)}"><span>${esc(r)}</span>` +
      `<input class="rd-y" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="år" aria-label="År, läst av ${esc(r)}" value="${esc(dates[r].y)}">` +
      `<select class="rd-m" aria-label="Månad, läst av ${esc(r)}"><option value="">månad</option>${MONTHS.map((m, i) => { const v = String(i + 1).padStart(2, "0"); return `<option value="${v}"${v === dates[r].m ? " selected" : ""}>${m}</option>`; }).join("")}</select>` +
      `<button type="button" class="rd-x" aria-label="Ta bort läsdatumet för ${esc(r)}" title="Ta bort datumet (läsningen står kvar)"${dates[r].y ? "" : " hidden"}>✕</button></div>`).join("");
    dateBox.querySelectorAll(".rd-date").forEach((el) => {
      const d = dates[el.dataset.r], y = el.querySelector(".rd-y"), m = el.querySelector(".rd-m"), x = el.querySelector(".rd-x");
      y.oninput = () => { d.y = y.value.trim(); x.hidden = !d.y; };
      m.onchange = () => { d.m = m.value; if (d.m && !d.y) { d.y = y.value = String(new Date().getFullYear()); x.hidden = false; } };
      x.onclick = () => { d.y = d.m = y.value = m.value = ""; x.hidden = true; };
    });
  };
  const fNote = document.createElement("div");
  fNote.className = "field";
  fNote.innerHTML = `<label>Anteckning</label><textarea rows="3" maxlength="3000"></textarea>`;
  const inNote = fNote.querySelector("textarea");
  inNote.value = book ? (book.note || "") : "";
  drawDates();
  body.append(fA, fT, fI, langRow, serRow, fO, fC, sw, who, dateBox, ...(book && !listsDenied && !book.returned ? [queueChips(book)] : []), fG, fNote, loanRow, borRow);
  const inA = fA.querySelector("input"), inT = fT.querySelector("input"), inI = fI.querySelector("input"), inG = fG.querySelector("textarea");
  // Taggrutan växer med texten; Enter ger inte ny rad.
  const growTags = () => { inG.style.height = "auto"; inG.style.height = inG.scrollHeight + 2 + "px"; };
  inG.addEventListener("keydown", (e) => { if (e.key === "Enter") e.preventDefault(); });
  const fetchBtn = langRow.querySelector(".fetch-pages");
  fetchBtn.onclick = async () => {
    fetchBtn.textContent = "Söker …"; fetchBtn.disabled = true;
    const q = { isbn: normalizeIsbn(inI.value), title: inT.value.trim(), author: inA.value.trim() };
    const [n, y] = await Promise.all([inP.value ? null : fetchPages(q).catch(() => null), inY.value ? null : fetchYear(q).catch(() => null)]);
    fetchBtn.disabled = false;
    if (n) inP.value = n;
    if (y) inY.value = y;
    fetchBtn.textContent = n || y || (inP.value && inY.value) ? "Hämta sidor och år" : "Hittade inget";
  };
  // Ursprung: samma som författarens andra böcker, annars Wikidata.
  const sameAuthorOrigin = (a) => { const o = !ANTHOLOGY.includes(normName(a)) && books.find((x) => x.origin.length && sameAuthor(x.author, a)); return o ? o.origin : null; };
  const fetchO = fO.querySelector(".fetch-origin");
  fetchO.onclick = async () => {
    const a = inA.value.trim();
    if (!a) { toast("Fyll i författare först"); return; }
    const known = sameAuthorOrigin(a), knownC = authorCountry(a);
    if (known && knownC.length) { origin = [...known]; country = knownC; drawOrigins(); drawCountries(); return; }
    fetchO.textContent = "Söker …"; fetchO.disabled = true;
    const p = await getAuthorPlace(naturalName(a)).catch(() => ({ origin: [], country: [] }));
    if (p.gender) { extra.gender = p.gender; extra.awards = p.awards || []; }
    const o = known || p.origin, c = knownC.length ? knownC : p.country;
    fetchO.disabled = false;
    fetchO.textContent = o.length || c.length ? "Hämta ursprung och land" : "Hittade inget";
    if (o.length) { origin = [...o]; drawOrigins(); }
    if (c.length) { country = [...c]; drawCountries(); }
  };
  inA.addEventListener("change", () => {
    const a = inA.value.trim();
    if (!origin.length) { const k = sameAuthorOrigin(a); if (k) { origin = [...k]; drawOrigins(); } }
    if (!country.length) { const k = authorCountry(a); if (k.length) { country = k; drawCountries(); } }
  });
  // Föreslagna taggar: de som redan är med är markerade, tryck igen för att ta bort.
  const markTags = () => {
    const cur = parseTags(inG.value).map((x) => x.toLowerCase());
    body.querySelectorAll(".sugg-tags .chip").forEach((c) => c.classList.toggle("on", cur.includes(c.dataset.tag.toLowerCase())));
  };
  // Metataggar för sig (minst en krävs för nya böcker), övriga taggar under.
  const toggleTag = (t) => {
    const cur = parseTags(inG.value);
    const has = cur.some((x) => x.toLowerCase() === t.toLowerCase());
    inG.value = (has ? cur.filter((x) => x.toLowerCase() !== t.toLowerCase()) : [...cur, t]).join(", ");
    markTags(); growTags();
  };
  const tagStart = body.children.length;
  {
    const lab = document.createElement("div");
    lab.className = "sugg-label";
    lab.textContent = book ? "Metataggar" : "Metataggar – välj minst en";
    const g = document.createElement("div");
    g.className = "sugg sugg-tags sugg-meta";
    for (const t of META) {
      const c = document.createElement("button");
      c.className = "chip"; c.textContent = t; c.dataset.tag = t;
      c.onclick = () => toggleTag(t);
      g.appendChild(c);
    }
    body.append(lab, g);
  }
  suggestions(body, "Övriga taggar – tryck för att lägga till eller ta bort", toggleTag, META);
  const tagEls = [...body.children].slice(tagStart);
  if (picker) dateBox.after(picker.row);
  // Ny bok: metataggarna väljs före ursprunget.
  if (!book) {
    fO.before(...tagEls.slice(0, 2));
    // Sedan: läst (med läst av och läsdatum), rum och hylla, anteckning, taggar, ursprung, land, utlånad/inlånad.
    for (const el of [sw, who, dateBox, picker && picker.row, fNote, fG, ...tagEls.slice(2), fO, fC, loanRow, borRow]) if (el) body.appendChild(el);
  }
  inG.addEventListener("input", () => { markTags(); growTags(); });
  markTags();
  requestAnimationFrame(growTags);
  // Om boken: några meningar från första källan som har text (Wikipedia, Google Books, Open Library, Wikidata).
  // Platsen är reserverad från början (ingen text som "poppar in"); länken ser ut som de andra länkarna.
  let about = null, wiki = null;
  if (book && book.title && book.author && !ANTHOLOGY.includes(normName(book.author))) {
    about = document.createElement("div");
    about.className = "about-book loading";
    about.innerHTML = `<div class="ab-head">Om boken</div><p class="ab-text">Hämtar beskrivning …</p>`;
    body.appendChild(about);
    wiki = document.createElement("a");
    wiki.className = "btn-text wiki-link disabled";
    wiki.target = "_blank"; wiki.rel = "noopener";
    wiki.innerHTML = ICON_OPEN + "Läs mer";
    body.appendChild(wiki);
    const wTitle = book.title.replace(/\s*\((i |illustrerad|utdrag)[^)]*\)\s*$/i, "").replace(/,\s*del \d+.*$/i, "").trim();
    const done = (x) => {
      if (!about.isConnected) return;
      about.classList.remove("loading");
      const t = about.querySelector(".ab-text");
      if (x && x.extract) {
        t.textContent = x.extract;
        if (x.url) { wiki.href = x.url; wiki.classList.remove("disabled"); wiki.lastChild.textContent = srcLabel(x); }
        else wiki.remove();
      } else { t.textContent = "Hittade ingen beskrivning av boken."; t.classList.add("muted"); wiki.remove(); }
    };
    getBookSummary(wTitle, authorNames(naturalName(book.author))[0], { isbn: book.isbn || "" }).then(done).catch(() => done(null));
  }
  const gr = document.createElement("a");
  gr.className = "btn-text";
  gr.target = "_blank";
  gr.rel = "noopener";
  gr.style.marginTop = book ? "0" : "8px";
  gr.innerHTML = ICON_OPEN + "Öppna på Goodreads";
  const updGr = () => { gr.href = goodreadsUrl({ author: inA.value.trim(), title: inT.value.trim(), isbn: normalizeIsbn(inI.value) }); };
  [inA, inT, inI].forEach((i) => i.addEventListener("input", updGr));
  updGr();
  body.appendChild(gr);
  let av = null;
  if (book && book.author && !ANTHOLOGY.includes(normName(book.author))) {
    av = document.createElement("button");
    av.className = "btn-text";
    av.innerHTML = ICON_TIPS + "Författaren: alla böcker och tips";
    av.onclick = () => showTips(book.author.trim()); // bokrutan ligger kvar under författarvyn
    body.appendChild(av);
  }
  // Inlånad bok: Återlämnad döljer den i biblioteket men behåller läsningen i Min läsning.
  let returnedAt = book ? book.returned : 0;
  if (book) {
    const rb = document.createElement("button");
    rb.type = "button"; rb.className = "btn-text small returned-btn";
    rb.textContent = book.returned ? "Ta tillbaka i biblioteket" : "Markera som återlämnad";
    rb.onclick = () => { returnedAt = book.returned ? 0 : Date.now(); [...dlg.el.querySelectorAll(".actions .btn-text")].pop().click(); returnedAt = book.returned; };
    const syncRet = () => { rb.hidden = !inBor.value.trim() && !book.returned; };
    inBor.addEventListener("input", syncRet); syncRet();
    borRow.appendChild(rb);
  }
  // Befintliga böcker: Om boken överst, sedan läst, sedan taggar och därefter övriga uppgifter i vanlig ordning.
  // Nya böcker behåller ordningen med författare och titel först.
  if (book) {
    const rest = [fA, fT, fI, langRow, serRow, fO, fC, loanRow, borRow];
    for (const el of [about, wiki, gr, av, sw, who, dateBox, picker && picker.row, fNote, fG, ...tagEls, ...rest].filter(Boolean)) body.appendChild(el);
  }

  const dlg = dialog({
    title: book ? "Redigera bok" : "Ny bok",
    body,
    neutral: book ? { label: "Radera boken", action: () => { confirmDelete(book, () => dlg.close()); return false; } } : null,
    buttons: [
      { label: "Avbryt" },
      { label: "Spara", action: () => {
        const author = inA.value.trim(), title = inT.value.trim();
        if (!author && !title) { toast("Fyll i författare eller titel"); return false; }
        const tags = parseTags(inG.value), isbn = normalizeIsbn(inI.value);
        if (!book && !tags.some((t) => META.includes(t))) {
          toast("Välj minst en metatagg: " + META.join(", "));
          body.querySelector(".sugg-meta")?.scrollIntoView({ block: "center", behavior: "smooth" });
          return false;
        }
        const pages = parseInt(inP.value, 10) || 0, language = selLang.value, note = inNote.value.trim();
        const year = parseYear(inY.value);
        // Tom del = i serien utan nummer (-1). "0" är en riktig del (t.ex. förhistoria) och sorteras före 1.
        const series = inSer.value.trim(), seriesNo = series && inNo.value.trim() !== "" ? num1(inNo.value) : -1;
        const loanTo = inLoan.value.trim();
        // Datum från fältet (lokal tid, mitt på dagen); behåll exakt tid om datumet inte ändrats.
        let loanDate = 0;
        if (loanTo) {
          const iso = inLoanD.value;
          loanDate = !iso ? 0 : book && book.loanDate && toIso(book.loanDate) === iso ? book.loanDate : new Date(iso + "T12:00:00").getTime() || 0;
        }
        let rf = { read, readBy: read ? readBy : [], pagesRead: 0, pagesBy: {} };
        if (partial && !isCol) {
          const st = {}, keys = prKeys();
          for (const r of keys) {
            const v = prVal[r].trim(), n = Math.max(0, parseInt(v, 10) || 0);
            if ((r in prFull && v === prFull[r]) || (n && pages && n >= pages)) st[r] = { full: true }; // alla sidor lästa = läst
            else if (n) st[r] = { pages: n };
            else if (keys.length > 1) { toast(`Fyll i hur många sidor ${r} har läst`); return false; }
          }
          rf = readFields(st, readBy);
          if (st[""] && st[""].full) { rf.read = true; rf.pagesRead = 0; }
        }
        // Samlingens läst-status ändras bara via texterna (rutan "Välj lästa texter").
        if (isCol) { const cur = bookById(book.id) || book; rf = { read: cur.read, readBy: [...(cur.readBy || [])], pagesRead: cur.pagesRead || 0, pagesBy: { ...cur.pagesBy } }; }
        const borrowedFrom = inBor.value.trim(), shelf = picker ? picker.value() : book ? book.shelf : "";
        // Läsdatum för dem som läst hela boken.
        const st1 = readStates(rf), readOn = {};
        for (const r of isCol ? fullReaders() : READERS.filter((x) => st1[x] && st1[x].full)) {
          const d = dates[r] || (wasFull.has(r) ? { y: "", m: "" } : { y: thisMonth().slice(0, 4), m: thisMonth().slice(5) });
          if (!d.y) continue;
          const v = d.y + (d.m ? "-" + d.m : "");
          if (!/^[12]\d{3}$/.test(d.y) || v > thisMonth()) { toast(`Kontrollera läsdatumet för ${r}`); return false; }
          readOn[r] = v;
        }
        const returnDate = !borrowedFrom || !inRet.value ? 0
          : book && book.returnDate && toIso(book.returnDate) === inRet.value ? book.returnDate : new Date(inRet.value + "T12:00:00").getTime() || 0;
        if (!book) {
          addBookDoc({ author, title, tags, ...rf, isbn, added: Date.now(), pages, language, note, origin, country, year, series, seriesNo, loanTo, loanDate,
            borrowedFrom, returnDate, shelf, readOn, favBy,
            ...(books.some((x) => x.gender && sameAuthor(x.author, author)) ? {} : extra) });
          const oc = otherCountryChanges(author, cleanFields({ country }).country, null);
          if (oc.length) commit(oc, `Satte land för ${displayAuthor(author)}: ${country.map(countryName).join(", ")}`);
          if (fromWishId) { deleteWish(fromWishId); toast(`”${title}” flyttad från önskelistan till biblioteket`); }
          else setTimeout(() => checkWishAfterAdd(author, title), 300);
        } else {
          const next = { author, title, tags, ...rf, isbn, pages, language, note, origin, country, year, series, seriesNo, loanTo, loanDate, borrowedFrom, returnDate, shelf, readOn, returned: returnedAt };
          // Raderad på den andra telefonen medan dialogen var öppen?
          if (!bookById(book.id)) {
            dialog({ title: "Boken är borttagen", body: "Boken togs bort på en annan enhet medan du redigerade den. Vill du spara den som en ny bok?",
              buttons: [{ label: "Avbryt" }, { label: "Spara som ny", action: () => { addBookDoc({ ...next, added: book.added || Date.now() }); } }] });
            return;
          }
          // Skicka bara det du faktiskt ändrat (jämfört med när dialogen öppnades), så att samtidiga ändringar från den andra telefonen inte skrivs över.
          const changed = Object.fromEntries(Object.entries(cleanFields(next)).filter(([k, v]) => !sameVal(v, book[k])));
          const oc = changed.country ? otherCountryChanges(author, changed.country, book.id) : [];
          // Byter en samling namn följer texternas "(i …)" med.
          const pc = isCol && changed.title ? partsOf(book).map((p) => bookChange(p.id, { title: `${partTitle(p)} (i ${changed.title})` })).filter(Boolean) : [];
          if (pc.length) {
            commit([bookChange(book.id, changed), ...pc, ...oc].filter(Boolean), `Döpte om samlingen ”${short(book.title)}” till ”${short(changed.title)}” (${pc.length} texter följde med)`);
          } else if (oc.length) {
            const chs = [bookChange(book.id, changed), ...oc].filter(Boolean);
            commit(chs, `Ändrade ”${short(title)}” och satte land för ${displayAuthor(author)}: ${changed.country.map(countryName).join(", ") || "inget"} (${plural(oc.length + 1)})`);
          } else if (Object.keys(changed).length) updateBookDoc(book.id, changed);
          // Återlämnad (eller tillbakatagen): texterna i en samling följer med.
          if (returnedAt !== book.returned) {
            const parts = returnedAt ? (isCol ? partsOf(book) : []) : returned.filter((p) => { const m = p.title.match(PART_RE); return m && colKey(m[1]) === colKey(book.title); });
            commit(parts.map((p) => bookChange(p.id, { returned: returnedAt })), `Texterna i ”${short(title)}” ${returnedAt ? "återlämnade" : "tillbaka"}`, { sync: false });
            const back = [book, ...parts].map((x) => x.id);
            snackbar(returnedAt ? `”${short(title)}” återlämnad. Läsningen finns kvar i Min läsning.` : `”${short(title)}” är tillbaka i biblioteket`, "Ångra",
              () => commit(back.map((id) => bookChange(id, { returned: book.returned })), `Ångrade återlämning: ”${short(title)}”`, { sync: false }), 8000);
          }
        }
        authorGroups({ author }).forEach((g) => expanded.add(g.key));
        if (fromScan) snackbar(`”${title}” sparad`, "Skanna nästa", () => startScan(false), 6000);
      } }
    ]
  });
  // Stjärnan vid rubriken: min favorit. Gäller direkt på befintliga böcker, sparas med boken på nya.
  const h = dlg.el.querySelector("h2"), star = document.createElement("button"), oth = document.createElement("small");
  h.classList.add("with-star");
  star.type = "button"; star.className = "fav-btn";
  const drawStar = () => {
    const f = book ? (bookById(book.id) || book).favBy : favBy, me = currentReader(), on = me ? f.includes(me) : f.length > 0;
    star.textContent = on ? "★" : "☆"; star.classList.toggle("on", on);
    star.setAttribute("aria-pressed", on); star.setAttribute("aria-label", on ? "Ta bort favorit" : "Markera som favorit"); star.title = star.getAttribute("aria-label");
    oth.textContent = f.filter((r) => r !== me && me).map((r) => r + "s favorit").join("");
  };
  star.onclick = () => withReader((me) => {
    if (book) { const on = toggleFav(book, me), cur = bookById(book.id); if (cur) cur.favBy = READERS.filter((r) => (r === me ? on : cur.favBy.includes(r))); }
    else favBy = favBy.includes(me) ? favBy.filter((r) => r !== me) : [...favBy, me];
    drawStar();
  });
  drawStar();
  h.append(oth, star);
  if (book && book.returned) { const p = document.createElement("p"); p.className = "muted small"; p.textContent = `Inlånad bok, återlämnad ${fmtDate(book.returned)}. Den syns bara i Min läsning och under Verktyg.`; body.prepend(p); }
}

// Bekräftelse ovanpå bokrutan: Avbryt går tillbaka till boken, Ta bort stänger även bokrutan (done).
// Ligger boken i den egna läslistan erbjuds också att bara ta bort den därifrån.
function confirmDelete(b, done = null) {
  const onlyQueue = inQueue(b.id) && !listsDenied ? [{ label: "Bara från läslistan", action: () => { queueRemove(b); if (done) done(); } }] : [];
  if (isCollection(b)) {
    const parts = partsOf(b);
    dialog({ body: `Ta bort samlingen ”${b.title}” från appen?\n\nDen har ${parts.length} texter. Tas bara samlingen bort blir texterna kvar som egna böcker.`, stacked: true, buttons: [
      { label: "Avbryt" },
      ...onlyQueue,
      { label: "Bara samlingen", action: () => { const cur = bookById(b.id); if (cur) commitWithUndo([{ c: "books", id: b.id, b: toData(cur), a: null }], `Tog bort samlingen ”${short(cur.title)}”`); if (done) done(); } },
      { label: `Samlingen och ${parts.length} texter`, action: () => {
        const ids = [b.id, ...parts.map((p) => p.id)];
        const ch = ids.map((id) => bookById(id)).filter(Boolean).map((x) => ({ c: "books", id: x.id, b: toData(x), a: null }));
        commitWithUndo(ch, `Tog bort samlingen ”${short(b.title)}” och ${parts.length} texter`);
        if (done) done();
      } }
    ] });
    return;
  }
  dialog({ body: `Ta bort ”${b.title}” från appen?\n\nBoken försvinner ur biblioteket för er båda.`, stacked: onlyQueue.length > 0, buttons: [
    { label: "Avbryt" },
    ...onlyQueue,
    { label: "Ta bort från appen", action: () => { const cur = bookById(b.id); if (cur) commitWithUndo([{ c: "books", id: b.id, b: toData(cur), a: null }], `Tog bort ”${short(cur.title)}”`); if (done) done(); } }
  ] });
}
// Radera alla: först ett obligatoriskt val om säkerhetskopia, sedan en bekräftelse där man skriver RADERA.
function confirmDeleteAll() {
  if (!books.length) return;
  const n = books.length;
  dialog({ title: "Säkerhetskopia först?",
    body: `Du är på väg att radera alla ${n} böcker för er båda. Vill du ladda ner en säkerhetskopia (Excel) innan?`,
    buttons: [
      { label: "Avbryt" },
      { label: "Utan kopia", action: () => setTimeout(() => finalDeleteAll(false), 50) },
      { label: "Ladda ner kopia", action: () => needXlsx().then(() => { exportBooks(sortByAuthor(books), true); setTimeout(() => finalDeleteAll(true), 600); }).catch(() => toast("Kopian kunde inte skapas. Inget är raderat.")) }
    ] });
}
function finalDeleteAll(backedUp) {
  const body = document.createElement("div");
  body.innerHTML = `<p>${backedUp ? "Säkerhetskopian är nedladdad." : "<b>Ingen säkerhetskopia tas.</b>"} Raderingen gäller båda era telefoner och går inte att ångra.</p>
    <p>Skriv <b>RADERA</b> för att bekräfta.</p>`;
  const f = field("Bekräfta");
  body.appendChild(f);
  const inp = f.querySelector("input");
  dialog({ title: `Radera alla ${books.length} böcker`, body, buttons: [
    { label: "Avbryt" },
    { label: "Radera allt", action: () => {
      if (inp.value.trim().toUpperCase() !== "RADERA") { toast("Skriv RADERA för att bekräfta"); return false; }
      commit([...books, ...returned].map((b) => ({ c: "books", id: b.id, b: toData(b), a: null })), `Raderade alla ${books.length} böcker`);
      toast("Alla böcker raderade");
    } }
  ] });
  setTimeout(() => inp.focus(), 100);
}

// Lägg till-knappen bredvid antalet: kort tryck öppnar skannern, långt tryck samma vy i läget Skriv in.
{
  const btn = $("addMain");
  let timer = null, long = false;
  const clear = () => { clearTimeout(timer); timer = null; };
  btn.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    long = false; clear();
    timer = setTimeout(() => { timer = null; long = true; if (navigator.vibrate) navigator.vibrate(30); mode === "wish" ? startScan("add") : writeForm(); }, 500);
  });
  for (const ev of ["pointerup", "pointercancel", "pointerleave"]) btn.addEventListener(ev, clear);
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
  btn.onclick = (e) => { clear(); if (long) { long = false; e.preventDefault(); return; }
    // Önskelistan: oftast kan man inte skanna en bok man inte har, så kort tryck öppnar rutan Ny önskning direkt.
    if (mode === "wish") editWish(null); else startScan("add");
  };
}

// ---------- Streckkod ----------
// Kameraskanning: Android använder webbläsarens egen läsare, iPhone (och datorer utan sådan) ZXing från barcode.js.
// Går kameran inte att starta kan man alltid skriva in ISBN.
let scanStream = null;
let scanning = false;
let scanCheck = false; // "Har vi den?": bara kolla, lägg inte till
// Skannervyns lägen: "add" (Skanna) och "check" (Har vi den?). "write" (Skriv in) stänger skannern och öppnar formuläret.
let scanMode = "add";
let camProblem = ""; // varför kameran inte går att använda (visas i Skriv in)
// Skriv in: direkt till formuläret (ISBN går att söka på där).
function writeForm(note = "") {
  if (!$("scanner").hidden) stopScan();
  mode === "wish" ? editWish(null) : editBook(null);
  if (note) toast(note);
}
function setScanMode(m) {
  if (m === "write") { writeForm(); return; }
  if (m === true) m = "check"; else if (m === false || !m) m = "add";
  scanMode = m;
  scanCheck = m === "check";
  for (const b of document.querySelectorAll("#scanTabs button")) b.classList.toggle("on", b.dataset.m === m);
  // ISBN-rutan visas bara i Har vi den? när kameran inte går att använda.
  const write = !!camProblem;
  if (write && m === "add") { writeForm("Kameran går inte att använda. Skriv ISBN och tryck Sök, eller fyll i själv."); return; }
  $("scanWrite").hidden = !write;
  $("scanner").classList.toggle("writing", write);
  $("scanNote").hidden = !camProblem;
  $("scanNote").textContent = camProblem;
  $("scanHint").textContent = write ? "Skriv ISBN för att se om ni har boken"
    : m === "check" ? "Har vi den? Rikta kameran mot streckkoden" : "Rikta kameran mot bokens streckkod";
  if (write && !$("scanner").hidden) setTimeout(() => $("scanIsbn").focus(), 50);
  if (!write && !$("scanner").hidden && !scanStream) startCamera();
}
for (const b of document.querySelectorAll("#scanTabs button")) b.onclick = () => setScanMode(b.dataset.m);
// Streckkodsläsare: webbläsarens egen (Chrome på Android) om den kan läsa EAN-13, annars ZXing (WebAssembly) som ligger
// i appen själv – iPhone/Safari saknar BarcodeDetector. Laddas bara när den behövs.
const SCAN_FORMATS = ["ean_13", "ean_8", "upc_a"];
let zxingDetector = null;
async function makeDetector() {
  if ("BarcodeDetector" in window) {
    try {
      const ok = await BarcodeDetector.getSupportedFormats();
      if (ok.includes("ean_13")) return new BarcodeDetector({ formats: SCAN_FORMATS });
    } catch (e) {}
  }
  if (!zxingDetector) {
    const m = await import("./barcode.js");
    const wasm = new URL("./zxing_reader.wasm", import.meta.url).href;
    await m.prepareZXingModule({ overrides: { locateFile: (path, prefix) => (path.endsWith(".wasm") ? wasm : prefix + path) }, fireImmediately: true });
    zxingDetector = new m.BarcodeDetector({ formats: SCAN_FORMATS });
  }
  return zxingDetector;
}
// Öppnar skannervyn i valt läge ("add", "write" eller "check"; true/false betyder Har vi den?/Skanna).
function startScan(m = "add", note = "") {
  camProblem = "";
  $("scanIsbn").value = "";
  $("scanner").hidden = false;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) camProblem = "Den här webbläsaren kan inte använda kameran. Skriv in ISBN-numret.";
  if (note) camProblem = note;
  setScanMode(m);
}
let camStarting = false;
async function startCamera() {
  if (scanStream || camStarting || camProblem) return;
  camStarting = true;
  let detector;
  try {
    // Kameran startas först (direkt efter trycket), läsaren laddas samtidigt.
    const cam = navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
    [scanStream, detector] = await Promise.all([cam, makeDetector()]);
  } catch (err) {
    camStarting = false;
    if (scanStream) { scanStream.getTracks().forEach((t) => t.stop()); scanStream = null; }
    if ($("scanner").hidden) return;
    camProblem = "Kameran kunde inte startas (" + (err && err.message ? err.message : err) + "). Skriv in ISBN i stället.";
    setScanMode(scanMode);
    return;
  }
  camStarting = false;
  if ($("scanner").hidden) { scanStream.getTracks().forEach((t) => t.stop()); scanStream = null; return; }
  const video = $("scanVideo");
  video.srcObject = scanStream;
  try { await video.play(); } catch (e) {}
  scanning = true;
  const tick = async () => {
    if (!scanning) return;
    try {
      if (video.readyState >= 2) {
        const codes = await detector.detect(video);
        if (codes.length && scanning) {
          const raw = codes[0].rawValue;
          if (navigator.vibrate) navigator.vibrate(60);
          stopScan();
          onBarcode(raw);
          return;
        }
      }
    } catch (e) {}
    setTimeout(tick, 200);
  };
  tick();
}
function stopScan() {
  scanning = false;
  if (scanStream) { scanStream.getTracks().forEach((t) => t.stop()); scanStream = null; }
  $("scanVideo").srcObject = null;
  $("scanner").hidden = true;
  $("scanIsbn").blur();
}
$("scanClose").onclick = stopScan;
{
  const go = () => {
    const v = $("scanIsbn").value.trim();
    if (!v) { $("scanIsbn").focus(); return; }
    stopScan(); onBarcode(v);
  };
  $("scanGo").onclick = go;
  $("scanIsbn").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } });
}

function onBarcode(raw) {
  const isbn = normalizeIsbn(raw);
  if (!isValidIsbn(isbn)) {
    dialog({ body: `Streckkoden ${raw} ser inte ut att vara ett ISBN. Bokens ISBN-streckkod börjar oftast med 978 eller 979.`, buttons: [
      { label: "Avbryt" }, { label: "Försök igen", action: () => startScan(scanMode) }
    ] });
    return;
  }
  if (scanCheck) { checkIsbn(isbn); return; }
  const existing = books.find((b) => b.isbn === isbn);
  if (mode === "wish") {
    const prog = progress(`Söker efter ISBN ${isbn} …`);
    lookup(isbn).then((res) => {
      prog.close();
      if (existing) toast(`Du har redan ”${existing.title}” i biblioteket`);
      else if (!res) toast("Hittade ingen information om boken. Fyll i själv.");
      editWish(null, { ...(res || (existing ? { author: existing.author, title: existing.title } : {})), isbn });
    });
    return;
  }
  if (existing) {
    dialog({ title: "Boken finns redan", body: `”${existing.title}” av ${existing.author} finns redan i biblioteket.`,
      neutral: { label: "Skanna nästa", action: () => startScan(false) },
      buttons: [{ label: "Avbryt" }, { label: "Öppna", action: () => { editBook(existing); return false; } }] });
    return;
  }
  const prog = progress(`Söker efter ISBN ${isbn} …`);
  lookup(isbn).then((res) => {
    prog.close();
    if (!res) toast("Hittade ingen information om boken. Fyll i författare och titel själv.");
    editBook(null, res, isbn, true);
  });
}

function progress(text) {
  const b = document.createElement("div");
  b.className = "progress";
  b.innerHTML = `<div class="spinner"></div><div>${esc(text)}</div>`;
  const d = dialog({ body: b, cancelable: false });
  d.el.querySelector(".body").style.padding = "0";
  return d;
}

// Uppslag: LIBRIS (svenska böcker), Google Books, Open Library.
async function getJson(url) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 8000);
  try { const r = await fetch(url, { signal: ctl.signal }); return r.ok ? await r.json() : null; }
  catch (e) { return null; } finally { clearTimeout(t); }
}
const first = (v) => Array.isArray(v) ? (v[0] || "") : (v || "");
function invertName(n) {
  const p = String(n).split(",").map((s) => s.trim()).filter((s) => s && !/\d/.test(s));
  return p.length >= 2 ? p[1] + " " + p[0] : (p[0] || "");
}
// Ursprung och land vid skanning: författarens andra böcker i biblioteket först, annars Wikidata (max 10 s).
async function lookupPlace(author) {
  const none = { origin: [], country: [], gender: "", awards: [] };
  if (!author) return none;
  const own = books.find((x) => x.origin.length && sameAuthor(x.author, author));
  const ownC = authorCountry(author);
  const ownG = books.find((x) => x.gender && sameAuthor(x.author, author));
  if (own && ownC.length && ownG) return { origin: [...own.origin], country: ownC, gender: ownG.gender, awards: ownG.awards };
  const p = await Promise.race([getAuthorPlace(naturalName(author)).catch(() => none), new Promise((r) => setTimeout(() => r(none), 10000))]);
  return { origin: own ? [...own.origin] : p.origin, country: ownC.length ? ownC : p.country,
    gender: ownG ? ownG.gender : (p.gender || "U"), awards: ownG ? ownG.awards : (p.awards || []) };
}
async function lookupBasic(isbn) {
  const sources = [
    async () => { const j = await getJson(`https://libris.kb.se/xsearch?query=isbn:${isbn}&format=json&n=1`);
      const o = j?.xsearch?.list?.[0]; return o ? { author: invertName(first(o.creator)), title: first(o.title).split(" / ")[0].trim(), language: normLang(first(o.language)) } : null; },
    async () => { const j = await getJson(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`);
      const v = j?.items?.[0]?.volumeInfo; return v ? { author: (v.authors || [""])[0], title: v.title || "", language: normLang(v.language), pages: v.pageCount || 0 } : null; },
    async () => { const j = await getJson(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`);
      const o = j?.["ISBN:" + isbn]; return o ? { author: o.authors?.[0]?.name || "", title: o.title || "", pages: o.number_of_pages || 0 } : null; }
  ];
  for (const s of sources) { try { const r = await s(); if (r && r.title) return r; } catch (e) {} }
  return null;
}
// Titlar från bokdatabaserna: "Beethoven : biografin" → "Beethoven: Biografin".
const tidyTitle = (t) => String(t || "").replace(/\s+:\s*/g, ": ").replace(/: (\p{Ll})/gu, (m, c) => ": " + c.toUpperCase()).trim();
async function lookup(isbn) {
  const found = await lookupBasic(isbn);
  if (found) {
    found.title = tidyTitle(found.title);
    const [pages, origin, year] = await Promise.all([
      found.pages ? found.pages : Promise.race([fetchPages({ isbn, title: found.title, author: found.author }).catch(() => 0), new Promise((r) => setTimeout(() => r(0), 10000))]),
      lookupPlace(found.author),
      Promise.race([fetchYear(found).catch(() => null), new Promise((r) => setTimeout(() => r(null), 10000))])
    ]);
    found.pages = pages || 0;
    found.origin = origin.origin;
    found.country = origin.country;
    found.gender = origin.gender;
    found.awards = origin.awards;
    found.year = year || 0;
  }
  return found;
}

// Utgivningsår (första utgåvan av verket): Wikidata via författarens verk (titlar på flera språk),
// annars Open Library (first_publish_year).
async function fetchYear({ title, author }) {
  if (!title) return null;
  const a = author && !ANTHOLOGY.includes(normName(author)) ? authorNames(naturalName(author))[0] : "";
  if (a) {
    try {
      const w = await getWorks(a);
      const hit = w.works.find((x) => x.year && (x.titles && x.titles.length ? x.titles : [x.title]).some((t) => sameTitle(title, t)));
      if (hit) return Number(hit.year);
    } catch (e) {}
  }
  const q = `title=${encodeURIComponent(title)}` + (a ? `&author=${encodeURIComponent(a)}` : "");
  const s = await getJson(`https://openlibrary.org/search.json?${q}&fields=title,first_publish_year&limit=5`);
  const ys = (s?.docs || []).map((x) => x.first_publish_year).filter(Boolean);
  return ys.length ? Math.min(...ys) : null;
}

// Sidantal: Open Library (ISBN), Google Books (ISBN), sedan Open Library via titel + författare (medianvärde av utgåvorna).
async function fetchPages({ isbn, title, author }) {
  if (isbn) {
    const o = await getJson(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`);
    const n1 = o?.["ISBN:" + isbn]?.number_of_pages; if (n1) return n1;
    const g = await getJson(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`);
    const n2 = g?.items?.[0]?.volumeInfo?.pageCount; if (n2) return n2;
  }
  if (title) {
    const q = `title=${encodeURIComponent(title)}` + (author ? `&author=${encodeURIComponent(author)}` : "");
    const s = await getJson(`https://openlibrary.org/search.json?${q}&fields=title,number_of_pages_median&limit=3`);
    const d = (s?.docs || []).find((x) => x.number_of_pages_median);
    if (d) return d.number_of_pages_median;
  }
  return null;
}

// Hämtar saknade sidantal och utgivningsår i bakgrunden. Varje träff sparas direkt,
// så det som hunnit hämtas finns kvar även om appen stängs.
// Texter i samlingar hoppas över: en sökning på titeln skulle ge en fristående utgåvas sidor och år.
const needsFill = (b) => (!b.pages || !b.year) && !PART_RE.test(b.title);
function fetchAllPages() {
  const missing = books.filter(needsFill);
  if (!missing.length) { toast("Alla böcker har redan sidantal och år"); return; }
  backgroundPages(missing);
}
let bgPagesRunning = false;
async function backgroundPages(list) {
  list = list.filter((x) => !PART_RE.test(x.title || ""));
  if (bgPagesRunning) { toast("Hämtning pågår redan"); return; }
  if (!list.length) return;
  bgPagesRunning = true;
  let cancelled = false, done = 0, found = 0;
  const logged = []; // en enda rad i ändringsloggen för hela hämtningen
  const pill = document.createElement("div");
  pill.className = "bgjob";
  pill.innerHTML = `<div class="spinner"></div><span></span><button aria-label="Avbryt">✕</button>`;
  const label = pill.querySelector("span");
  const upd = () => { label.textContent = `Hämtar sidor och år ${done}/${list.length} (hittade ${found})`; };
  pill.querySelector("button").onclick = () => { cancelled = true; };
  upd();
  $("count").after(pill);
  for (const b of list) {
    if (cancelled) break;
    const cur = books.find((x) => x.id === b.id) || b;
    if (cur.pages && cur.year) { done++; upd(); continue; }
    try {
      const [n, y] = await Promise.all([cur.pages ? null : fetchPages(cur).catch(() => null), cur.year ? null : fetchYear(cur).catch(() => null)]);
      const f = {};
      if (n) f.pages = n;
      if (y) f.year = y;
      const ch = Object.keys(f).length && bookById(b.id) ? bookChange(b.id, f) : null;
      if (ch) { commit([ch], "", { log: false }); logged.push(ch); found++; }
    } catch (e) {}
    done++; upd();
    // Open Library ber om högst ett anrop per sekund (utan identifiering); varje bok kan ge 2–3 anrop.
    await new Promise((res) => setTimeout(res, 2500));
  }
  pill.remove();
  bgPagesRunning = false;
  if (logged.length) writeLog(logged, `Hämtade sidantal/år för ${plural(logged.length)}`);
  const bk = (n) => n === 1 ? "1 bok" : `${n} böcker`;
  toast(cancelled ? `Avbröt. Hittade uppgifter för ${bk(found)}.` : `Sidantal eller år hittades för ${found} av ${bk(list.length)}.`);
}

// Engångsstädning: taggar som är ursprung (t.ex. "Afrikanskt") flyttas till fältet Ursprung.
function migrateOriginTags() {
  const list = books.filter((b) => b.tags.some((t) => ORIGINS.includes(t)));
  dialog({ title: "Flytta ursprungstaggar",
    body: `${list.length} böcker har ursprung som tagg (t.ex. Afrikanskt, Ryskt). Taggarna flyttas till fältet Ursprung och tas bort som taggar.`,
    buttons: [{ label: "Avbryt" }, { label: "Flytta", action: () => {
      commit(list.map((b) => bookChange(b.id, {
        tags: b.tags.filter((t) => !ORIGINS.includes(t)),
        origin: [...new Set([...b.origin, ...b.tags.filter((t) => ORIGINS.includes(t))])]
      })), `Flyttade ursprungstaggar för ${list.length} böcker`);
      toast(`Ursprung flyttat för ${list.length} böcker`);
    } }] });
}

// ---------- Import ----------
const H = {
  author: ["författare", "forfattare", "author", "authors", "upphov", "upphovsperson"],
  title: ["titel", "title", "bok", "boktitel", "verk"],
  tags: ["taggar", "tagg", "tags", "tag", "kategori", "kategorier", "category", "categories", "genre"],
  status: ["status", "läst", "last", "lässtatus", "read"],
  isbn: ["isbn", "isbn-13", "isbn13", "isbn-10", "isbn10"],
  note: ["anteckning", "anteckningar", "notering", "kommentar", "note", "notes"],
  language: ["språk", "sprak", "language", "lang"],
  pages: ["sidor", "sidantal", "antal sidor", "pages"],
  origin: ["ursprung", "origin", "härkomst", "harkomst", "nationalitet"],
  country: ["land", "länder", "lander", "country", "countries"],
  year: ["år", "ar", "utgiven", "utgivningsår", "utgivningsar", "publiceringsår", "publikationsår", "publikationsar", "year", "published"],
  readBy: ["läst av", "last av", "read by"],
  series: ["serie", "series", "bokserie"],
  seriesNo: ["del", "seriedel", "del i serien", "delnummer", "nr i serien", "series number", "series no"],
  loanTo: ["utlånad till", "utlanad till", "utlånad", "utlanad", "lånad av", "lanad av", "loaned to"],
  borrowedFrom: ["inlånad från", "inlanad fran", "inlånad", "inlanad", "lånad från", "lanad fran", "borrowed from"],
  shelf: ["hylla", "rum / hylla", "rum/hylla", "placering", "shelf"],
  shelfLevel: ["hyllplan", "plan", "shelf level"],
  gift: ["presenttips", "present", "gift"],
  readOn: ["läsdatum", "lasdatum", "läst datum"],
  favBy: ["favorit", "favorit för", "favoriter"],
  returned: ["återlämnad", "aterlamnad"]
};
let importTarget = "library";
const READ_V = ["läst", "last", "ja", "j", "x", "1", "true", "sant", "read", "yes", "✓", "✔"];
const UNREAD_V = ["oläst", "olast", "nej", "n", "0", "false", "falskt", "unread", "no"];
const norm = (s) => String(s ?? "").trim().toLowerCase().replace(/:$/, "");

let xlsxLoad = null;
function needXlsx() {
  if (typeof XLSX !== "undefined") return Promise.resolve();
  return xlsxLoad = xlsxLoad || new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
    s.onload = ok;
    s.onerror = () => { xlsxLoad = null; s.remove(); fail(new Error("Excel-läsaren kunde inte laddas.")); };
    document.head.appendChild(s);
  });
}
setTimeout(() => needXlsx().catch(() => {}), 6000); // finns då även offline
$("importInput").onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    await needXlsx();
    const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
    // En hel export har två flikar: Böcker och Önskelista. Välj fliken som hör till det man importerar.
    const want = importTarget === "wish" ? /^önskelista$/i : /^böcker$/i;
    const ws = wb.Sheets[wb.SheetNames.find((n) => want.test(n.trim())) || wb.SheetNames[0]];
    if (!ws) throw new Error("Hittade inget kalkylblad i filen.");
    const grid = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: "", blankrows: false })
      .map((r) => r.map((c) => String(c ?? "").trim()));
    const rows = toRows(grid);
    if (!rows.length) dialog({ body: "Hittade inga böcker i filen. Använd rubrikerna Författare och Titel (och gärna Taggar, Status och ISBN), eller lägg författare i kolumn A och titel i kolumn B.", buttons: [{ label: "OK" }] });
    else if (importTarget === "wish") askImportWishes(rows);
    else askCommonTag(rows);
  } catch (err) {
    dialog({ title: "Importen misslyckades", body: "Filen verkar inte vara en Excelfil i .xlsx-format.\n\n" + (err.message || err), buttons: [{ label: "OK" }] });
  }
};

// "1867–69" → 1867, "375 f.Kr." → -375, "-375" → -375
function parseYear(v) {
  const t = String(v ?? "").trim();
  const m = t.match(/-?\d{1,4}/);
  if (!m) return 0;
  const y = parseInt(m[0], 10);
  return /f\.?\s?kr|\bbc\b|\bbce\b/i.test(t) ? -Math.abs(y) : y;
}
function toRows(grid) {
  if (!grid.length) return [];
  const header = grid[0];
  const find = (names) => { const i = header.findIndex((v) => names.includes(norm(v))); return i < 0 ? null : i; };
  let aCol = find(H.author), tCol = find(H.title);
  const gCol = find(H.tags), sCol = find(H.status), iCol = find(H.isbn), nCol = find(H.note);
  const lCol = find(H.language), pCol = find(H.pages), rbCol = find(H.readBy), oCol = find(H.origin), yCol = find(H.year), cCol = find(H.country);
  const seCol = find(H.series), snCol = find(H.seriesNo), loCol = find(H.loanTo), giCol = find(H.gift);
  const boCol = find(H.borrowedFrom), shCol = find(H.shelf), slCol = find(H.shelfLevel), roCol = find(H.readOn), faCol = find(H.favBy), reCol = find(H.returned);
  const hasHeader = [aCol, tCol, gCol, sCol, iCol, nCol, lCol, pCol, rbCol, oCol, yCol, seCol, snCol, loCol, cCol].some((x) => x !== null);
  if (aCol === null && tCol === null) { aCol = 0; tCol = 1; }
  else if (aCol === null) aCol = tCol === 0 ? 1 : 0;
  else if (tCol === null) tCol = aCol === 1 ? 0 : 1;
  const data = hasHeader ? grid.slice(1) : grid;
  const out = [];
  for (const r of data) {
    const author = (r[aCol] || "").trim(), title = (r[tCol] || "").trim();
    if (!author && !title) continue;
    const tags = gCol === null ? [] : parseTags(r[gCol] || "");
    const sv = sCol === null ? "" : norm(r[sCol]);
    // "Delvis (120 s.)" från exporten: delvis läst med antal lästa sidor.
    const pm = sv.match(/^delvis(?:\s*l[äa]st)?\s*\(?\s*(\d+)?/);
    const pagesRead = pm ? (parseInt(pm[1], 10) || 0) : 0;
    const read = pm ? false : READ_V.includes(sv) ? true : UNREAD_V.includes(sv) ? false : null;
    const isbn = iCol === null ? "" : normalizeIsbn(r[iCol]);
    const note = nCol === null ? "" : (r[nCol] || "").trim();
    const language = lCol === null ? "" : normLang(r[lCol]);
    const pages = pCol === null ? 0 : (parseInt(String(r[pCol]).replace(/\D/g, ""), 10) || 0);
    const readBy = rbCol === null ? [] : READERS.filter((n) => String(r[rbCol] || "").toLowerCase().includes(n.toLowerCase()));
    // "Läst av: David, Felicia (120 s.)": Felicia har läst en del.
    const pagesBy = cleanPagesBy(rbCol === null ? {} : Object.fromEntries(readBy.map((n) => [n, (String(r[rbCol]).match(new RegExp(n + "\\s*\\((\\d+)", "i")) || [])[1]])));
    const origin = oCol === null ? [] : parseTags(r[oCol] || "");
    const country = cCol === null ? [] : parseCountries(r[cCol] || "");
    const year = yCol === null ? 0 : parseYear(r[yCol]);
    const series = seCol === null ? "" : (r[seCol] || "").trim();
    const snRaw = snCol === null ? "" : String(r[snCol] ?? "").replace(/[^\d.,]/g, "");
    const seriesNo = !series || snRaw === "" ? -1 : num1(snRaw);
    const loanTo = loCol === null ? "" : (r[loCol] || "").trim();
    const cell = (c) => (c === null ? "" : String(r[c] ?? "").trim());
    const borrowedFrom = cell(boCol), shelf = cell(shCol), shelfLevel = cell(slCol);
    const gift = giCol !== null && /^(ja|j|x|yes|y|1|true|sant)$/i.test(String(r[giCol] || "").trim());
    // Delvis läst vinner över "Läst av" (exporten skriver både "Delvis (120 s.)" och vem som läser).
    out.push({ author, title, tags, read: pagesRead ? false : readBy.length ? true : read, isbn, note, language, pages, readBy, origin, country, year, series, seriesNo, loanTo, borrowedFrom, shelf, shelfLevel, pagesRead, pagesBy, gift,
      // "David 2026-12, Felicia 2019"
      readOn: cleanReadOn(Object.fromEntries(READERS.map((n) => [n, (cell(roCol).match(new RegExp(n + "\\s*:?\\s*(\\d{4}(?:-\\d{2})?)", "i")) || [])[1]]))),
      favBy: READERS.filter((n) => cell(faCol).toLowerCase().includes(n.toLowerCase())), returned: /^ja$/i.test(cell(reCol)) });
  }
  return out;
}

// Taggar i importen läggs alltid till. "-Tagg" tar bort just den taggen från en befintlig bok. Taggar ersätts aldrig helt.
const splitTagOps = (tags) => ({ add: tags.filter((t) => !t.startsWith("-")), remove: tags.filter((t) => t.startsWith("-")).map((t) => t.slice(1).trim()).filter(Boolean) });
function askCommonTag(rows) {
  const body = document.createElement("div");
  const own = rows.filter((r) => r.tags.length).length;
  const msg = document.createElement("div");
  msg.textContent = `Hittade ${rows.length} böcker i filen.\n\nSka alla få en gemensam tagg? Lämna tomt för ingen.` +
    (own ? `\n\n${own} av böckerna har taggar i filen. De läggs till på böcker som redan finns. ”-Tagg” tar bort den taggen.` : "");
  const f = field("Gemensam tagg, t.ex. Skönlitteratur");
  const existing = planImport(rows, [], false).matched;
  let replace = false;
  const rp = document.createElement("div");
  rp.className = "switch-row";
  rp.innerHTML = `<span>Ersätt ursprung och språk på de ${existing} böcker som redan finns</span><div class="switch" role="switch" aria-checked="false"></div>`;
  rp.onclick = () => { replace = !replace; rp.lastChild.classList.toggle("on", replace); rp.lastChild.setAttribute("aria-checked", replace); };
  body.append(msg, f);
  if (existing) {
    const hint = document.createElement("div");
    hint.className = "muted small";
    hint.textContent = "Av: bara tomma fält fylls i. På: filens ursprung och språk ersätter de gamla. Taggar läggs alltid till (och tas bort med -), läst-status, anteckningar och sidantal behålls.";
    body.append(rp, hint);
  }
  const inp = f.querySelector("input");
  suggestions(body, "Eller välj en befintlig tagg", (t) => { inp.value = t; });
  dialog({ title: "Importera böcker", body, buttons: [
    { label: "Avbryt" },
    { label: "Importera", action: () => {
      const plan = planImport(rows, parseTags(inp.value), replace);
      const run = () => {
        commit(plan.changes, `Import: ${plan.added} nya, ${plan.updated} uppdaterade`);
        toast(`${plan.added} nya böcker, ${plan.updated} uppdaterade, ${plan.unchanged} oförändrade`);
        setTimeout(() => checkWishesAfterImport(rows), 400);
        if (plan.needPages.length) setTimeout(() => backgroundPages(plan.needPages), 1500);
      };
      // Ändras befintliga böcker visas först vad som händer.
      if (plan.updated) setTimeout(() => previewImport(plan, run), 50); else run();
    } }
  ] });
}
function previewImport(plan, run) {
  const body = document.createElement("div");
  const lines = plan.details.slice(0, 12).map((d) => `• ${d.title}${d.author ? " (" + displayAuthor(d.author) + ")" : ""}: ${d.what}`);
  body.textContent = `${plan.added} nya böcker läggs till och ${plan.updated} befintliga ändras` +
    (plan.tagAdd || plan.tagRemove ? ` (${plan.tagAdd} taggar läggs till, ${plan.tagRemove} tas bort)` : "") + ".\n\n" +
    lines.join("\n") + (plan.details.length > 12 ? `\n… och ${plan.details.length - 12} till` : "") +
    (plan.byIsbn ? `\n\n${plan.byIsbn} böcker matchades på ISBN, resten på författare och titel.` : "") +
    "\n\nDu kan ångra importen i Ändringslogg i menyn.";
  dialog({ title: "Granska ändringar", body, buttons: [{ label: "Avbryt" }, { label: "Genomför", action: run }] });
}
function planImport(rows, common, replace = false) {
  // Exakt (skiftlägesokänslig) jämförelse: normName tar bort siffror, så "Del 1" och "Del 2" skulle bli samma.
  const nk = (x) => String(x || "").trim().toLowerCase().replace(/\s+/g, " ");
  const key = (a, t) => nk(naturalName(a)) + "\u0000" + nk(t); // "Boye, Karin" = "Karin Boye"
  const index = new Map([...returned, ...books].map((b) => [key(b.author, b.title), b]));
  const shelfByName = new Map(shelfCfg.rooms.flatMap((m) => [m, ...m.shelves]).map((h) => [nk(shelfName(h.id)), h.id]));
  const byIsbn = new Map([...returned, ...books].filter((b) => b.isbn).map((b) => [b.isbn, b]));
  const seen = new Set();
  const changes = [], needPages = [], details = [];
  let added = 0, updated = 0, unchanged = 0, matched = 0, isbnHits = 0, tagAdd = 0, tagRemove = 0;
  const now = Date.now();
  for (const r of rows) {
    const ops = splitTagOps([...new Set([...r.tags, ...common])]);
    // ISBN först (säkrast), sedan författare + titel.
    let ex = r.isbn && byIsbn.get(r.isbn);
    if (ex) isbnHits++;
    else ex = index.get(key(r.author, r.title));
    const k = ex ? "id:" + ex.id : key(r.author, r.title);
    if (seen.has(k)) { unchanged++; continue; }
    seen.add(k);
    if (!ex) {
      const data = toData({ author: r.author, title: r.title, tags: ops.add, read: r.read ?? false, isbn: r.isbn, added: now + added,
        language: r.language, pages: r.pages, note: r.note, readBy: r.readBy, origin: r.origin, year: r.year,
        country: (r.country || []).length ? r.country : authorCountry(r.author),
        series: r.series, seriesNo: r.seriesNo, loanTo: r.loanTo, loanDate: r.loanTo ? now : 0,
        borrowedFrom: r.borrowedFrom || "", shelf: shelfByName.get(nk(r.shelf)) || "", shelfLevel: "", pagesRead: r.pagesRead || 0, pagesBy: r.pagesBy || {},
        readOn: Object.fromEntries(Object.entries(r.readOn).filter(([n]) => r.readBy.includes(n) && !r.pagesBy[n] && !r.pagesRead)), favBy: r.favBy, returned: r.returned ? now : 0 });
      const id = doc(booksCol).id;
      changes.push({ c: "books", id, b: null, a: data });
      if (!data.pages || !data.year) needPages.push({ id, isbn: data.isbn, author: data.author, title: data.title });
      added++;
      continue;
    }
    matched++;
    const f = {};
    const lc = (t) => t.toLowerCase();
    const rm = new Set(ops.remove.map(lc));
    const kept = ex.tags.filter((t) => !rm.has(lc(t)));
    const plus = ops.add.filter((t) => !kept.some((x) => lc(x) === lc(t)));
    const minus = ex.tags.filter((t) => rm.has(lc(t)));
    if (plus.length || minus.length) { f.tags = [...kept, ...plus]; tagAdd += plus.length; tagRemove += minus.length; }
    if (replace) {
      if (r.origin.length && !sameVal([...r.origin].sort(), [...ex.origin].sort())) f.origin = r.origin;
      if (r.language && r.language !== ex.language) f.language = r.language;
    } else if (!ex.origin.length && r.origin.length) f.origin = r.origin;
    if ((r.country || []).length && (replace ? !sameVal([...r.country].sort(), [...ex.country].sort()) : !ex.country.length)) f.country = r.country;
    if (!ex.isbn && r.isbn) f.isbn = r.isbn;
    if (!ex.language && r.language) f.language = r.language;
    if (!ex.pages && r.pages) f.pages = r.pages;
    if (!ex.year && r.year) f.year = r.year;
    if (!ex.note && r.note) f.note = r.note;
    if (!ex.series && r.series) f.series = r.series;
    if (r.series && r.seriesNo >= 0 && !(ex.series && ex.seriesNo >= 0)) f.seriesNo = r.seriesNo;
    if (!ex.loanTo && r.loanTo) { f.loanTo = r.loanTo; f.loanDate = now; }
    if (!ex.borrowedFrom && r.borrowedFrom) f.borrowedFrom = r.borrowedFrom;
    if (!shelfPlace(ex.shelf) && shelfByName.has(nk(r.shelf))) f.shelf = shelfByName.get(nk(r.shelf));
    if (r.favBy.length) f.favBy = [...ex.favBy, ...r.favBy];
    // Läsning läggs till per person: hela boken vinner över en del, och importen tar aldrig bort läst.
    const st = readStates(ex);
    for (const n of r.readBy || []) {
      const pg = (r.pagesBy || {})[n] || r.pagesRead || 0;
      if (!pg) st[n] = { full: true }; else if (!st[n]) st[n] = { pages: pg };
    }
    if (r.read === true && !(r.readBy || []).length && !ex.read) for (const n of Object.keys(st)) st[n] = { full: true };
    const rf = readFields(st, ex.readBy || []);
    if (!rf.readBy.length) { if (r.read === true || ex.read) rf.read = true; else rf.pagesRead = ex.pagesRead || r.pagesRead || 0; }
    Object.assign(f, rf);
    const st2 = readStates(rf);
    f.readOn = Object.fromEntries(Object.entries({ ...r.readOn, ...ex.readOn }).filter(([n]) => st2[n] && st2[n].full));
    if ((!ex.pages && !r.pages) || (!ex.year && !r.year)) needPages.push({ id: ex.id, isbn: ex.isbn || r.isbn, author: ex.author, title: ex.title, pages: ex.pages || r.pages, year: ex.year || r.year });
    const ch = bookChange(ex.id, f);
    if (ch) {
      changes.push(ch); updated++;
      const what = [plus.length ? "+" + plus.join(", +") : "", minus.length ? "−" + minus.join(", −") : "",
        fieldNames(Object.keys(ch.a).filter((x) => x !== "tags" && x !== "loanDate"))].filter(Boolean).join(" · ");
      details.push({ title: short(ex.title), author: ex.author, what });
    } else unchanged++;
  }
  return { changes, added, updated, unchanged, matched, byIsbn: isbnHits, needPages, details, tagAdd, tagRemove };
}

// ---------- Export (manuell) ----------
function chooseExport() {
  if (!books.length) { toast("Det finns inga böcker att exportera"); return; }
  const all = sortByAuthor(books);
  const sel = currentSelection;
  if (sel.length === all.length) { exportBooks(all, true); return; }
  choiceDialog("Exportera Excel", [["all", `Hela biblioteket (${all.length} böcker${wishes.length ? " + önskelistan" : ""})`], ["sel", `Det som visas nu (${sel.length} böcker)`]], null,
    (k) => (k === "all" ? exportBooks(all, true) : exportBooks(sel)));
}

// Hela biblioteket exporteras med önskelistan som en andra flik.
function exportBooks(list, withWishes = false) {
  if (typeof XLSX === "undefined") { needXlsx().then(() => exportBooks(list, withWishes)).catch(() => toast("Exporten misslyckades")); return; }
  const aoa = [["Författare", "Titel", "Taggar", "Ursprung", "Land", "Språk", "År", "Status", "Läst av", "Sidor", "ISBN", "Serie", "Del", "Utlånad till", "Inlånad från", "Hylla", "Anteckning", "Läsdatum", "Favorit", "Återlämnad"]].concat(
    [...list, ...(withWishes ? returned : [])].map((b) => [b.author, b.title, b.tags.join(", "), b.origin.join(", "), countriesText(b), b.language || "", b.year || "", b.read ? "Läst" : isPartial(b) ? `Delvis (${b.pagesRead} s.)` : "Oläst",
      (b.readBy || []).map((n) => (b.pagesBy[n] ? `${n} (${b.pagesBy[n]} s.)` : n)).join(", "), b.pages || "", b.isbn || "", b.series || "", b.series && b.seriesNo >= 0 ? b.seriesNo : "", b.loanTo || "", b.borrowedFrom || "", shelfName(b.shelf), b.note || "",
      Object.entries(b.readOn).map(([n, v]) => `${n} ${v}`).join(", "), b.favBy.join(", "), b.returned ? "Ja" : ""]));
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws["!cols"] = [{ wch: 30 }, { wch: 45 }, { wch: 25 }, { wch: 22 }, { wch: 18 }, { wch: 10 }, { wch: 6 }, { wch: 8 }, { wch: 16 }, { wch: 7 }, { wch: 16 }, { wch: 24 }, { wch: 5 }, { wch: 16 }, { wch: 16 }, { wch: 20 }, { wch: 40 }, { wch: 24 }, { wch: 14 }, { wch: 10 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Böcker");
  const nw = withWishes ? wishes.length : 0;
  if (nw) XLSX.utils.book_append_sheet(wb, wishSheet(), "Önskelista");
  const data = XLSX.write(wb, { type: "array", bookType: "xlsx" });
  const blob = new Blob([data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Bibliotek.xlsx";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  try { localStorage.setItem(BACKUP_KEY, String(Date.now())); } catch (e) {}
  toast(`Exporterade ${plural(list.length)}${nw ? ` och ${nw} önskningar (flik 2)` : ""}`);
}

// ---------- Önskelista ----------
function sameAuthor(a, b) {
  const x = normName(naturalName(a)), y = normName(naturalName(b));
  if (!x || !y) return false;
  if (x === y) return true;
  const xs = x.split(" "), ys = y.split(" ");
  if (xs[xs.length - 1] !== ys[ys.length - 1]) return false;
  // Samma efternamn och förnamn som stämmer: lika, en initial ("V. I. Lenin" = "Vladimir Lenin") eller bara en bokstav
  // olika ("Leo Tolstoj" = "Lev Tolstoj"). Inte bara samma initial: "Kerstin Ekman" är inte "Kajsa Ekis Ekman".
  const f = xs[0], g = ys[0];
  if (f === g) return true;
  if (f.length === 1 || g.length === 1) return f[0] === g[0];
  return f[0] === g[0] && nearlySame(f, g);
}
// Högst en bokstav skiljer (byte, tillägg eller borttagning).
function nearlySame(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, diff = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++diff > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return diff + (a.length - i) + (b.length - j) <= 1;
}
// Böcker med "Antologi" (eller liknande) som författare räknas inte som att man
// "har" en viss författare – deras bidragsgivare ska fortfarande kunna föreslås.
const ANTHOLOGY = ["antologi", "antologier", "anthology", "diverse", "diverse forfattare", "olika forfattare", "various", "various authors",
  "okand", "okand forfattare", "anonym", "anonymous", "unknown"];
const isAnthology = (b) => ANTHOLOGY.includes(normName(b.author)) || b.tags.some((t) => ["antologi", "anthology"].includes(normName(t)));
// "Charlotte, Emily & Anne Brontë" → ["Charlotte Brontë", "Emily Brontë", "Anne Brontë"]
function authorNames(a) {
  const n = naturalName(a);
  if (!isNameList(n)) return [n];
  const parts = n.split(/\s*(?:,|&|\soch\s|\sand\s)\s*/i).filter(Boolean);
  const last = parts[parts.length - 1].split(" ");
  const surname = last.length > 1 ? last[last.length - 1] : "";
  return parts.map((p) => (p.includes(" ") || !surname ? p : `${p} ${surname}`)).concat([n]);
}
const anyAuthor = (a, names) => authorNames(a).some((x) => names.some((y) => sameAuthor(x, y)));
const ownsTitle = (author, title) => ownsWork(author, [title]);
// Ett verk räknas som ägt om någon av dess titelformer (inkl. översättningar) finns hos samma författare.
const ownsWork = (author, titles) => books.some((b) => titles.some((t) => sameTitle(b.title, t)) &&
  (!author || !b.author || anyAuthor(b.author, [author])));
const ownsAuthor = (author, names = []) => books.some((b) => !isAnthology(b) && anyAuthor(b.author, [author, ...names]));
const wishFor = (author, title) => wishes.find((w) => w.title && sameTitle(w.title, title) && (!author || sameAuthor(w.author, author)));
const authorWish = (author) => wishes.find((w) => !w.title && sameAuthor(w.author, author));

function addWish({ author, title = "", note = "", kind = newWishKind(), isbn = "", gift = false }) {
  if (title ? wishFor(author, title) : authorWish(author)) { toast("Finns redan på önskelistan"); return false; }
  expandedWish.add(groupKey({ author })); // visa den nya önskningen direkt
  addWishDoc({ author, title, note, kind, isbn, gift, added: Date.now() });
  return true;
}
function deleteWish(id) { const w = wishById(id); if (!w) return; commit([{ c: "wishlist", id, b: wishData(w), a: null }], `Önskelista: tog bort ${wishLabel(w)}`); }
// Ta bort med Ångra: posterna återskapas med samma id.
function deleteWishes(list, text) {
  if (!list.length) return;
  const saved = list.map((w) => ({ id: w.id, data: wishData(w) }));
  commit(list.map((w) => ({ c: "wishlist", id: w.id, b: wishData(w), a: null })), "Önskelista: " + text);
  snackbar(text, "Ångra", () => commit(saved.map((x) => ({ c: "wishlist", id: x.id, b: null, a: x.data })), "Önskelista: ångrade borttagning"), 6000);
}

$("backBtn").onclick = () => setMode("library");
document.querySelectorAll("#bottomNav button").forEach((b) => { b.onclick = () => { if (mode !== b.dataset.mode) setMode(b.dataset.mode); else $("list").scrollTop = 0; }; });
// Bakåtknappen (Android): stänger först det som är öppet (ruta, skanner, meny, Markera flera) i stället för att byta vy
// eller lämna appen. Varje öppen nivå har ett eget steg i webbläsarens historik (state.depth = antal nivåer).
// Stegen läggs ALLTID till i samma tryck som öppnar nivån och aldrig i efterhand: Chrome på Android hoppar över
// historiksteg som en sida lagt till utan att användaren rört skärmen, och då stänger bakåtknappen hela appen.
// Bakåt tar bort ett steg och stänger en nivå; stängs något med Stäng/Avbryt/Spara går appen själv bakåt i historiken.
const overlayLevels = () => document.querySelectorAll("#phone > .scrim").length + (!$("scanner").hidden ? 1 : 0) +
  ($("menu").classList.contains("open") ? 1 : 0) + (selectMode ? 1 : 0);
const overlayOpen = () => overlayLevels() > 0;
const histDepth = () => (history.state && history.state.depth) || 0;
let guardWaits = 0;
// Chrome (även på Android) har CloseWatcher: bakåtknappen stänger då en nivå i taget utan att röra historiken, och
// historiken används bara för vybyten. Varje nivå får en egen CloseWatcher, skapad i trycket som öppnar nivån
// (CloseWatchers som skapas utan tryck slås ihop med nivån under). Saknas CloseWatcher används historiken (nedan).
const useCloseWatcher = typeof CloseWatcher === "function";
const watchers = [];
function syncWatchers() {
  const lv = overlayLevels();
  while (watchers.length > lv) { const w = watchers.pop(); w.dead = true; try { w.destroy(); } catch (e) {} }
  while (watchers.length < lv) {
    let w;
    try { w = new CloseWatcher(); } catch (e) { break; }
    w.onclose = () => {
      if (w.dead) return;
      w.dead = true;
      const i = watchers.indexOf(w); if (i >= 0) watchers.splice(i, 1);
      const before = overlayLevels();
      closeTopOverlay();
      if (overlayLevels() === before) syncWatchers(); // kunde inte stängas (t.ex. "Söker …"): ny vakt
    };
    watchers.push(w);
  }
}
function syncGuard() {
  if (useCloseWatcher) { syncWatchers(); return; }
  // Fler nivåer än steg: lägg till steg direkt (vi är i trycket som öppnade nivån).
  if (!ignorePop) {
    const lv = overlayLevels();
    for (let d = histDepth(); d < lv; d++) {
      try { history.pushState({ ...(history.state || {}), guard: true, depth: d + 1 }, ""); } catch (e) { break; }
    }
  }
  // Färre nivåer än steg: gå tillbaka i historiken – efter ett ögonblick, så att en ruta som stängs och genast
  // ersätts av en ny (omritning) inte ger något steg alls.
  clearTimeout(guardTimer);
  guardTimer = setTimeout(() => {
    if (ignorePop && guardWaits++ < 40) { guardTimer = setTimeout(syncGuard, 50); return; } // pågående bakåtnavigering
    ignorePop = 0; guardWaits = 0;
    const diff = histDepth() - overlayLevels();
    if (diff > 0) { ignorePop++; history.go(-diff); }
  }, 0);
}
new MutationObserver(syncGuard).observe($("phone"), { childList: true });
new MutationObserver(syncGuard).observe($("scanner"), { attributes: true, attributeFilter: ["hidden"] });
new MutationObserver(syncGuard).observe($("menu"), { attributes: true, attributeFilter: ["class"] });
new MutationObserver(syncGuard).observe($("selBar"), { attributes: true, attributeFilter: ["hidden"] });
// Laddas appen om med steg för rutor överst i historiken finns inga rutor längre: ta bort markeringen.
if (history.state && history.state.guard) { const { guard, depth, ...rest } = history.state; history.replaceState(rest, ""); }
function closeTopOverlay() {
  const scrims = document.querySelectorAll("#phone > .scrim");
  const top = scrims[scrims.length - 1];
  if (top) { if (top.dataset.cancelable !== "0") top.remove(); return false; } // t.ex. "Söker …" kan inte avbrytas
  if (!$("scanner").hidden) { stopScan(); return true; }
  if ($("menu").classList.contains("open")) { $("menu").classList.remove("open"); return true; }
  if (selectMode) { exitSelect(); return true; } // Markera flera: bakåt lämnar markeringsläget
  return false;
}
window.addEventListener("popstate", () => {
  if (ignorePop) { ignorePop--; syncGuard(); return; }
  // Bakåt: stäng nivåer tills de stämmer med historiken (normalt en). Inget nytt steg läggs till här.
  // (Med CloseWatcher har nivåerna inga steg i historiken; då gäller bara vybytet nedan.)
  const target = histDepth();
  if (!useCloseWatcher && overlayLevels() > target) {
    for (let i = 0; i < 10 && overlayLevels() > target; i++) {
      const before = overlayLevels();
      closeTopOverlay();
      if (overlayLevels() === before) break; // kan inte stängas (t.ex. "Söker …")
    }
    return;
  }
  const m = (history.state && history.state.bibMode) || "library";
  if (m !== mode) setMode(m, true);
});
$("wishBtn").onclick = () => setMode(mode === "wish" ? "library" : "wish");

function addTipsButton(header, author) {
  if (!author || ANTHOLOGY.includes(normName(author))) return;
  const b = document.createElement("button");
  b.className = "icon-btn tips-btn";
  b.setAttribute("aria-label", `Tips om ${author}`);
  b.title = "Tips: centrala verk och liknande författare";
  b.innerHTML = ICON_TIPS;
  b.onclick = (e) => { e.stopPropagation(); showTips(author); };
  header.appendChild(b);
}

// Välj del av önskelistan: Alla (förvald), Skönlitteratur eller Sakprosa.
// Visas i stället för Alla/Olästa/Lästa när önskelistan är öppen, så att den inte tar en egen rad.
function renderWishChips() {
  const el = $("wishKindGroup");
  el.innerHTML = "";
  for (const k of ["Alla", ...WISH_KINDS]) {
    const c = document.createElement("button");
    if (wishKind === k) c.className = "on";
    c.innerHTML = `${esc(k)} <small>${k === "Alla" ? wishes.length : wishes.filter((w) => w.kind === k).length}</small>`;
    c.onclick = () => { wishKind = k; $("list").scrollTop = 0; renderWishChips(); renderList(); };
    el.appendChild(c);
  }
  // Presenttips: visa bara de markerade (i aktuell del).
  const ch = $("chips");
  const n = wishes.filter((w) => w.gift && inWishKind(w)).length;
  ch.classList.remove("labeled");
  ch.style.display = wishes.some((w) => w.gift) || giftOnly ? "flex" : "none";
  ch.innerHTML = "";
  const g = document.createElement("button");
  g.className = "chip" + (giftOnly ? " on" : "");
  g.innerHTML = `Bara presenttips <small>${n}</small>`;
  g.onclick = () => { giftOnly = !giftOnly; renderWishChips(); renderList(); };
  ch.appendChild(g);
}
// Önskelistans författare är stängda från början; "Fäll ut alla" i menyn öppnar dem.
const expandedWish = new Set();
const wishMatches = (w, q) => (!giftOnly || w.gift) && queryMatch(q, (t) => [w.author, displayAuthor(w.author), w.title, w.note].some((x) => fold(x).includes(fold(t))));
const wishSort = (a, b) => collator.compare(authorSortKey(a), authorSortKey(b)) || (a.title ? 1 : 0) - (b.title ? 1 : 0) || collator.compare(a.title, b.title);
function renderWishList() {
  const q = query.toLowerCase();
  const inKind = wishes.filter(inWishKind);
  const filtered = inKind.filter((w) => wishMatches(w, q));
  const list = $("list");
  const scroll = list.scrollTop;
  list.innerHTML = "";
  const sorted = filtered.slice().sort(wishSort);
  const groups = new Map();
  for (const w of sorted) { const k = groupKey(w); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(w); }
  for (const [k, gw] of groups) {
    const open = q !== "" || giftOnly || expandedWish.has(k);
    const titles = gw.filter((w) => w.title).length;
    const whole = gw.some((w) => !w.title);
    const author = gw[0].author.trim();
    const h = document.createElement("div");
    h.className = "header" + (open ? " open" : "");
    // "författarskapet" visas alltid: tydligt med grön bock om man vill läsa hela författarskapet, annars nedtonat.
    const tt = titles ? (titles === 1 ? "1 titel" : titles + " titlar") + " · " : "";
    h.innerHTML = `${ICON_CHEV}<div class="n">${esc(displayAuthor(gw[0].author) || "Okänd författare")}</div>` +
      `<div class="c">${tt}<span class="whole${whole ? " on" : ""}">författarskapet</span></div>` +
      `<button class="icon-btn whole-btn${whole ? " on" : ""}" aria-label="${whole ? "Ta bort intresse för hela författarskapet" : "Intresserad av hela författarskapet"}" title="${whole ? "Ta bort intresse för hela författarskapet" : "Intresserad av hela författarskapet"}">${whole ? ICON_READ : ICON_UNREAD}</button>` +
      `<button class="icon-btn add-title" aria-label="Lägg till en titel av ${esc(author)}" title="Lägg till en titel av författaren">${ICON_PLUS}</button>`;
    h.querySelector(".whole-btn").onclick = (e) => { e.stopPropagation(); toggleWholeAuthor(author); };
    h.querySelector(".add-title").onclick = (e) => { e.stopPropagation(); editWish(null, { author, kind: newWishKind() }); };
    addTipsButton(h, author);
    h.onclick = () => { if (query || giftOnly) return; expandedWish.has(k) ? expandedWish.delete(k) : expandedWish.add(k); renderList(); };
    list.appendChild(h);
    if (!open) continue;
    for (const w of gw) list.appendChild(wishRow(w));
    // Ta bort hela författaren (alla titlar i den här delen av listan).
    const all = inKind.filter((w) => groupKey(w) === k);
    if (all.length < 2) continue; // en enda önskning tas bort med papperskorgen på raden
    const del = document.createElement("div");
    del.className = "row grouped del-author";
    del.innerHTML = `<button class="btn-text small">${ICON_DELETE}Ta bort ${esc(displayAuthor(author) || "författaren")} från önskelistan (${all.length})</button>`;
    del.querySelector("button").onclick = (e) => {
      e.stopPropagation();
      const go = () => deleteWishes(all, `${displayAuthor(author)} borttagen från önskelistan (${all.length})`);
      dialog({ body: `Ta bort ${displayAuthor(author)} och alla ${all.length} önskningar ${wishKind === "Alla" ? "(både skönlitteratur och sakprosa)" : "under " + wishKind.toLowerCase()}?`, buttons: [{ label: "Avbryt" }, { label: "Ta bort", action: go }] });
    };
    list.appendChild(del);
  }
  if (!filtered.length) {
    const e = document.createElement("div");
    e.className = "empty";
    const where = wishKind === "Alla" ? "" : ` under ${wishKind.toLowerCase()}`;
    e.textContent = giftOnly ? `Inga presenttips${where}.\n\nMarkera en önskning som presenttips genom att trycka på den.` :
      (wishes.length ? (q ? "Inga träffar." : `Inget${where} ännu.`) : "Önskelistan är tom.") + (q ? "" : "\n\nLägg till en titel eller en författare du är nyfiken på med Lägg till, importera en Excelfil via menyn (⋮), eller tryck på glödlampan vid en författare för att få tips.");
    list.appendChild(e);
  }
  list.scrollTop = scroll;
  $("count").innerHTML = `${filtered.length} på önskelistan${wishKind === "Alla" ? (giftOnly ? " (presenttips)" : "") : ` (${wishKind.toLowerCase()}${giftOnly ? ", presenttips" : ""})`}` + (syncState ? ` <span class="sync">· ${esc(syncState)}</span>` : "");
}

// Bocken vid "författarskapet": lägg till eller ta bort en önskning om hela författarskapet (i aktuell del).
function toggleWholeAuthor(author) {
  const ex = wishes.find((w) => !w.title && inWishKind(w) && sameAuthor(w.author, author));
  if (ex) {
    deleteWishes([ex], `Hela författarskapet borttaget för ${displayAuthor(author)}`);
  } else {
    addWishDoc({ author, title: "", kind: newWishKind(), added: Date.now() });
  }
}
function wishRow(w) {
  const row = document.createElement("div");
  row.className = "row grouped";
  const title = w.title ? esc(w.title) : `<i>Intresserad av författarskapet</i>`;
  row.innerHTML = `<div class="txt"><div class="t">${title}${w.gift ? ` <span class="gift" title="Presenttips">🎁</span>` : ""}</div>` +
    (w.note ? `<div class="a">${esc(w.note)}</div>` : "") + `</div>` +
    (w.title ? `<button class="icon-btn bought-btn" aria-label="Jag har den – flytta till biblioteket" title="Jag har den – flytta till biblioteket">${ICON_BOUGHT}</button>` : "") +
    `<button class="icon-btn del-btn" aria-label="Ta bort från önskelistan" title="Ta bort från önskelistan">${ICON_DELETE}</button>` +
    `<a class="icon-btn" href="${esc(goodreadsUrl({ title: w.title, author: w.author, isbn: "" }))}" target="_blank" rel="noopener" aria-label="Öppna på Goodreads">${ICON_OPEN}</a>`;
  row.onclick = () => editWish(w);
  const bought = row.querySelector(".bought-btn");
  if (bought) bought.onclick = (e) => { e.stopPropagation(); moveToLibrary(w); };
  row.querySelector(".del-btn").onclick = (e) => { e.stopPropagation(); deleteWishes([w], `${w.title ? "”" + short(w.title) + "”" : "Författarskapet"} borttaget från önskelistan`); };
  row.querySelector("a").onclick = (e) => e.stopPropagation();
  return row;
}

function moveToLibrary(w) {
  editBook(null, { author: w.author, title: w.title, tags: [w.kind] }, w.isbn || "", false, w.id);
}

function editWish(w, prefill = null) {
  const body = document.createElement("div");
  const fA = field("Författare", w ? w.author : (prefill?.author || ""));
  const fT = field("Titel (tom = hela författarskapet)", w ? w.title : (prefill?.title || ""));
  const fN = field("Anteckning (valfritt)", w ? w.note : (prefill?.note || ""), 'maxlength="1000"');
  let kind = w ? w.kind : (prefill?.kind || newWishKind());
  const kRow = document.createElement("div");
  kRow.className = "field origin-field";
  kRow.innerHTML = `<label>Del av önskelistan</label><div class="sugg"></div>`;
  const drawKind = () => {
    const g = kRow.querySelector(".sugg"); g.innerHTML = "";
    for (const k of WISH_KINDS) {
      const c = document.createElement("button");
      c.className = "chip" + (kind === k ? " on" : "");
      c.textContent = k;
      c.onclick = () => { kind = k; drawKind(); };
      g.appendChild(c);
    }
  };
  drawKind();
  let gift = w ? w.gift : !!prefill?.gift;
  const gRow = document.createElement("div");
  gRow.className = "switch-row";
  gRow.innerHTML = `<span>🎁 Presenttips</span><div class="switch${gift ? " on" : ""}" role="switch" aria-checked="${gift}"></div>`;
  gRow.onclick = () => { gift = !gift; gRow.lastChild.classList.toggle("on", gift); gRow.lastChild.setAttribute("aria-checked", gift); };
  body.append(fA, fT, fN, kRow, gRow);
  const inA = fA.querySelector("input"), inT = fT.querySelector("input"), inN = fN.querySelector("input");
  const isbn = w ? w.isbn : (prefill?.isbn || "");
  if (w && w.title) {
    const mv = document.createElement("button");
    mv.className = "btn-text";
    mv.style.marginTop = "8px";
    mv.innerHTML = ICON_BOUGHT + "Jag har den – flytta till biblioteket";
    body.appendChild(mv);
    mv.onclick = () => { d.close(); moveToLibrary(w); };
  }
  if (inA.value.trim()) {
    const tb = document.createElement("button");
    tb.className = "btn-text";
    tb.innerHTML = ICON_TIPS + "Tips om författaren";
    tb.onclick = () => showTips(inA.value.trim()); // önskningsrutan ligger kvar under
    body.appendChild(tb);
  }
  const d = dialog({
    title: w ? "Redigera önskning" : "Lägg till på önskelistan",
    body,
    neutral: w ? { label: "Ta bort", action: () => deleteWishes([w], `${w.title ? "”" + short(w.title) + "”" : "Författarskapet"} borttaget från önskelistan`) } : null,
    buttons: [
      { label: "Avbryt" },
      { label: "Spara", action: () => {
        const author = inA.value.trim(), title = inT.value.trim(), note = inN.value.trim();
        if (!author && !title) { toast("Fyll i författare eller titel"); return false; }
        if (w) {
          if (!wishById(w.id)) { toast("Önskningen har tagits bort på en annan enhet"); return; }
          updateWishDoc(w.id, { author, title, note, kind, gift });
          if (wishKind !== "Alla" && kind !== wishKind) toast(`Flyttad till ${kind}`);
          return;
        }
        if (title && ownsTitle(author, title)) {
          // Frågan läggs ovanpå: Avbryt går tillbaka till rutan, Lägg till ändå stänger båda.
          dialog({
            title: "Finns redan i biblioteket",
            body: `Du har redan ”${title}” i biblioteket. Vill du ändå lägga den på önskelistan, t.ex. för en annan utgåva?`,
            buttons: [{ label: "Avbryt" }, { label: "Lägg till ändå", action: () => { d.close(); if (addWish({ author, title, note, kind, isbn, gift })) toast(`Tillagd på önskelistan (${kind})`); } }]
          });
          return false;
        }
        if (addWish({ author, title, note, kind, isbn, gift })) toast(`Tillagd på önskelistan (${kind})`);
      } }
    ]
  });
  setTimeout(() => (inA.value ? inT : inA).focus(), 50);
}

// En bok har lagts till i biblioteket: fanns den på önskelistan?
function checkWishAfterAdd(author, title) {
  const w = wishFor(author, title);
  if (!w) return;
  dialog({
    title: "Finns på önskelistan",
    body: `”${w.title}” av ${w.author} står på önskelistan. Vill du ta bort den därifrån nu när du har den?`,
    buttons: [{ label: "Behåll" }, { label: "Ta bort från önskelistan", action: () => deleteWish(w.id) }]
  });
}
function checkWishesAfterImport(rows) {
  const found = new Map();
  for (const r of rows) { const w = r.title && wishFor(r.author, r.title); if (w) found.set(w.id, w); }
  if (!found.size) return;
  const list = [...found.values()];
  const names = list.slice(0, 8).map((w) => `• ${w.title} (${w.author})`).join("\n") + (list.length > 8 ? `\n… och ${list.length - 8} till` : "");
  dialog({
    title: "Finns på önskelistan",
    body: `${list.length === 1 ? "En av böckerna" : list.length + " av böckerna"} du importerade står på önskelistan:\n\n${names}\n\nVill du ta bort ${list.length === 1 ? "den" : "dem"} från önskelistan?`,
    buttons: [{ label: "Behåll" }, { label: "Ta bort", action: () => commit(list.map((w) => ({ c: "wishlist", id: w.id, b: wishData(w), a: null })), `Önskelista: tog bort ${list.length} köpta`) }]
  });
}

function askImportWishes(rows) {
  let owned = 0, dup = 0;
  const seen = new Set(), add = [], fix = [];
  for (const r of rows) {
    const key = normName(r.author) + "|" + (r.title ? normName(r.title) : "");
    if (seen.has(key)) { dup++; continue; }
    seen.add(key);
    if (r.title && ownsTitle(r.author, r.title)) { owned++; continue; }
    const ex = r.title ? wishFor(r.author, r.title) : authorWish(r.author);
    if (ex) {
      dup++;
      // Befintlig önskning: rätta del (Skönlitteratur/Sakprosa) och fyll i ISBN från filen.
      const f = {};
      if (r.tags.length && kindFromTags(r.tags) !== ex.kind) f.kind = kindFromTags(r.tags);
      if (r.isbn && !ex.isbn) f.isbn = r.isbn;
      if (r.gift && !ex.gift) f.gift = true;
      if (Object.keys(f).length) fix.push([ex, f]);
      continue;
    }
    add.push(r);
  }
  const fk = { Skönlitteratur: 0, Sakprosa: 0 };
  add.forEach((r) => fk[kindFromTags(r.tags)]++);
  const msg = `Hittade ${rows.length} rader i filen.\n\n• ${add.length} läggs till på önskelistan (${fk.Skönlitteratur} skönlitteratur, ${fk.Sakprosa} sakprosa)` +
    (dup ? `\n• ${dup} finns redan på önskelistan` + (fix.length ? ` (${fix.length} av dem får del, ISBN eller presenttips från filen)` : "") : "") +
    (owned ? `\n• ${owned} har du redan i biblioteket och hoppas över` : "") +
    `\n\nRader med bara ett författarnamn blir ”intresserad av författarskapet”.`;
  dialog({ title: "Importera önskelista", body: msg, buttons: [
    { label: "Avbryt" },
    { label: "Importera", action: () => {
      if (!add.length && !fix.length) return;
      const now = Date.now();
      commit([
        ...add.map((r, i) => ({ c: "wishlist", id: doc(wishCol).id, b: null, a: wishData({ author: r.author, title: r.title, note: r.note || "", kind: kindFromTags(r.tags), isbn: r.isbn || "", gift: !!r.gift, added: now + i }) })),
        ...fix.map(([ex, f]) => wishChange(ex.id, f))
      ], `Önskelista: import (${add.length} nya, ${fix.length} uppdaterade)`);
      toast(`${add.length} tillagda på önskelistan` + (fix.length ? `, ${fix.length} uppdaterade` : ""));
    } }
  ] });
}

function exportWishes() {
  if (!wishes.length) { toast("Önskelistan är tom"); return; }
  if (typeof XLSX === "undefined") { needXlsx().then(exportWishes).catch(() => toast("Exporten misslyckades")); return; }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wishSheet(), "Önskelista");
  downloadXlsx(wb, "Onskelista.xlsx");
  toast(`Exporterade ${wishes.length} önskningar`);
}
function wishSheet() {
  const list = wishes.slice().sort((a, b) => collator.compare(authorSortKey(a), authorSortKey(b)) || collator.compare(a.title, b.title));
  const ws = XLSX.utils.aoa_to_sheet([["Författare", "Titel", "Anteckning", "ISBN", "Taggar", "Presenttips"]].concat(
    list.map((w) => [w.author, w.title, w.note, w.isbn || "", w.kind, w.gift ? "Ja" : ""])));
  ws["!cols"] = [{ wch: 32 }, { wch: 50 }, { wch: 40 }, { wch: 16 }, { wch: 16 }, { wch: 11 }];
  return ws;
}
function downloadXlsx(wb, filename) {
  const data = XLSX.write(wb, { type: "array", bookType: "xlsx" });
  const url = URL.createObjectURL(new Blob([data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// ---------- Tips om en författare ----------
function showTips(author, refresh = false) {
  author = authorNames(naturalName(author))[0];
  // Typ av författare enligt dina egna taggar på hens böcker: skönlitteratur, sakprosa eller blandat.
  // Saknas hen i biblioteket används önskelistans del (om hen finns där).
  const mine = books.filter((b) => !isAnthology(b) && anyAuthor(b.author, [author]));
  let fic = mine.filter((b) => b.tags.some((t) => ["Skönlitteratur", "Fiktion", "Poesi", "Serier"].includes(t))).length;
  let non = mine.filter((b) => b.tags.includes("Sakprosa")).length;
  if (!mine.length) { const ws = wishes.filter((w) => sameAuthor(w.author, author)); fic = ws.filter((w) => w.kind === "Skönlitteratur").length; non = ws.length - fic; }
  const kind = fic && !non ? "fiction" : non && !fic ? "nonfiction" : fic > 2 * non ? "fiction" : non > 2 * fic ? "nonfiction" : "any";
  const tipKind = () => kind === "nonfiction" ? "Sakprosa" : kind === "fiction" ? "Skönlitteratur" : (mode === "wish" ? newWishKind() : "Skönlitteratur");
  const body = document.createElement("div");
  body.className = "tips";
  // Överst: porträtt, levnadsår och några meningar från Wikipedia, sedan kön och priser (för författare i biblioteket).
  const bio = document.createElement("div");
  bio.className = "author-bio";
  bio.innerHTML = `<div class="ab-text"><div class="ab-years muted small">Hämtar från Wikipedia …</div></div>`;
  body.appendChild(bio);
  getAuthorBio(author, { refresh }).then((x) => {
    if (!bio.isConnected) return;
    if (!x || (!x.extract && !x.born)) { bio.innerHTML = ""; bio.style.display = "none"; return; }
    const yrs = (y) => (y < 0 ? -y + " f.Kr." : String(y));
    const life = x.born ? `${yrs(x.born)}–${x.died ? yrs(x.died) : ""}` : "";
    bio.innerHTML = (x.img ? `<img class="ab-img" src="${esc(x.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : "") +
      `<div class="ab-text">${life ? `<div class="ab-years">${esc(life)}</div>` : ""}${x.extract ? `<p>${esc(x.extract)}</p>` : ""}` +
      (x.url ? `<a class="ab-link" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(srcLabel(x))}</a>` : "") + `</div>`;
    const img = bio.querySelector(".ab-img");
    if (img) img.onerror = () => img.remove();
  }).catch(() => { if (bio.isConnected) { bio.innerHTML = ""; bio.style.display = "none"; } });
  let authorMeta = null; // kön och priser, läggs efter "I biblioteket" (inte det viktigaste i vyn)
  if (mine.length) {
    const meta = document.createElement("div");
    meta.className = "author-meta";
    const genderOfAuthor = () => { for (const m of mine) { const b = bookById(m.id); if (!b) continue; const i = personNames(b).findIndex((n) => sameAuthor(n, author)); const g = i >= 0 ? genderAt(b, i) : ""; if (g) return g; } return ""; };
    const drawMeta = () => {
      const cur = genderOfAuthor();
      const aw = mine.map((b) => bookById(b.id) || b).reduce((m, b) => (b.awards.length > m.length ? b.awards : m), []);
      meta.innerHTML = `<div class="am-row"><span class="muted small">Kön</span><span class="sugg"></span></div>` +
        (aw.length ? `<div class="am-row am-aw">${ICON_AWARD}<span>${esc(aw.map(awardText).join(" · "))}</span></div>` : "");
      const g = meta.querySelector(".sugg");
      const curG = cur || (isOrg(author) ? "X" : "");
      for (const [v, label] of [["K", "Kvinna"], ["M", "Man"], ["Ö", "Övrigt"], ["U", "Okänd"], ["X", "Organisation"]]) {
        const on = curG === v || (v === "U" && !curG);
        const c = document.createElement("button");
        c.className = "chip small" + (on ? " on" : "");
        c.textContent = label;
        c.onclick = () => {
          if (on) return;
          const chs = personGenderChanges(author, v);
          if (chs.length) commitWithUndo(chs, `Kön för ${displayAuthor(author)}: ${label}`);
          for (const ch of chs) { const x = bookById(ch.id); if (x && ch.a) { if (ch.a.gender !== undefined) x.gender = ch.a.gender || ""; if (ch.a.genders) x.genders = ch.a.genders; } }
          drawMeta();
        };
        g.appendChild(c);
      }
    };
    drawMeta();
    authorMeta = meta;
  }
  // Författarvy: det du har och det som står på önskelistan, sedan tips.
  const own = document.createElement("div");
  own.className = "author-own";
  const mineSorted = sortByAuthor(mine);
  const myWishes = wishes.filter((w) => sameAuthor(w.author, author)).sort(wishSort);
  if (mineSorted.length) {
    own.insertAdjacentHTML("beforeend", `<h3>I biblioteket (${mineSorted.length})</h3>`);
    for (const b of mineSorted) {
      const r = document.createElement("button");
      r.className = "own-row";
      const st = readState(b);
      r.innerHTML = `<span class="dot ${st === "me" ? "on" : st === "other" ? "other" : ""}">${st === "none" ? ICON_UNREAD : ICON_READ}</span><span class="own-t">${esc(b.title || "Utan titel")}<small>${esc([seriesText(b), b.year ? String(b.year) : "", b.loanTo ? "utlånad till " + b.loanTo : ""].filter(Boolean).join(" · "))}</small></span>`;
      r.onclick = () => editBook(b);
      own.appendChild(r);
    }
    // Luckor i bokserier: visas som förslag med knapp till önskelistan. Titlarna hämtas från Wikidata när serien finns där,
    // och då syns även delar efter den sista man har (t.ex. Platon del 4–6).
    const ser = new Map();
    for (const b of mineSorted) if (b.series && b.seriesNo >= 0) { const k = b.series.trim(); if (!ser.has(k)) ser.set(k, []); ser.get(k).push(b); }
    if (ser.size) {
      const box = document.createElement("div");
      box.className = "series-gaps";
      own.appendChild(box);
      const draw = (name, owned, parts) => {
        const nos = new Set(owned.map((b) => Math.floor(b.seriesNo)));
        const max = Math.max(...nos);
        let miss = parts.length
          ? parts.filter((p) => Number.isInteger(p.no) && p.no >= 1 && !nos.has(p.no) && !owned.some((b) => sameTitle(b.title, p.title)))
          : [];
        if (!parts.length) for (let i = 1; i < max; i++) if (!nos.has(i)) miss.push({ no: i, title: "" });
        let el = box.querySelector(`[data-series="${CSS.escape(name)}"]`);
        if (!el) { el = document.createElement("div"); el.dataset.series = name; box.appendChild(el); }
        if (!miss.length) { el.innerHTML = ""; return; }
        const kind = owned[0].tags.includes("Sakprosa") ? "Sakprosa" : "Skönlitteratur";
        el.innerHTML = `<h3>Saknas i ${esc(name)} (${miss.length})</h3>`;
        for (const m of miss) {
          const t = m.title || `${name}, del ${m.no}`;
          const onWish = wishes.some((w) => sameAuthor(w.author, author) && w.title && (sameTitle(w.title, t) || (m.title && sameTitle(w.title, m.title))));
          const r = document.createElement("div");
          r.className = "own-row gap-row";
          r.innerHTML = `<span class="dot">${m.no}</span><span class="own-t">${esc(t)}<small>del ${m.no}${m.title ? "" : " – titel okänd"}</small></span>` +
            (onWish ? `<span class="gap-on">♥ På önskelistan</span>` : `<button class="btn-text small">+ Önskelista</button>`);
          const btn = r.querySelector("button");
          if (btn) btn.onclick = () => { if (addWish({ author, title: t, kind })) { toast(`”${short(t)}” tillagd på önskelistan`); btn.outerHTML = `<span class="gap-on">♥ På önskelistan</span>`; } };
          el.appendChild(r);
        }
      };
      for (const [name, owned] of ser) {
        draw(name, owned, []);
        getSeriesParts(name).then((parts) => { if (parts.length && box.isConnected) draw(name, owned, parts); }).catch(() => {});
      }
    }
  }
  if (myWishes.length) {
    own.insertAdjacentHTML("beforeend", `<h3>På önskelistan (${myWishes.length})</h3>`);
    for (const w of myWishes) {
      const r = document.createElement("button");
      r.className = "own-row";
      r.innerHTML = `<span class="dot wish">♥</span><span class="own-t">${w.title ? esc(w.title) : "<i>hela författarskapet</i>"}${w.gift ? " 🎁" : ""}<small>${esc(w.kind)}</small></span>`;
      r.onclick = () => editWish(w);
      own.appendChild(r);
    }
  }
  body.appendChild(own);
  if (authorMeta) body.appendChild(authorMeta);
  body.insertAdjacentHTML("beforeend", `<h3>Centrala verk du inte har</h3><div class="tips-works"><div class="progress small"><div class="spinner"></div><div>Hämtar verk …</div></div></div>` +
    `<h3>Liknande och kompletterande författare</h3><div class="tips-similar"><div class="progress small"><div class="spinner"></div><div>Letar efter liknande författare … (kan ta upp till en halv minut första gången)</div></div></div>` +
    `<p class="tips-source">Källor: Wikidata och Open Library (öppna databaser). Sparas i 30 dagar på enheten.</p>`);
  const d = dialog({
    title: displayAuthor(author),
    body,
    neutral: { label: "Uppdatera", action: () => { setTimeout(() => showTips(author, true), 50); } },
    buttons: [{ label: "Stäng" }],
    // Ligger kvar under en bok/önskning som öppnats härifrån; ritas om om något ändrats.
    onReveal: () => reopenDialog(d, () => showTips(author))
  });
  const worksBox = body.querySelector(".tips-works"), simBox = body.querySelector(".tips-similar");

  getWorks(author, { refresh }).then((data) => {
    const fresh = [], owned = [];
    for (const w of data.works) (ownsWork(author, w.titles && w.titles.length ? w.titles : [w.title]) ? owned : fresh).push(w);
    worksBox.innerHTML = "";
    if (!data.works.length) { worksBox.innerHTML = `<p class="muted">Hittade inga verk för ${esc(author)} i de öppna databaserna.</p>`; return; }
    if (!fresh.length) worksBox.innerHTML = `<p class="muted">Du har redan alla de mest kända verken.</p>`;
    const show = (items) => items.forEach((w) => worksBox.appendChild(tipItem({
      title: w.title + (w.year ? ` (${w.year})` : ""),
      sub: w.notable ? "Räknas som ett av författarens viktigaste verk" : "",
      onWish: wishFor(author, w.title) ? null : () => addWish({ author, title: w.title, note: "Tips: centralt verk", kind: tipKind() }),
      wished: !!wishFor(author, w.title),
      link: goodreadsUrl({ title: w.title, author, isbn: "" })
    })));
    show(fresh.slice(0, 6));
    if (fresh.length > 6) {
      const more = document.createElement("button");
      more.className = "btn-text";
      more.textContent = `Visa ${fresh.length - 6} till`;
      more.onclick = () => { more.remove(); show(fresh.slice(6)); };
      worksBox.appendChild(more);
    }
    if (owned.length) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = `${owned.length} av verken har du redan och visas inte.`;
      worksBox.appendChild(p);
    }
  }).catch(() => { worksBox.innerHTML = `<p class="muted">Kunde inte hämta verk just nu. Försök igen senare.</p>`; });

  getSimilar(author, { refresh, kind }).then((data) => {
    simBox.innerHTML = "";
    if (!data.similar.length) {
      simBox.innerHTML = data.found
        ? `<p class="muted">Hittade inga liknande författare i de öppna databaserna.</p>`
        : `<p class="muted">Hittade inte författaren i Wikidata – den kan saknas där, eller så svarar Wikidata inte just nu. Försök igen senare.</p>`;
      return;
    }
    const fresh = data.similar.filter((s) => !ownsAuthor(s.name, s.names || []) && !sameAuthor(s.name, author));
    const ownedCount = data.similar.length - fresh.length;
    if (!fresh.length) simBox.innerHTML = `<p class="muted">Alla föreslagna författare finns redan i ditt bibliotek.</p>`;
    if (ownedCount) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = `${ownedCount} författare som du redan har visas inte.`;
      setTimeout(() => simBox.appendChild(p), 0);
    }
    fresh.slice(0, 5).forEach((s) => {
      const own = false;
      simBox.appendChild(tipItem({
        title: displayAuthor(s.name),
        sub: s.reasons.join(" · "),
        badge: own ? "Finns i ditt bibliotek" : "",
        onWish: own || authorWish(s.name) ? null : () => addWish({ author: s.name, note: `Tips via ${author}`, kind: tipKind() }),
        wished: !!authorWish(s.name),
        onTips: () => showTips(s.name),
        link: "https://www.goodreads.com/search?q=" + encodeURIComponent(s.name).replace(/%20/g, "+")
      }));
    });
  }).catch(() => { simBox.innerHTML = `<p class="muted">Kunde inte hämta liknande författare just nu. Försök igen senare.</p>`; });
  return d;
}

function tipItem({ title, sub, badge, onWish, wished, onTips, link }) {
  const el = document.createElement("div");
  el.className = "tip";
  el.innerHTML = `<div class="tip-txt"><div class="tip-t">${esc(title)}</div>` +
    (sub ? `<div class="tip-s">${esc(sub)}</div>` : "") +
    (badge ? `<div class="tip-b">${esc(badge)}</div>` : "") + `</div><div class="tip-actions"></div>`;
  const act = el.querySelector(".tip-actions");
  if (wished) {
    act.insertAdjacentHTML("beforeend", `<span class="tip-done">På önskelistan ✓</span>`);
  } else if (onWish) {
    const b = document.createElement("button");
    b.className = "btn-text small";
    b.textContent = "+ Önskelista";
    b.onclick = () => { if (onWish() !== false) b.outerHTML = `<span class="tip-done">Tillagd ✓</span>`; };
    act.appendChild(b);
  }
  if (onTips) {
    const t = document.createElement("button");
    t.className = "icon-btn tips-btn";
    t.setAttribute("aria-label", "Tips om " + title);
    t.innerHTML = ICON_TIPS;
    t.onclick = onTips;
    act.appendChild(t);
  }
  act.insertAdjacentHTML("beforeend", `<a class="icon-btn" href="${esc(link)}" target="_blank" rel="noopener" aria-label="Öppna på Goodreads">${ICON_OPEN}</a>`);
  return el;
}

// ---------- Har vi den? ----------
async function checkIsbn(isbn) {
  let lib = books.find((b) => b.isbn === isbn), wish = wishes.find((w) => w.isbn === isbn), res = null;
  if (!lib || !wish) {
    const prog = progress(`Söker efter ISBN ${isbn} …`);
    res = await lookupBasic(isbn).catch(() => null);
    prog.close();
    if (res) {
      lib = lib || books.find((b) => sameTitle(b.title, res.title) && (!res.author || !b.author || anyAuthor(b.author, [res.author])));
      wish = wish || wishFor(res.author, res.title) || null;
    }
  }
  const what = res ? `”${res.title}”${res.author ? " av " + res.author : ""}` : lib ? `”${lib.title}”` : wish ? `”${wish.title}”` : `ISBN ${isbn}`;
  const lines = [];
  if (lib) lines.push(`✓ Finns i biblioteket: ”${lib.title}”${lib.author ? " av " + displayAuthor(lib.author) : ""}` +
    ((lib.readBy || []).length ? ` (läst av ${lib.readBy.join(" och ")})` : "") + (lib.loanTo ? ` – utlånad till ${lib.loanTo}` : ""));
  if (wish) lines.push(`♥ Står på önskelistan (${wish.kind.toLowerCase()})${wish.gift ? " som presenttips" : ""}`);
  if (!lib && !wish) lines.push(`✗ Finns varken i biblioteket eller på önskelistan.\n\n${what}` + (res ? "" : "\n\nHittade ingen information om boken i de öppna databaserna."));
  const buttons = [];
  if (lib) buttons.push({ label: "Öppna boken", action: () => { editBook(lib); return false; } }); // svaret ligger kvar under boken
  else {
    if (!wish) buttons.push({ label: "Lägg på önskelistan", action: () => { setMode("wish"); editWish(null, { ...(res || {}), isbn }); } });
    buttons.push({ label: "Lägg till i biblioteket", action: () => { if (mode !== "library") setMode("library"); scanCheck = false; onBarcode(isbn); } });
  }
  buttons.push({ label: "Skanna nästa", action: () => startScan(true) }, { label: "Stäng" });
  dialog({ title: "Har vi den?", body: lines.join("\n\n"), buttons, stacked: true });
}

// ---------- Dela som text ----------
async function shareText(title, text) {
  if (navigator.share) {
    try { await navigator.share({ title, text }); return; }
    catch (e) { if (e && e.name === "AbortError") return; }
  }
  try { await navigator.clipboard.writeText(text); toast("Listan är kopierad – klistra in den där du vill"); return; } catch (e) {}
  const ta = document.createElement("textarea");
  ta.className = "share-text"; ta.readOnly = true; ta.value = text; ta.rows = 12;
  dialog({ title, body: ta, buttons: [{ label: "Stäng" }] });
  setTimeout(() => ta.select(), 50);
}
const bookLine = (b, withAuthor) => `• ${b.title || "Utan titel"}${withAuthor && b.author ? " – " + displayAuthor(b.author) : ""}${b.year ? ` (${b.year})` : ""}${seriesText(b) ? ` [${seriesText(b)}]` : ""}`;
function booksText(list) {
  if (sortMode !== "author") return list.map((b) => bookLine(b, true)).join("\n");
  const out = [];
  let last = null;
  for (const b of list) {
    const k = groupKey(b);
    if (k !== last) { out.push((out.length ? "\n" : "") + (displayAuthor(b.author) || "Okänd författare")); last = k; }
    out.push("  " + bookLine(b, false));
  }
  return out.join("\n");
}
function shareLibrary() {
  const list = currentSelection;
  if (!list.length) { toast("Inga böcker visas just nu"); return; }
  const head = list.length === books.length ? `Vårt bibliotek (${plural(list.length)})` : `Ur vårt bibliotek (${plural(list.length)})`;
  shareText(head, head + "\n\n" + booksText(list));
}
function shareWishes(giftsOnly = false) {
  const list = wishes.filter((w) => (giftsOnly ? w.gift : inWishKind(w) && wishMatches(w, query.toLowerCase()))).sort(wishSort);
  if (!list.length) { toast(giftsOnly ? "Inga önskningar är markerade som presenttips" : "Inget att dela"); return; }
  const head = giftsOnly ? "Presenttips – böcker jag gärna vill ha" : (wishKind === "Alla" ? "Önskelista" : `Önskelista – ${wishKind.toLowerCase()}`);
  const out = [];
  let last = null;
  for (const w of list) {
    const k = groupKey(w);
    if (k !== last) { out.push((out.length ? "\n" : "") + (displayAuthor(w.author) || "Okänd författare")); last = k; }
    out.push("  • " + (w.title || "något av författaren") + (w.isbn && giftsOnly ? ` (ISBN ${w.isbn})` : ""));
  }
  shareText(head, head + "\n\n" + out.join("\n"));
}

// ---------- Vad ska jag läsa? ----------
// Slumpar en oläst bok ur det som visas i Böcker och presenterar boken och författaren (samma källor som i bok- och författarrutan).
const PICK_LEN = [["all", "Alla", () => true], ["s", "Kort", (b) => b.pages > 0 && b.pages < 200], ["m", "Medel", (b) => b.pages >= 200 && b.pages <= 400], ["l", "Lång", (b) => b.pages > 400]];
let pickLen = "all";
function randomBook() {
  const me = currentReader();
  const queued = new Set(myList().queue.map((q) => q.id));
  const base = currentSelection.map((b) => bookById(b.id)).filter((b) => b && !(me ? (b.readBy || []).includes(me) : b.read) && !b.loanTo && !queued.has(b.id));
  if (!base.length) { toast(currentSelection.length ? "Inga olästa böcker kvar i det som visas i Böcker" : "Inga böcker visas just nu"); return; }
  const body = document.createElement("div");
  body.className = "pick-box";
  let last = null, turn = 0;
  const draw = () => {
    const pool = base.filter(PICK_LEN.find((x) => x[0] === pickLen)[2]);
    const pickable = pool.length > 1 ? pool.filter((b) => b !== last) : pool;
    const b = last = pickable[Math.floor(Math.random() * pickable.length)] || null, my = ++turn;
    body.innerHTML = `<div class="segmented pick-len">${PICK_LEN.map(([k, l]) => `<button data-k="${k}"${k === pickLen ? ' class="on"' : ""}>${l}</button>`).join("")}</div>` +
      (b ? `<div class="pick"><div class="pick-t">${esc(b.title || "Utan titel")}</div><div class="pick-a">${esc(displayAuthor(b.author))}</div>` +
        `<div class="pick-m">${esc([seriesText(b), b.year ? String(b.year) : "", b.pages ? b.pages + " sidor" : "", b.origin.join(", ")].filter(Boolean).join(" · "))}</div></div>` +
        `<div class="pick-q"></div><div class="about-book loading"><div class="ab-head">Om boken</div><p class="ab-text">Hämtar beskrivning …</p></div>` +
        `<div class="pick-au"><div class="ab-head">Om författaren</div><div class="author-bio"><div class="ab-text muted small">Hämtar …</div></div></div>` : `<p class="empty">Inga olästa böcker i den längden.</p>`) +
      `<p class="muted small">Slumpat bland ${plural(pool.length)} som ${me ? me + " inte har läst" : "är olästa"} i det som visas i Böcker. Utlånade böcker och böcker i läslistan räknas inte.${pickLen === "all" ? "" : " Kort är under 200 sidor, medel 200–400 och lång över 400."}</p>`;
    body.querySelectorAll(".pick-len button").forEach((x) => { x.onclick = () => { if (pickLen === x.dataset.k) return; pickLen = x.dataset.k; draw(); }; });
    if (body.parentElement) body.parentElement.scrollTop = 0;
    if (!b) return;
    if (!listsDenied) body.querySelector(".pick-q").appendChild(queueChips(b, false));
    const alive = () => my === turn && body.isConnected;
    const about = body.querySelector(".about-book"), au = body.querySelector(".pick-au"), author = authorNames(naturalName(b.author))[0];
    // Antologier och organisationer har ingen författare att presentera.
    if (!b.author || isAnthology(b)) about.remove();
    else getBookSummary(b.title.replace(PART_RE, "").replace(/,\s*del \d+.*$/i, "").trim(), author, { isbn: b.isbn || "" }).catch(() => null).then((x) => {
      if (!alive()) return;
      if (!x || !x.extract) { about.remove(); return; }
      about.classList.remove("loading");
      about.querySelector(".ab-text").textContent = x.extract;
      if (x.url) about.insertAdjacentHTML("beforeend", `<a class="ab-link" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(srcLabel(x))}</a>`);
    });
    if (!b.author || isAnthology(b) || isOrg(b.author) || b.gender === "X") au.remove();
    else getAuthorBio(personNames(b)[0] || author).catch(() => null).then((x) => {
      if (!alive()) return;
      if (!x || (!x.extract && !x.born)) { au.remove(); return; }
      const yrs = (y) => (y < 0 ? -y + " f.Kr." : String(y)), life = x.born ? `${yrs(x.born)}–${x.died ? yrs(x.died) : ""}` : "";
      const bio = au.querySelector(".author-bio");
      bio.innerHTML = (x.img ? `<img class="ab-img" src="${esc(x.img)}" alt="" referrerpolicy="no-referrer">` : "") +
        `<div class="ab-text">${life ? `<div class="ab-years">${esc(life)}</div>` : ""}${x.extract ? `<p>${esc(x.extract)}</p>` : ""}` +
        (x.url ? `<a class="ab-link" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(srcLabel(x))}</a>` : "") + `</div>`;
      const img = bio.querySelector(".ab-img"); if (img) img.onerror = () => img.remove();
    });
  };
  dialog({ title: "Vad ska jag läsa?", body, neutral: { label: "Slumpa igen", action: () => { draw(); return false; } },
    buttons: [{ label: "Stäng" }, { label: "Öppna", action: () => { const b = last && bookById(last.id); if (b) editBook(b); return false; } }] });
  draw();
}

// ---------- Läslista ----------
// Var och en har en egen kö (den andras går bara att titta på) och kan tipsa den andra om böcker i biblioteket.
let queueOther = false;   // visar den andras lista
let queueDrag = false;    // en bok dras just nu: rita inte om listan
const ICON_CLOSE = '<svg viewBox="0 0 24 24"><path d="M19,6.41L17.59,5 12,10.59 6.41,5 5,6.41 10.59,12 5,17.59 6.41,19 12,13.41 17.59,19 19,17.59 13.41,12z"/></svg>';
const ICON_GRIP = '<svg viewBox="0 0 24 24"><path d="M4,8h16v2H4zM4,14h16v2H4z"/></svg>';
const myList = () => (user && lists.find((l) => l.id === user.uid)) || { id: "", reader: "", queue: [] };
const otherReader = (me = currentReader()) => READERS.find((r) => r !== me) || "";
const otherList = () => { const o = otherReader(); return lists.find((l) => l.reader === o && (!user || l.id !== user.uid)) || null; };
// Böckerna i en kö, i ordning. Lästa och borttagna böcker visas inte (och försvinner ur kön nästa gång den sparas).
const queueBooks = (l, r) => (l ? l.queue : []).map((q) => ({ q, b: bookById(q.id) })).filter((x) => x.b && !x.b.returned && !(r && readFor(x.b, r) === "all"));
const tipsFor = (r) => (r ? bookTips.filter((t) => t.to === r && bookById(t.book) && !bookById(t.book).returned).sort((a, b) => b.at - a.at) : []);
function listFailed(err) {
  if (err && err.code === "permission-denied") toast("Kunde inte spara läslistan: databasreglerna behöver uppdateras");
  else writeFailed(err);
}
// Sparar i det egna dokumentet; vyn uppdateras direkt.
function saveList(fields) {
  if (!user || !listsCol) return false;
  // Innan den egna kön har hämtats får den inte sparas, annars skrivs den över.
  if (!listsReady) { toast("Läslistan har inte hämtats ännu – försök igen när du har uppkoppling"); return false; }
  const cur = myList(), next = { reader: cur.reader || currentReader() || "", queue: cur.queue, ...fields };
  next.queue = next.queue.slice(0, 500);
  lists = [...lists.filter((l) => l.id !== user.uid), { id: user.uid, ...next }];
  setDoc(doc(listsCol, user.uid), { ...next, at: Date.now() }).catch(listFailed);
  refreshAll();
  return true;
}
const inQueue = (id) => myList().queue.some((q) => q.id === id);
function queueAdd(b, from = "", quiet = false) {
  const me = currentReader();
  if (inQueue(b.id)) return;
  const keep = queueBooks(myList(), me).map((x) => x.q);
  const ok = saveList({ queue: [...keep, { id: b.id, from, at: Date.now() }] }); // nya böcker hamnar längst ned
  if (ok && !quiet) snackbar(`”${short(b.title)}” ligger sist i din läslista`, "Ångra", () => queueRemove(b, true));
}
function queueRemove(b, quiet = false) {
  const before = myList().queue;
  if (!inQueue(b.id)) return;
  saveList({ queue: before.filter((q) => q.id !== b.id) });
  if (!quiet) snackbar(`”${short(b.title)}” borttagen från din läslista`, "Ångra", () => saveList({ queue: before }));
}
const deleteTip = (t) => { bookTips = bookTips.filter((x) => x.id !== t.id); deleteDoc(doc(tipsCol, t.id)).catch(listFailed); refreshAll(); };
function tipDialog(b) {
  withReader((me) => {
    const to = otherReader(me), ol = otherList();
    const info = readFor(b, to) === "all" ? `${to} har redan läst boken.` : ol && ol.queue.some((q) => q.id === b.id) ? `Boken ligger redan i ${to}s läslista.` : "";
    const body = document.createElement("div");
    if (info) { const p = document.createElement("p"); p.className = "muted small"; p.textContent = info; body.appendChild(p); }
    const f = field("Hälsning (valfri)", "", 'maxlength="200"');
    body.appendChild(f);
    dialog({ title: `Tipsa ${to} om ”${short(b.title)}”`, body, buttons: [{ label: "Avbryt" }, { label: "Skicka tips", action: () => {
      const id = `${to}_${b.id}`, data = { book: b.id, to, from: me, fromUid: user ? user.uid : "", note: clip(f.querySelector("input").value.trim(), 200), at: Date.now() };
      bookTips = [...bookTips.filter((t) => t.id !== id), { id, ...data }];
      setDoc(doc(tipsCol, id), data).then(() => toast(`Tipset ligger i ${to}s läslista`)).catch((err) => { bookTips = bookTips.filter((t) => t.id !== id); listFailed(err); refreshAll(); });
      refreshAll();
    } }] });
  });
}
// Knapparna i bokrutan och i "Vad ska jag läsa?". Gäller direkt, oberoende av Spara.
function queueChips(b, tip = true) {
  const box = document.createElement("div");
  box.className = "who ql-chips";
  const draw = () => {
    box.innerHTML = "";
    const me = currentReader(), pos = queueBooks(myList(), me).findIndex((x) => x.b.id === b.id);
    const c = document.createElement("button");
    c.type = "button"; c.className = "chip" + (pos >= 0 ? " on" : "");
    c.textContent = pos >= 0 ? `I min läslista (nr ${pos + 1})` : "Lägg på min läslista";
    c.onclick = () => withReader(() => { inQueue(b.id) && pos >= 0 ? queueRemove(b) : queueAdd(b); draw(); });
    box.appendChild(c);
    if (tip && otherReader()) {
      const t = document.createElement("button");
      t.type = "button"; t.className = "chip"; t.textContent = `Tipsa ${otherReader()}`;
      t.onclick = () => tipDialog(bookById(b.id) || b);
      box.appendChild(t);
    }
  };
  draw();
  return box;
}
function queueAddDialog() {
  const me = currentReader();
  const body = document.createElement("div");
  body.className = "ql-add";
  const f = field("Sök titel eller författare", "", 'autocomplete="off"');
  const res = document.createElement("div");
  body.append(f, res);
  const inp = f.querySelector("input");
  const pool = sortByAuthor(books.filter((b) => !(me && readFor(b, me) === "all")));
  const draw = () => {
    const words = fold(inp.value).split(/\s+/).filter(Boolean);
    const hit = words.length ? pool.filter((b) => { const t = fold(b.title + " " + b.author + " " + displayAuthor(b.author)); return words.every((w) => t.includes(w)); }) : [];
    res.innerHTML = words.length ? (hit.length ? "" : `<p class="muted small">Ingen oläst bok i biblioteket matchar.</p>`) : `<p class="muted small">Sök bland ${plural(pool.length)} som du inte har läst.</p>`;
    for (const b of hit.slice(0, 40)) {
      const r = document.createElement("button"), on = inQueue(b.id);
      r.type = "button"; r.className = "ql-hit" + (on ? " on" : "");
      r.innerHTML = `<span><b>${esc(b.title)}</b><small>${esc([displayAuthor(b.author), b.pages ? b.pages + " s." : ""].filter(Boolean).join(" · "))}</small></span><i>${on ? "✓" : "+"}</i>`;
      r.setAttribute("aria-pressed", on);
      r.onclick = () => { on ? queueRemove(b, true) : queueAdd(b, "", true); draw(); };
      res.appendChild(r);
    }
    if (hit.length > 40) res.insertAdjacentHTML("beforeend", `<p class="muted small">Visar 40 av ${hit.length}. Skriv mer för att hitta rätt.</p>`);
  };
  inp.oninput = draw;
  draw();
  dialog({ title: "Lägg till i läslistan", body, buttons: [{ label: "Klar" }] });
  inp.focus();
}
function queueRow({ q, b }, i, mine) {
  const row = document.createElement("div");
  row.className = "row q-row";
  row.dataset.id = b.id;
  row.innerHTML = `<span class="q-n">${i + 1}</span><div class="txt"><div class="t">${esc(b.title || "Utan titel")}</div>` +
    `<div class="m">${esc([displayAuthor(b.author), b.pages ? b.pages + " s." : "", b.loanTo ? `utlånad till ${b.loanTo}` : "", q.from ? `tips från ${q.from}` : ""].filter(Boolean).join(" · "))}</div></div>` +
    (mine ? readButton(b) + `<button class="icon-btn q-del" aria-label="Ta bort ${esc(b.title)} från läslistan" title="Ta bort från läslistan">${ICON_CLOSE}</button><button class="icon-btn q-grip" aria-label="Flytta ${esc(b.title)}: dra, eller använd piltangenterna" title="Dra för att flytta">${ICON_GRIP}</button>` : "");
  row.onclick = () => editBook(b);
  const rb = row.querySelector(".read-btn");
  if (rb) rb.onclick = (e) => { e.stopPropagation(); toggleRead(b); };
  const x = row.querySelector(".q-del");
  if (x) x.onclick = (e) => { e.stopPropagation(); queueRemove(b); };
  const g = row.querySelector(".q-grip");
  if (g) wireGrip(g, row);
  return row;
}
// Sparar ordningen som syns i vyn.
function saveQueueOrder() {
  const byId = new Map(queueBooks(myList(), currentReader()).map((x) => [x.q.id, x.q]));
  const ids = [...document.querySelectorAll("#list .q-row")].map((r) => r.dataset.id);
  const next = [...ids.filter((id) => byId.has(id)).map((id) => byId.get(id)), ...[...byId.values()].filter((q) => !ids.includes(q.id))];
  if (next.map((q) => q.id).join() !== [...byId.keys()].join()) saveList({ queue: next }); else renderList();
}
function wireGrip(g, row) {
  const near = (dir) => { const n = dir < 0 ? row.previousElementSibling : row.nextElementSibling; return n && n.classList.contains("q-row") ? n : null; };
  g.onclick = (e) => e.stopPropagation();
  g.onkeydown = (e) => {
    const dir = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0, n = dir && near(dir);
    if (!dir) return;
    e.preventDefault();
    if (!n) return;
    dir < 0 ? row.after(n) : row.before(n);
    saveQueueOrder();
    const again = document.querySelector(`#list .q-row[data-id="${CSS.escape(row.dataset.id)}"] .q-grip`);
    if (again) again.focus();
  };
  g.onpointerdown = (e) => {
    if (e.button > 0 || queueDrag) return;
    e.preventDefault(); e.stopPropagation();
    const list = $("list");
    let y = e.clientY, start = y + list.scrollTop, raf = 0;
    queueDrag = true;
    g.setPointerCapture(e.pointerId);
    row.classList.add("drag");
    // Raden följer fingret; grannen byter plats när radens mitt passerat grannens mitt.
    const place = () => {
      const shift = () => { row.style.transform = `translateY(${y + list.scrollTop - start}px)`; };
      shift();
      for (let i = 0; i < 50; i++) {
        const r = row.getBoundingClientRect(), mid = (r.top + r.bottom) / 2, top = row.offsetTop;
        const p = near(-1), n = near(1), m = (el) => { const q = el.getBoundingClientRect(); return (q.top + q.bottom) / 2; };
        if (p && mid < m(p)) row.after(p); else if (n && mid > m(n)) row.before(n); else break;
        start += row.offsetTop - top;
        shift();
      }
    };
    // Nära listans över- eller underkant rullar den.
    const tick = () => {
      const r = list.getBoundingClientRect(), d = y < r.top + 56 ? -7 : y > r.bottom - 56 ? 7 : 0;
      if (d) { const s0 = list.scrollTop; list.scrollTop += d; if (list.scrollTop !== s0) place(); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    g.onpointermove = (ev) => { y = ev.clientY; place(); };
    const end = (save) => {
      cancelAnimationFrame(raf);
      g.onpointermove = g.onpointerup = g.onpointercancel = null;
      row.classList.remove("drag"); row.style.transform = "";
      queueDrag = false;
      save ? saveQueueOrder() : renderList();
    };
    g.onpointerup = () => end(true);
    g.onpointercancel = () => end(false);
  };
}
function renderQueue() {
  if (queueDrag) return;
  const list = $("list"), scroll = list.scrollTop, me = currentReader(), other = otherReader(me), mine = !queueOther;
  list.innerHTML = "";
  const box = document.createElement("div");
  box.className = "ql";
  const head = document.createElement("div");
  head.className = "scope-row";
  head.innerHTML = `<div class="segmented"><button data-o=""${mine ? ' class="on"' : ""}>Min</button><button data-o="1"${mine ? "" : ' class="on"'}>${esc(me && other ? other : "Den andras")}</button></div><span class="ql-sp"></span>` +
    `<button class="icon-btn" id="queueMenu" aria-label="Fler alternativ"><svg viewBox="0 0 24 24"><path d="M12,8c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM12,10c-1.1,0 -2,0.9 -2,2s0.9,2 2,2 2,-0.9 2,-2 -0.9,-2 -2,-2zM12,16c-1.1,0 -2,0.9 -2,2s0.9,2 2,2 2,-0.9 2,-2 -0.9,-2 -2,-2z"/></svg></button>`;
  head.querySelectorAll(".segmented button").forEach((b) => { b.onclick = () => { queueOther = !!b.dataset.o; list.scrollTop = 0; renderList(); }; });
  head.querySelector("#queueMenu").onclick = toggleMenu;
  box.appendChild(head);
  list.appendChild(box);
  const empty = (t) => { const e = document.createElement("div"); e.className = "empty"; e.textContent = t; box.appendChild(e); return e; };
  if (listsDenied) { empty("Läslistan är inte påslagen ännu.\n\nDatabasreglerna i Firebase behöver uppdateras. Ladda om appen när det är gjort."); return; }
  if (!me) {
    const b = document.createElement("button");
    b.className = "btn-text"; b.textContent = "Välj vem du är";
    b.onclick = () => askReader(() => refreshAll());
    empty("Appen vet inte vems läslista som är din.\n").appendChild(b);
    return;
  }
  const h3 = (t) => { const h = document.createElement("h3"); h.textContent = t; box.appendChild(h); return h; };
  // Tips: de jag fått (Min), eller de jag skickat och som väntar (den andras).
  const tips = mine ? tipsFor(me) : tipsFor(other).filter((t) => t.from === me);
  if (tips.length) {
    h3(mine ? `Tips från ${other}` : `Dina tips till ${other}`);
    for (const t of tips) {
      const b = bookById(t.book), c = document.createElement("div");
      c.className = "ql-tip";
      c.innerHTML = `<button type="button" class="ql-open"><b>${esc(b.title)}</b><small>${esc([displayAuthor(b.author), b.pages ? b.pages + " s." : ""].filter(Boolean).join(" · "))}</small></button>` +
        (t.note ? `<p>”${esc(t.note)}”</p>` : "") + `<div class="ql-act">${mine ? `<button class="btn-text small" data-a="add">Lägg i kön</button><button class="btn-text small" data-a="no">Inte nu</button>` : `<button class="btn-text small" data-a="no">Ta tillbaka</button>`}</div>`;
      c.querySelector(".ql-open").onclick = () => editBook(b);
      const add = c.querySelector('[data-a="add"]');
      if (add) add.onclick = () => { queueAdd(b, t.from); if (inQueue(b.id)) deleteTip(t); };
      c.querySelector('[data-a="no"]').onclick = () => deleteTip(t);
      box.appendChild(c);
    }
  }
  const items = queueBooks(mine ? myList() : otherList(), mine ? me : other);
  const pg = items.reduce((s, x) => s + (x.b.pages || 0), 0);
  const row = document.createElement("div");
  row.className = "ql-head";
  row.innerHTML = `<h3>Kö</h3><span class="muted small">${items.length ? `${plural(items.length)}${pg ? " · " + pg.toLocaleString("sv-SE") + " s." : ""}` : ""}</span>` +
    (mine ? `<button class="add-main"><svg viewBox="0 0 24 24"><path d="M19,13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>Lägg till</button>` : "");
  const add = row.querySelector(".add-main"); if (add) add.onclick = queueAddDialog;
  box.appendChild(row);
  if (!items.length) empty(mine ? "Kön är tom.\n\nTryck på Lägg till, eller öppna en bok och välj Lägg på min läslista." : otherList() ? `${other} har inget i sin läslista.` : `${other} har inte öppnat läslistan ännu.`);
  items.forEach((x, i) => box.appendChild(queueRow(x, i, mine)));
  list.scrollTop = scroll;
}

// ---------- Markera flera: massredigering och tipslista ----------
function enterSelect() {
  if (mode !== "library") setMode("library");
  selectMode = true; selected.clear();
  toast("Tryck på böcker för att markera dem");
  refreshAll();
}
function exitSelect(render = true) {
  if (!selectMode) return;
  selectMode = false; selected.clear();
  if (render) refreshAll();
}
function renderSelBar() {
  const bar = $("selBar");
  bar.hidden = !selectMode || mode !== "library";
  if (bar.hidden) return;
  // Bara böcker som fortfarande finns räknas.
  for (const id of [...selected]) if (!bookById(id)) selected.delete(id);
  const n = selected.size, vis = currentSelection.length, allVis = vis && currentSelection.every((b) => selected.has(b.id));
  bar.innerHTML = `<span>${n} valda</span>` +
    `<button class="btn-text small" data-a="all">${allVis ? "Ingen" : `Alla (${vis})`}</button>` +
    `<button class="btn-text small" data-a="edit"${n ? "" : " disabled"}>Redigera</button>` +
    `<button class="btn-text small" data-a="share"${n ? "" : " disabled"}>Dela</button>` +
    `<button class="btn-text small" data-a="done">Klar</button>`;
  bar.querySelector('[data-a="all"]').onclick = () => { currentSelection.forEach((b) => (allVis ? selected.delete(b.id) : selected.add(b.id))); renderList(); };
  bar.querySelector('[data-a="edit"]').onclick = () => n && massEdit();
  bar.querySelector('[data-a="share"]').onclick = () => n && shareTips();
  bar.querySelector('[data-a="done"]').onclick = () => exitSelect();
}
const selectedBooks = () => sortByAuthor(books.filter((b) => selected.has(b.id)));
function shareTips() {
  const list = selectedBooks();
  const me = currentReader();
  const head = `Lästips${me ? " från " + me : ""}`;
  shareText(head, head + "\n\n" + list.map((b) => bookLine(b, true)).join("\n"));
}
// Tre lägen per tagg/ursprung: oförändrat → lägg till (✓) → ta bort (Ej) → oförändrat.
function triChips(container, values, stateMap, counts) {
  container.innerHTML = "";
  for (const v of values) {
    const st = stateMap.get(v) || "";
    const c = document.createElement("button");
    c.className = "chip " + (st === "add" ? "on" : st === "remove" ? "excluded" : "");
    c.textContent = (st === "remove" ? "Ta bort " : st === "add" ? "" : "") + v + (counts && counts.get(v) ? ` (${counts.get(v)})` : "");
    c.onclick = () => { stateMap.set(v, st === "" ? "add" : st === "add" ? "remove" : ""); triChips(container, values, stateMap, counts); };
    container.appendChild(c);
  }
}
function massEdit() {
  const list = selectedBooks();
  const body = document.createElement("div");
  body.className = "filters";
  const tagCount = new Map(), oCount = new Map();
  for (const b of list) { b.tags.forEach((t) => tagCount.set(t, (tagCount.get(t) || 0) + 1)); b.origin.forEach((o) => oCount.set(o, (oCount.get(o) || 0) + 1)); }
  const tagState = new Map(), oState = new Map();
  body.innerHTML = `<p class="muted small">${plural(list.length)} markerade. Tryck en gång för att lägga till på alla, två gånger för att ta bort från alla. Siffran visar hur många av de markerade som har det i dag.</p>` +
    `<div class="f-head"><span>Kategori</span></div><div class="sugg s-meta"></div>` +
    `<div class="f-head"><span>Taggar</span></div><div class="sugg s-tags"></div>` +
    `<div class="field"><label>Nya taggar (t.ex. Deckare, -Oläst)</label><input class="in-newtags"></div>` +
    `<div class="f-head"><span>Ursprung</span></div><div class="sugg s-origin"></div>` +
    `<div class="field"><label>Språk</label><select class="in-lang"><option value="*">(oförändrat)</option><option value="">–</option>${LANGS.map((l) => `<option>${l}</option>`).join("")}</select></div>` +
    (shelfCfg.on ? `<div class="field"><label>Hylla</label><select class="in-mshelf"><option value="*">(oförändrat)</option><option value="">Ingen hylla</option>${shelfCfg.rooms.flatMap((m) => [m, ...m.shelves]).map((h) => `<option value="${esc(h.id)}">${esc(shelfName(h.id))}</option>`).join("")}</select></div>` : "");
  const others = tagCounts().map((x) => x[0]).filter((t) => !META.includes(t));
  triChips(body.querySelector(".s-meta"), META, tagState, tagCount);
  triChips(body.querySelector(".s-tags"), others, tagState, tagCount);
  triChips(body.querySelector(".s-origin"), [...new Set([...ORIGINS, ...originCounts().map((x) => x[0])])].sort(collator.compare), oState, oCount);
  const me = dialog({ title: "Redigera markerade", body, buttons: [{ label: "Avbryt" }, { label: "Granska", action: () => {
    const typed = splitTagOps(parseTags(body.querySelector(".in-newtags").value));
    const addT = [...[...tagState].filter(([, v]) => v === "add").map(([k]) => k), ...typed.add];
    const remShow = [...[...tagState].filter(([, v]) => v === "remove").map(([k]) => k), ...typed.remove];
    const remT = remShow.map((t) => t.toLowerCase());
    const addO = [...oState].filter(([, v]) => v === "add").map(([k]) => k), remO = [...oState].filter(([, v]) => v === "remove").map(([k]) => k);
    const lang = body.querySelector(".in-lang").value, shelf = shelfCfg.on ? body.querySelector(".in-mshelf").value : "*";
    const changes = list.map((b) => {
      const f = {};
      const kept = b.tags.filter((t) => !remT.includes(t.toLowerCase()));
      const tags = [...kept, ...addT.filter((t) => !kept.some((x) => x.toLowerCase() === t.toLowerCase()))];
      if (!sameVal(tags, b.tags)) f.tags = tags;
      const keptO = b.origin.filter((o) => !remO.includes(o));
      const origin = [...keptO, ...addO.filter((o) => !keptO.includes(o))];
      if (!sameVal(origin, b.origin)) f.origin = origin.length > 1 ? origin.filter((o) => o !== "Övrigt/Okänd") : origin;
      if (lang !== "*" && lang !== b.language) f.language = lang;
      if (shelf !== "*" && !isPart(b)) f.shelf = shelf;
      return bookChange(b.id, f);
    }).filter(Boolean);
    if (!changes.length) { toast("Inget att ändra"); return false; }
    const summary = [addT.length ? "Lägg till taggar: " + addT.join(", ") : "", remShow.length ? "Ta bort taggar: " + remShow.join(", ") : "",
      addO.length ? "Lägg till ursprung: " + addO.join(", ") : "", remO.length ? "Ta bort ursprung: " + remO.join(", ") : "",
      lang !== "*" ? "Språk: " + (lang || "–") : "", shelf !== "*" ? "Hylla: " + (shelfName(shelf) || "ingen") : ""].filter(Boolean).join("\n");
    // Granskningen läggs ovanpå formuläret: Tillbaka går tillbaka till det, Spara stänger båda.
    dialog({ title: "Granska ändringar", body: `${plural(changes.length)} av ${list.length} markerade ändras.\n\n${summary}`,
      buttons: [{ label: "Tillbaka" }, { label: "Spara", action: () => {
        me.close();
        commitWithUndo(changes, `Massredigering: ${plural(changes.length)}`);
        exitSelect();
      } }] });
    return false;
  } }] });
}
// Spara med en Ångra-knapp i snackbaren.
function commitWithUndo(changes, label) {
  const logId = commit(changes, label);
  snackbar(`${label} – sparat`, "Ångra", () => applyUndo(changes, label, logId), 8000);
}

// ---------- Tagghantering ----------
function manageTags() {
  const body = document.createElement("div");
  body.className = "filters";
  const tags = tagCounts();
  body.innerHTML = `<p class="muted small">Tryck på en tagg för att byta namn på den, slå ihop den med en annan eller ta bort den från alla böcker.</p><div class="sugg"></div>`;
  const g = body.querySelector(".sugg");
  for (const [t, n] of tags) {
    const c = document.createElement("button");
    c.className = "chip";
    c.textContent = `${t} (${n})`;
    c.onclick = () => editTag(t); // tagglistan ligger kvar under
    g.appendChild(c);
  }
  if (!tags.length) g.innerHTML = `<p class="muted">Inga taggar ännu.</p>`;
  const d = dialog({ title: "Hantera taggar", body, buttons: [{ label: "Stäng" }], onReveal: () => reopenDialog(d, manageTags) });
  return d;
}
function editTag(tag) {
  const hit = books.filter((b) => b.tags.includes(tag));
  const body = document.createElement("div");
  const meta = META.includes(tag);
  body.innerHTML = `<p>${plural(hit.length)} har taggen ”${esc(tag)}”.</p>` +
    (meta ? `<p class="muted small">”${esc(tag)}” är en metatagg som appen bygger på och kan inte byta namn eller tas bort här. Använd Markera flera för att ändra den på enskilda böcker.</p>` :
    `<p class="muted small">Skriver du namnet på en tagg som redan finns slås de ihop.</p>`);
  const f = field("Nytt namn", tag, 'maxlength="100"');
  if (!meta) body.appendChild(f);
  const inp = f.querySelector("input");
  const run = (newName) => {
    const nl = newName.toLowerCase();
    const target = newName ? (tagCounts().map((x) => x[0]).find((x) => x.toLowerCase() === nl && x !== tag) || newName) : "";
    const changes = hit.map((b) => {
      const rest = b.tags.filter((t) => t !== tag);
      const tags = target && !rest.some((t) => t.toLowerCase() === nl) ? b.tags.map((t) => (t === tag ? target : t)) : rest;
      return bookChange(b.id, { tags });
    });
    const label = target ? (target !== newName || tagCounts().some(([x]) => x === target) ? `Slog ihop ”${tag}” med ”${target}”` : `Bytte namn på ”${tag}” till ”${target}”`) : `Tog bort taggen ”${tag}”`;
    commitWithUndo(changes, `${label} (${plural(hit.length)})`);
  };
  const buttons = [{ label: "Stäng" }];
  if (!meta) buttons.push({ label: "Byt namn", action: () => {
    const v = inp.value.trim();
    if (!v || v === tag) { toast("Skriv ett nytt namn"); return false; }
    if (v.startsWith("-")) { toast("En tagg kan inte börja med -"); return false; }
    if (/[,;|]/.test(v)) { toast("En tagg kan inte innehålla , ; eller |"); return false; }
    if (META.some((m) => m.toLowerCase() === v.toLowerCase())) { toast("Det namnet är en metatagg"); return false; }
    const exists = tagCounts().some(([x]) => x.toLowerCase() === v.toLowerCase() && x !== tag);
    // Bekräftelsen läggs ovanpå: Avbryt går tillbaka till taggen, bekräftat stänger båda.
    dialog({ body: exists ? `Slå ihop ”${tag}” med den befintliga taggen ”${v}” på ${plural(hit.length)}?` : `Byt namn på ”${tag}” till ”${v}” på ${plural(hit.length)}?`,
      buttons: [{ label: "Avbryt" }, { label: exists ? "Slå ihop" : "Byt namn", action: () => { td.close(); run(v); } }] });
    return false;
  } });
  const td = dialog({ title: `Tagg: ${tag}`, body, neutral: meta ? null : { label: "Ta bort", action: () => {
    dialog({ body: `Ta bort taggen ”${tag}” från ${plural(hit.length)}? Böckerna finns kvar.`, buttons: [{ label: "Avbryt" }, { label: "Ta bort", action: () => { td.close(); run(""); } }] });
    return false;
  } }, buttons });
}

// ---------- Hämta ursprung för okända ----------
const originCandidates = () => books.filter((b) => b.author.trim() && !isAnthology(b) && (isMissing(b, "origin") || isMissing(b, "country") || !b.gender));
let bgOriginRunning = false;
async function fetchAllOrigins() {
  if (bgOriginRunning) { toast("Hämtning pågår redan"); return; }
  const cand = originCandidates();
  if (!cand.length) { toast("Alla böcker har redan ursprung och land"); return; }
  const groups = new Map();
  for (const b of cand) { const k = groupKey(b); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(b); }
  bgOriginRunning = true;
  let cancelled = false, done = 0;
  const results = [];
  const pill = document.createElement("div");
  pill.className = "bgjob";
  pill.innerHTML = `<div class="spinner"></div><span></span><button aria-label="Avbryt">✕</button>`;
  const label = pill.querySelector("span");
  const upd = () => { label.textContent = `Hämtar ursprung och land ${done}/${groups.size} författare (hittade ${results.length})`; };
  pill.querySelector("button").onclick = () => { cancelled = true; };
  upd();
  $("count").after(pill);
  for (const gb of groups.values()) {
    if (cancelled) break;
    const author = gb[0].author.trim();
    const own = books.find((x) => !isMissing(x, "origin") && sameAuthor(x.author, author));
    let origin = own ? own.origin.filter((o) => o !== "Övrigt/Okänd") : [], country = authorCountry(author), source = "samma författare i biblioteket";
    const ownG = books.find((x) => x.gender && sameAuthor(x.author, author));
    let gender = ownG ? ownG.gender : "", awards = ownG ? ownG.awards : [];
    if (!origin.length || !country.length || !gender) {
      const none = { origin: [], country: [], gender: "", awards: [] };
      const p = await Promise.race([getAuthorPlace(authorNames(naturalName(author))[0]).catch(() => none), new Promise((r) => setTimeout(() => r(none), 15000))]);
      if (!origin.length) origin = p.origin;
      if (!country.length) country = p.country;
      if (!gender) { gender = p.gender || "U"; awards = p.awards || []; }
      source = "Wikidata";
      await new Promise((r) => setTimeout(r, 1200)); // skona Wikidata
    }
    // Bara det som faktiskt saknas föreslås.
    const needO = gb.some((b) => isMissing(b, "origin")), needC = gb.some((b) => isMissing(b, "country")), needG = gb.some((b) => !b.gender);
    if (!needO) origin = [];
    if (!needC) country = [];
    if (!needG) { gender = ""; awards = []; }
    if (origin.length || country.length || gender) results.push({ author, origin, country, gender, awards, books: gb, source });
    done++; upd();
  }
  pill.remove();
  bgOriginRunning = false;
  if (!results.length) { toast(cancelled ? "Avbröt. Hittade inget." : `Hittade inget för ${groups.size} författare`); return; }
  reviewOrigins(results, groups.size, cancelled);
}
function reviewOrigins(results, total, cancelled) {
  const body = document.createElement("div");
  const chosen = new Set(results.map((_, i) => i));
  body.innerHTML = `<p class="muted small">Hittade uppgifter för ${results.length} av ${total} författare${cancelled ? " (avbrutet)" : ""}. Kontrollera förslagen – Wikidata kan ha fel, t.ex. för författare som bytt land. Avmarkera de som inte stämmer.</p>`;
  results.forEach((r, i) => {
    const row = document.createElement("button");
    row.className = "review-row on";
    const draw = () => {
      const on = chosen.has(i);
      row.classList.toggle("on", on);
      row.innerHTML = `${on ? ICON_BOX_ON : ICON_BOX}<span><b>${esc(displayAuthor(r.author))}</b> → ${esc([r.origin.join(", "), r.country.map(countryName).join(", "), GENDER_NAME[r.gender] || "", r.awards.length ? r.awards.map(awardText).join(", ") : ""].filter(Boolean).join(" · "))}<small>${plural(r.books.length)} · ${esc(r.source)}</small></span>`;
    };
    row.onclick = () => { chosen.has(i) ? chosen.delete(i) : chosen.add(i); draw(); };
    draw();
    body.appendChild(row);
  });
  dialog({ title: "Föreslagna ursprung och länder", body, buttons: [{ label: "Avbryt" }, { label: "Spara valda", action: () => {
    const changes = [];
    for (const i of chosen) for (const b of results[i].books) {
      const cur = bookById(b.id); if (!cur) continue;
      const f = {};
      if (results[i].origin.length && isMissing(cur, "origin")) f.origin = results[i].origin;
      if (results[i].country.length && isMissing(cur, "country")) f.country = results[i].country;
      if (results[i].gender && !cur.gender) { f.gender = results[i].gender; if (results[i].awards.length) f.awards = results[i].awards; }
      if (Object.keys(f).length) changes.push(bookChange(b.id, f));
    }
    const ok = changes.filter(Boolean);
    if (!ok.length) { toast("Inget att spara"); return; }
    commitWithUndo(ok, `Ursprung och land ifyllt för ${plural(ok.length)}`);
  } }] });
}

// ---------- Ångra ----------
// Kontrollerar mot nuläget: har posten ändrats igen efteråt (eller tagits bort) räknas det som en konflikt.
function undoPlan(changes) {
  const inverse = [];
  let conflicts = 0, gone = 0;
  // Jämför mot de normaliserade posterna (alla fält med standardvärden).
  const curData = (c, id) => { const x = c === "books" ? bookById(id) : wishById(id); return x ? { ...x } : null; };
  const full = (c, x) => (c === "books" ? toData(x) : wishData(x));
  const differs = (cur, vals) => Object.keys(vals || {}).some((k) => k !== "updatedBy" && k !== "added" && !sameVal(cur[k], vals[k]));
  for (const ch of changes) {
    const cur = curData(ch.c, ch.id);
    if (ch.b === null) { // skapad → ta bort
      if (!cur) { gone++; continue; }
      if (differs(cur, ch.a)) conflicts++;
      inverse.push({ c: ch.c, id: ch.id, b: full(ch.c, cur), a: null });
    } else if (ch.a === null) { // borttagen → återskapa
      if (cur) { conflicts++; continue; }
      inverse.push({ c: ch.c, id: ch.id, b: null, a: ch.c === "books" ? toData({ ...ch.b }) : wishData({ ...ch.b }) });
    } else { // ändrad → återställ fälten
      if (!cur) { gone++; continue; }
      if (differs(cur, ch.a)) conflicts++;
      inverse.push({ c: ch.c, id: ch.id, b: pick(cur, Object.keys(ch.b)), a: { ...ch.b } });
    }
  }
  return { inverse, conflicts, gone };
}
function applyUndo(changes, label, logId) {
  const { inverse, conflicts, gone } = undoPlan(changes);
  const run = () => {
    if (!inverse.length) { toast("Det finns inget kvar att ångra"); return; }
    commit(inverse, "Ångrade: " + clip(label, 250));
    if (logId && logCol) updateDoc(doc(logCol, logId), { undone: true }).catch(() => {});
    toast(`Ångrat${gone ? ` (${gone} poster finns inte längre)` : ""}`);
  };
  if (conflicts) dialog({ title: "Ändrat sedan dess", body: `${conflicts} av posterna har ändrats igen efteråt (kanske på den andra telefonen). Ångrar du skrivs de senare ändringarna över för dem.`,
    buttons: [{ label: "Avbryt" }, { label: "Ångra ändå", action: run }] });
  else run();
}

// ---------- Ändringslogg ----------
const LOG_DAYS = 180;
async function showLog() {
  const body = document.createElement("div");
  body.className = "log";
  body.innerHTML = `<div class="progress small"><div class="spinner"></div><div>Hämtar ändringar …</div></div>`;
  dialog({ title: "Ändringslogg", body, buttons: [{ label: "Stäng" }] });
  let snap;
  try { snap = await getDocs(fsQuery(logCol, orderBy("at", "desc"), limit(100))); }
  catch (e) { body.innerHTML = `<p class="muted">Kunde inte hämta ändringsloggen${e && e.code === "permission-denied" ? " (databasreglerna behöver uppdateras)" : ""}.</p>`; return; }
  const entries = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  body.innerHTML = entries.length ? `<p class="muted small">De senaste ${entries.length} ändringarna. Äldre än ${LOG_DAYS} dagar rensas bort.</p>` : `<p class="muted">Inga ändringar loggade ännu.</p>`;
  for (const e of entries) {
    const row = document.createElement("div");
    row.className = "log-row" + (e.undone ? " undone" : "");
    const d = new Date(Number(e.at) || 0);
    let changes = [];
    try { changes = JSON.parse(e.changes || "[]"); } catch (x) {}
    row.innerHTML = `<div class="log-txt"><div class="log-l">${esc(e.label || "")}</div><div class="log-m">${esc(fmtDate(d.getTime()))} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} · ${esc(e.who || "")}${e.undone ? " · ångrad" : ""}</div></div>`;
    if (changes.length && !e.undone) {
      const b = document.createElement("button");
      b.className = "btn-text small";
      b.textContent = "Ångra";
      b.onclick = () => applyUndo(changes, e.label || "", e.id);
      row.appendChild(b);
    }
    body.appendChild(row);
  }
  // Rensa gamla rader (högst 200 per gång, räknas inte som ändringar).
  try {
    const old = await getDocs(fsQuery(logCol, where("at", "<", Date.now() - LOG_DAYS * 864e5), limit(200)));
    if (old.docs.length) runBatches(old.docs.map((d) => (batch) => batch.delete(doc(logCol, d.id))));
  } catch (e) {}
}

// ---------- Statistik ----------
// ---------- Tidslinje och kön (statistik) ----------
// Tidslinjen: antiken, medeltiden och 1500–1700-talen som egna staplar, sedan ett årtionde per stapel från 1800.
function timelineBins() {
  const b = [["Antiken", -1e9, 500, "Ant."], ["Medeltiden", 500, 1500, ""], ["1500-talet", 1500, 1600, "1500"], ["1600-talet", 1600, 1700, ""], ["1700-talet", 1700, 1800, ""]];
  const last = Math.max(2020, Math.floor(new Date().getFullYear() / 10) * 10);
  for (let y = 1800; y <= last; y += 10) b.push([`${y}-talet`, y, y + 10, y % 50 === 0 ? String(y) : ""]);
  return b;
}
function timelineHtml(all) {
  const bins = timelineBins(), cnt = bins.map(() => 0);
  let none = 0;
  for (const b of all) { if (!b.year) { none++; continue; } const i = bins.findIndex(([, a, z]) => b.year >= a && b.year < z); if (i >= 0) cnt[i]++; }
  const max = Math.max(1, ...cnt);
  const col = (i) => `<button class="tl-col${cnt[i] ? "" : " empty"}" data-i="${i}" data-label="${esc(bins[i][0])}" data-n="${cnt[i]}" aria-label="${esc(bins[i][0])}: ${cnt[i]}"><span class="tl-fill" style="height:${cnt[i] ? Math.max(4, (100 * cnt[i]) / max) : 0}%"></span></button>`;
  return `<h3>Tidslinje</h3><div class="timeline" style="--n:${bins.length}"><div class="tl-bars">${bins.map((_, i) => col(i)).join("")}</div>` +
    `<div class="tl-axis">${bins.map((x) => `<span>${esc(x[3])}</span>`).join("")}</div></div>` +
    `<p class="tl-info muted small">Tryck på en stapel för att se böckerna${none ? ` · ${plural(none)} saknar år` : ""}.</p>`;
}
function wireTimeline(box, all) {
  const tl = box.querySelector(".timeline"), info = box.querySelector(".tl-info");
  if (!tl) return;
  tl.onclick = (e) => {
    const c = e.target.closest(".tl-col");
    if (!c) return;
    tl.querySelectorAll(".tl-col.sel").forEach((x) => x.classList.remove("sel"));
    c.classList.add("sel");
    info.textContent = `${c.dataset.label}: ${Number(c.dataset.n) ? plural(Number(c.dataset.n)) : "inga böcker"}`;
    const [, a, z] = timelineBins()[Number(c.dataset.i)];
    if (Number(c.dataset.n)) bookListPopup(c.dataset.label, all.filter((b) => b.year && b.year >= a && b.year < z));
  };
}
// Kön räknas per författare (inte per bok). Antologier och okända författare räknas inte.
const G_KEYS = [["M", "Män"], ["Ö", "Övrigt"], ["U", "Okänd"], ["K", "Kvinnor"]];
// En post per person. Varje författare på en bok har sitt eget kön (genders); saknas det används personens kön från andra böcker.
function authorsOf(list) {
  const authors = new Map(); // namn-nyckel → { g, books }
  for (const b of list) {
    personNames(b).forEach((name, i) => {
      const k = normName(name);
      const a = authors.get(k) || { g: "", books: [], name };
      const g = genderAt(b, i);
      if (!a.g && g && g !== "U") a.g = g;
      a.books.push(b);
      authors.set(k, a);
    });
  }
  let known = null;
  for (const [k, a] of authors) if (!a.g) a.g = (known = known || knownGenders()).get(k) || (isOrg(a.name) ? "X" : "");
  return authors;
}
// Känt kön per person (namn-nyckel → kön) ur hela biblioteket, i ett enda varv. Att leta igenom alla böcker för varje
// författare utan kön tog flera sekunder i ett stort bibliotek.
function knownGenders() {
  const m = new Map();
  for (const b of books) {
    const seen = new Set();
    personNames(b).forEach((n, i) => {
      const k = normName(n), g = genderAt(b, i);
      if (!seen.has(k) && g && g !== "U" && !m.has(k)) m.set(k, g);
      seen.add(k);
    });
  }
  return m;
}
// Ändringar som sätter könet för en person på alla böcker där hen är (med)författare.
function personGenderChanges(name, v) {
  const out = [];
  for (const b of books) {
    const i = personNames(b).findIndex((n) => sameAuthor(n, name));
    if (i < 0 || genderAt(b, i) === v) continue;
    if (i === 0) out.push(bookChange(b.id, { gender: v }));
    else { const g = [...b.genders]; while (g.length <= i) g.push(""); g[0] = b.gender; g[i] = v; out.push(bookChange(b.id, { genders: g })); }
  }
  return out.filter(Boolean);
}
let genderPer = "author"; // "author" = varje författare en gång, "book" = varje bok
// Raderna (kategorier, länder) väljs alltid utifrån författarna, så att vyn har samma rader och höjd
// oavsett om man räknar per författare eller per bok.
function genderHtml(all) {
  const per = authorsOf(all);
  if (!per.size) return "";
  // Organisationer (kön X) har inget kön och räknas inte alls här.
  const pv = [...per.values()].filter((a) => a.g !== "X");
  if (!pv.length) return "";
  // Per bok: en post per bok och författare. En bok med flera författare räknas för var och en (Jämlikhetsanden = en man och en kvinna).
  // Per bok räknas inte texter i samlingar (samlingen är boken); per författare räknas deras författare med.
  const unitsFor = (authors) => genderPer === "author" ? authors : authors.flatMap((a) => a.books.filter((b) => !isPart(b)).map((b) => ({ g: a.g, books: [b] })));
  const tally = (list) => { const t = { K: 0, M: 0, "Ö": 0, U: 0 }; for (const a of list) t[a.g || "U"]++; return t; };
  const row = (label, t) => {
    const sum = t.K + t.M + t["Ö"] + t.U;
    const seg = G_KEYS.map(([k, name]) => t[k] ? `<span class="gs g-${k === "Ö" ? "O" : k}" style="width:${(100 * t[k]) / sum}%" title="${name}: ${t[k]}"></span>` : "").join("");
    return `<div class="g-row"><div class="bl">${esc(label)}</div><div class="g-bar">${seg}</div><div class="bv">${sum ? Math.round((100 * t.K) / sum) : 0} % <small>kvinnor</small></div></div>`;
  };
  const tot = tally(unitsFor(pv));
  let h = `<div class="seg g-toggle"><button data-g="author"${genderPer === "author" ? ' class="on"' : ""}>Per författare</button><button data-g="book"${genderPer === "book" ? ' class="on"' : ""}>Per bok</button></div><div class="g-legend">${G_KEYS.map(([k, name]) => `<span><i class="g-${k === "Ö" ? "O" : k}"></i>${name} ${tot[k]}</span>`).join("")}</div>`;
  h += row("Alla", tot);
  for (const m of META) {
    const l = pv.filter((a) => a.books.some((b) => b.tags.includes(m)));
    if (l.length >= 3) h += row(m, tally(unitsFor(l.map((a) => ({ g: a.g, books: a.books.filter((b) => b.tags.includes(m)) })))));
  }
  const byC = new Map();
  for (const a of pv) for (const c of new Set(a.books.flatMap((b) => b.country))) { if (!byC.has(c)) byC.set(c, []); byC.get(c).push(a); }
  const top = [...byC.entries()].sort((x, y) => y[1].length - x[1].length).slice(0, 8);
  if (top.length) {
    h += `<div class="g-sub muted small">Per land (flest författare)</div>`;
    for (const [c, l] of top) h += row(countryName(c), tally(unitsFor(l.map((a) => ({ g: a.g, books: a.books.filter((b) => b.country.includes(c)) })))));
  }
  return h;
}
// ---------- Min läsning ----------
const sumPages = (l) => l.reduce((n, b) => n + (b.pages || 0), 0);
// Allt en läsare har läst klart: egna, inlånade och återlämnade böcker. Samlingar räknas som en bok, inte per text.
// Återlämnade böcker, utan texterna i en återlämnad samling.
function returnedMain() {
  const cols = new Set(returned.filter((b) => !PART_RE.test(b.title)).map((b) => colKey(b.title)));
  return returned.filter((b) => { const m = b.title.match(PART_RE); return !m || !cols.has(colKey(m[1])); });
}
function readingList(r) {
  return [...books.filter((b) => !isPart(b)), ...returnedMain()].filter((b) => readFor(b, r) === "all");
}
const reading = { tab: "month", who: "", unit: "books", year: 0 };
function readingPopup(title, get) {
  const body = document.createElement("div");
  body.className = "land-pop";
  const l = get();
  if (l.length) renderBookGroups(body, l); else body.innerHTML = `<p class="muted small">Inga böcker.</p>`;
  const d = dialog({ title, body, buttons: [{ label: "Stäng" }], onReveal: () => reopenDialog(d, () => readingPopup(title, get)) });
  return d;
}
function readingDialog() {
  const Y = new Date().getFullYear(), st = reading;
  if (!st.who) st.who = currentReader() || READERS[0];
  if (!st.year) st.year = Y;
  const body = document.createElement("div");
  body.className = "ml";
  const seg = (k, opts) => `<div class="segmented">${opts.map(([v, l]) => `<button type="button" data-k="${k}" data-v="${v}"${st[k] === v ? ' class="on"' : ""}>${esc(l)}</button>`).join("")}</div>`;
  const val = (l) => (st.unit === "pages" ? sumPages(l) : l.length), sv = (n) => n.toLocaleString("sv-SE");
  const small = (n) => (n >= 1000 ? (n / 1000).toFixed(1).replace(".", ",") + "k" : String(n));
  const hits = (r, p) => readingList(r).filter((b) => (b.readOn[r] || "").startsWith(p));
  const draw = () => {
    const per = Object.fromEntries(READERS.map((r) => [r, readingList(r)]));
    const opens = [], open = (title, get) => ` data-open="${opens.push([title, get]) - 1}" role="button" tabindex="0"`;
    let h = `<div class="ml-top">${seg("tab", [["month", "Per månad"], ["years", "Jämför år"]])}</div><div class="ml-top">${st.tab === "month" ? seg("who", READERS.map((r) => [r, r])) : ""}${seg("unit", [["books", "Böcker"], ["pages", "Sidor"]])}</div>`;
    const undated = (rs) => { const n = rs.map((r) => [r, per[r].filter((b) => !b.readOn[r]).length]).filter(([, k]) => k); return n.length ? `<p class="muted small">Lästa utan datum, räknas inte här: ${n.map(([r, k]) => `<span class="ml-link"${open(`Utan läsdatum – ${r}`, () => readingList(r).filter((b) => !b.readOn[r]))}>${esc(r)} ${k}</span>`).join(", ")}.</p>` : ""; };
    if (st.tab === "month") {
      const r = st.who, y = String(st.year), l = per[r].filter((b) => (b.readOn[r] || "").startsWith(y));
      const first = Math.min(Y, ...per[r].map((b) => +(b.readOn[r] || "9999").slice(0, 4)));
      const m = MONTHS.map((_, i) => l.filter((b) => b.readOn[r] === `${y}-${String(i + 1).padStart(2, "0")}`)), max = Math.max(1, ...m.map(val));
      const only = l.filter((b) => b.readOn[r].length === 4).length, bor = l.filter(isBorrowed).length;
      h += `<div class="ml-yr"><button type="button" data-y="-1" aria-label="Föregående år"${st.year <= first ? " disabled" : ""}>‹</button><b>${y}</b><button type="button" data-y="1" aria-label="Nästa år"${st.year >= Y ? " disabled" : ""}>›</button></div>` +
        `<div class="ml-sum"${open(`Läst av ${r} ${y}`, () => hits(r, y))}><div><b>${sv(l.length)}</b>${l.length === 1 ? "bok" : "böcker"}</div><div><b>${sv(sumPages(l))}</b>sidor</div></div>` +
        `<div class="ml-bars">${m.map((x, i) => `<div${x.length ? open(`Läst av ${r}, ${MONTHS[i]} ${y}`, () => hits(r, `${y}-${String(i + 1).padStart(2, "0")}`)) : ""}>${val(x) ? `<b>${small(val(x))}</b><i style="height:${Math.max(3, (100 * val(x)) / max)}px"></i>` : ""}</div>`).join("")}</div>` +
        `<div class="ml-axis">${MONTHS.map((x) => `<span>${x}</span>`).join("")}</div>` +
        (only || bor ? `<p class="muted small">${[only ? `${plural(only)} har bara årtal och syns inte i månaderna.` : "", bor ? `${bor} av böckerna var inlånade.` : ""].filter(Boolean).join(" ")}</p>` : "") + undated([r]);
    } else {
      const years = [...new Set(READERS.flatMap((r) => per[r].map((b) => (b.readOn[r] || "").slice(0, 4))).filter(Boolean))].sort().reverse();
      const of = (r, y) => per[r].filter((b) => (b.readOn[r] || "").startsWith(y)), max = Math.max(1, ...years.flatMap((y) => READERS.map((r) => val(of(r, y)))));
      h += `<div class="ml-leg">${READERS.map((r, i) => `<span class="c${i}"><i></i>${esc(r)}</span>`).join("")}</div>` + (years.length ? years.map((y) => `<div class="ml-cmp"><b>${y}</b><div>${READERS.map((r, i) => { const n = val(of(r, y));
        return `<div class="ml-line c${i}"${n ? open(`Läst av ${r} ${y}`, () => hits(r, y)) : ""}><span class="bt"><i style="width:${n ? Math.max(2, (100 * n) / max) : 0}%"></i></span><span class="n">${sv(n)}</span></div>`; }).join("")}</div></div>`).join("")
        : `<p class="muted small">Inga böcker har läsdatum ännu. Det fylls i när en bok markeras som läst, och går att skriva in på äldre böcker i bokrutan.</p>`) + undated(READERS);
    }
    body.innerHTML = h;
    body.querySelectorAll("[data-k]").forEach((b) => { b.onclick = () => { st[b.dataset.k] = b.dataset.v; draw(); }; });
    body.querySelectorAll("[data-y]").forEach((b) => { b.onclick = () => { st.year += +b.dataset.y; draw(); }; });
    body.querySelectorAll("[data-open]").forEach((el) => { const [t, get] = opens[+el.dataset.open]; el.onclick = () => readingPopup(t, get); el.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); readingPopup(t, get); } }; });
  };
  draw();
  const d = dialog({ title: "Min läsning", body, buttons: [{ label: "Stäng" }], onReveal: () => reopenDialog(d, readingDialog) });
  return d;
}
function renderStats() {
  // Statistiken följer filtren (kategori, läst-status, språk, ursprung, taggar), men inte sökrutan.
  // Inlånade böcker räknas inte som ägda och är inte med i statistiken.
  // all = allt som matchar (även texter i samlingar); sb = statistikens böcker (samlingen räknas, inte dess texter).
  const all = books.filter((b) => !isBorrowed(b) && matches(b, ""));
  const sb = statBooks(all);
  const list = $("list");
  // Scrollpositionen behålls när statistiken ritas om (t.ex. när man ändrar filter).
  const keepY = list.scrollTop;
  list.innerHTML = "";
  const box = document.createElement("div");
  box.className = "stats";
  const n = sb.length, pages = sb.reduce((s, b) => s + (b.pages || 0), 0);
  const read = sb.filter((b) => b.read).length;
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  const fmt = (x) => x.toLocaleString("sv-SE");
  const card = (v, l) => `<div class="card"><div class="v">${v}</div><div class="l">${l}</div></div>`;
  const owned = books.filter((b) => !isBorrowed(b) && !isPart(b)).length;
  // Raden har alltid sin plats (tom när inget filter är valt), så att vyn inte hoppar när man filtrerar.
  const scopeRow = `<div class="scope-row"><p class="stats-scope">${n !== owned ? `Baserat på ${plural(n)} av ${owned} (filtrerat)` : "Alla böcker"}</p><button class="icon-btn${filterCount ? " on" : ""}" id="statsFilter" aria-label="Filter: språk, ursprung och taggar" title="Filter"><svg viewBox="0 0 24 24"><path d="M10,18h4v-2h-4v2zM3,6v2h18V6H3zM6,13h12v-2H6v2z"/></svg>${filterCount ? `<span class="badge">${filterCount}</span>` : ""}</button><button class="icon-btn" id="statsMenu" aria-label="Fler alternativ"><svg viewBox="0 0 24 24"><path d="M12,8c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM12,10c-1.1,0 -2,0.9 -2,2s0.9,2 2,2 2,-0.9 2,-2 -0.9,-2 -2,-2zM12,16c-1.1,0 -2,0.9 -2,2s0.9,2 2,2 2,-0.9 2,-2 -0.9,-2 -2,-2z"/></svg></button></div>`;
  let html = scopeRow + `<div class="cards">${card(fmt(n), "böcker")}${card(fmt(pages), "sidor")}${card(pct(read, n) + " %", "lästa av någon")}${card(fmt(wishes.length), "på önskelistan")}</div>`;
  // Varje stapelrad kan ha en åtgärd (4:e elementet): tryck för att se böckerna i en ny ruta.
  const acts = [];
  const act = (fn) => (fn ? ` data-act="${acts.push(fn) - 1}" role="button" tabindex="0"` : "");
  const listOf = (title, pred) => () => bookListPopup(title, all.filter(pred));
  const listOfB = (title, pred) => () => bookListPopup(title, [...sb.filter(pred), ...all.filter((b) => isPart(b) && pred(b))]);
  const bars = (title, entries, total) => {
    if (!entries.length) return "";
    const max = Math.max(...entries.map((e) => e[1]), 1);
    return `<h3>${esc(title)}</h3>` + entries.map(([k, v, extra, fn, sub]) =>
      `<div class="bar-row${fn ? " clickable" : ""}"${act(fn)}><div class="bl">${esc(k)}${sub ? `<small class="bl-sub">${esc(sub)}</small>` : ""}</div><div class="bt"><div class="bf" style="width:${Math.max(2, (100 * v) / max)}%"></div></div><div class="bv">${fmt(v)}${total ? ` <small>${pct(v, total)} %</small>` : ""}${extra ? ` <small>${esc(extra)}</small>` : ""}</div></div>`).join("");
  };
  // Läsare: lika långa staplar (fasta kolumner). Procent och stapel räknas per sida: lästa sidor (hela lästa böcker +
  // lästa sidor i delvis lästa) av bibliotekets sidor inom filtret; böcker utan sidantal räknas inte.
  // Antal: helt lästa, i parentes helt lästa + delvis lästa (parentesen visas bara om personen har delvis lästa böcker).
  // Samlingar med texter räknas per läsare ur texterna (helt läst = alla texter lästa, annars delvis med texternas sidor).
  // Min läsning räknar all läsning med datum, även inlånade och återlämnade böcker, oberoende av filtren.
  { const me = currentReader() || READERS[0], y = String(new Date().getFullYear()), l = readingList(me).filter((b) => (b.readOn[me] || "").startsWith(y));
    html += `<div class="ml-entry"${act(readingDialog)}><span>Min läsning<small>${l.length ? `${plural(l.length)} i år${sumPages(l) ? ` · ${fmt(sumPages(l))} sidor` : ""}` : "Läst per månad och år"}</small></span><i>›</i></div>`; }
  html += `<h3>Läst per person</h3><div class="readers">` + READERS.map((r) => {
    const cols = sb.filter(isCollection), plain = sb.filter((b) => !isCollection(b));
    const colR = cols.map((c) => [c, colReading(c, r)]).filter(([, x]) => x.any);
    const mineP = plain.filter((b) => (b.readBy || []).includes(r));
    const mineR = [...mineP, ...colR.map(([c]) => c)];
    const rb = [...mineP.filter((b) => !partPages(b, r)), ...colR.filter(([, x]) => x.all).map(([c]) => c)];
    const part = [...mineP.filter((b) => partPages(b, r)), ...colR.filter(([, x]) => !x.all).map(([c]) => c)];
    const colPages = new Map(colR.map(([c, x]) => [c.id, x.pages]));
    const p = rb.reduce((s, b) => s + (colPages.has(b.id) ? colPages.get(b.id) : b.pages || 0), 0) + part.reduce((s, b) => s + (colPages.has(b.id) ? colPages.get(b.id) : partPages(b, r)), 0);
    const pp = pages ? Math.round((100 * p) / pages) : 0;
    return `<div class="rd-row clickable"${act(() => bookListPopup(`Läst av ${r}`, mineR))}><div class="rd-n">${esc(r)}</div>` +
      `<div class="bt"><div class="bf" style="width:${p ? Math.max(2, Math.min(100, (100 * p) / Math.max(1, pages))) : 0}%"></div></div>` +
      `<div class="rd-p">${pp} %</div><div class="rd-b">${fmt(rb.length)}${part.length ? ` (${fmt(rb.length + part.length)})` : ""} lästa</div><div class="rd-s">${fmt(p)} s.</div></div>`;
  }).join("") + `</div>` + (() => {
    const both = sb.filter((b) => READERS.every((r) => readFor(b, r) === "all"));
    return `<p class="muted small rd-both${both.length ? " clickable" : ""}"${both.length ? act(() => bookListPopup("Läst av båda", both)) : ""}>Båda har läst ${plural(both.length)}.</p>`;
  })();
  const count = (fn) => { const m = new Map(); for (const b of sb) for (const k of fn(b)) m.set(k, (m.get(k) || 0) + 1); return [...m.entries()].sort((a, b) => b[1] - a[1] || collator.compare(a[0], b[0])); };
  html += `<h3>Länder</h3><div class="world-host"></div>`;
  const noLand = sb.filter((b) => !(isCollection(b) ? colCountries(b) : b.country).length).length;
  const oRows = originRows(all);
  html += oRows.length
    ? bars("Varifrån böckerna kommer", oRows.map((r) => [r.label, r.k, null, r.open, r.sub]), n) +
      `<p class="muted small">Länder med minst ${Math.round(BIG_SHARE * 100)} % av böckerna visas var för sig, övriga slås ihop till regioner.${noLand ? ` ${plural(noLand)} saknar land.` : ""}</p>`
    : `<h3>Varifrån böckerna kommer</h3><p class="muted small">Inga böcker har land ännu.</p>`;
  html += bars("Kategori", META.map((m) => [m, sb.filter((b) => b.tags.includes(m)).length, null, listOfB(m, (b) => b.tags.includes(m))]).filter((e) => e[1]), n);
  html += bars("Språk", count((b) => [b.language || "Okänt"]).map(([k, v]) => [k, v, null, listOfB(k, (b) => (b.language || "Okänt") === k)]), n);
  // Tidslinjen räknar verk: texterna i samlingar med sina egna år, samlingarna själva inte.
  const works = all.filter((b) => !isCollection(b));
  html += timelineHtml(works);
  { const g = genderHtml(all); if (g) html += `<h3>Författarnas kön</h3><div class="gender-box">${g}</div>`; }
  // Flera författare: boken räknas för var och en av dem.
  const people = (b) => (isAnthology(b) ? [] : personNames(b).map((x) => displayAuthor(x)));
  const topA = count(people).slice(0, 10).map(([k, v]) => [k, v, null, listOfB(k, (b) => people(b).includes(k))]);
  html += bars("Flest böcker av", topA, 0);
  const loans = sb.filter((b) => b.loanTo).length, series = new Set(sb.filter((b) => b.series).map(seriesKey)).size;
  const borrowed = books.filter(isBorrowed).length;
  const partial = sb.filter(isPartial), partialPages = partial.reduce((s, b) => s + b.pagesRead, 0);
  html += `<h3>Övrigt</h3><p class="muted">${plural(loans)} utlånade · ${series} bokserier · ${fmt(Math.round(pages / Math.max(1, sb.filter((b) => b.pages).length)))} sidor i snitt${partial.length ? ` · ${plural(partial.length)} delvis lästa (${fmt(partialPages)} s.)` : ""}${borrowed ? ` · ${plural(borrowed)} inlånade (räknas inte)` : ""}</p>`;
  box.innerHTML = n ? html : scopeRow + `<div class="empty">${books.length ? "Inga böcker matchar filtren." : "Inga böcker ännu."}</div>`;
  list.appendChild(box);
  const host = box.querySelector(".world-host");
  if (host) drawWorldMap(host, all);
  wireTimeline(box, works);
  // Växla per författare/per bok: bara könsdelen ritas om, resten av vyn står still.
  const gBox = box.querySelector(".gender-box");
  if (gBox) gBox.onclick = (e) => {
    const b = e.target.closest(".g-toggle button");
    if (!b || genderPer === b.dataset.g) return;
    genderPer = b.dataset.g;
    const y = list.scrollTop;
    gBox.innerHTML = genderHtml(all);
    list.scrollTop = y;
  };
  const sf = box.querySelector("#statsFilter"); if (sf) sf.onclick = openFilters;
  const sm = box.querySelector("#statsMenu"); if (sm) sm.onclick = toggleMenu;
  box.addEventListener("click", (e) => { const r = e.target.closest("[data-act]"); if (r) acts[Number(r.dataset.act)](); });
  box.addEventListener("keydown", (e) => { const r = e.target.closest("[data-act]"); if (r && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); acts[Number(r.dataset.act)](); } });
  $("selBar").hidden = true;
  list.scrollTop = keepY;
}

// ---------- Världskarta (Statistik) ----------
// Länderna färgas efter antal böcker. Zooma med två fingrar, mushjul eller +/−, dra för att flytta.
// Tryck på ett land för att se antalet och visa böckerna.
let worldPromise = null, mapView = null, mapPick = null;
const loadWorld = () => worldPromise || (worldPromise = fetch("world.json").then((r) => { if (!r.ok) throw new Error("karta"); return r.json(); })
  .catch((e) => { worldPromise = null; throw e; }));
function drawWorldMap(host, all) {
  const counts = new Map();
  for (const [c, k] of countryUnits(all)) counts.set(c, k);
  host.innerHTML = `<div class="map-wrap"><div class="map-msg">Laddar karta …</div></div><div class="map-info"></div>`;
  const wrap = host.querySelector(".map-wrap"), info = host.querySelector(".map-info");
  loadWorld().then((w) => {
    if (!host.isConnected) return;
    const W = w.w, H = w.h, max = Math.max(1, ...counts.values());
    const shade = (n) => Math.round(22 + 78 * Math.log(n + 1) / Math.log(max + 1));
    wrap.innerHTML = `<svg class="world" viewBox="0 0 ${W} ${H}" style="aspect-ratio:${W}/${H}" role="img" aria-label="Världskarta över böckernas länder">` +
      w.c.map(([c, d]) => `<path data-c="${c}" d="${d}"${counts.has(c) ? ` class="has" style="fill:color-mix(in srgb, var(--primary) ${shade(counts.get(c))}%, var(--surface))"` : ""}/>`).join("") +
      `</svg><div class="map-zoom"><button data-z="in" aria-label="Zooma in">+</button><button data-z="out" aria-label="Zooma ut">−</button><button data-z="reset" aria-label="Visa hela världen">⤢</button></div>` +
      `<div class="map-legend"><span>Färre</span>${[1, 0.6, 0.3, 0].map((t) => `<i style="background:color-mix(in srgb, var(--primary) ${Math.round(22 + 78 * (1 - t))}%, var(--surface))"></i>`).join("")}<span>Fler</span></div>`;
    const svg = wrap.querySelector("svg");
    const full = { x: 0, y: 0, w: W, h: H };
    if (!mapView || mapView.W !== W) mapView = { ...full, W };
    const v = mapView;
    const apply = () => {
      v.w = Math.min(W, Math.max(W / 24, v.w)); v.h = v.w * H / W;
      v.x = Math.min(W - v.w, Math.max(0, v.x)); v.y = Math.min(H - v.h, Math.max(0, v.y));
      svg.setAttribute("viewBox", `${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}`);
      svg.classList.toggle("zoomed", v.w < W - 1);
    };
    const toSvg = (cx, cy) => { const r = svg.getBoundingClientRect(); return { x: v.x + ((cx - r.left) / r.width) * v.w, y: v.y + ((cy - r.top) / r.height) * v.h }; };
    const zoomAt = (p, f) => { const nw = Math.min(W, Math.max(W / 24, v.w / f)), k = nw / v.w; v.x = p.x - (p.x - v.x) * k; v.y = p.y - (p.y - v.y) * k; v.w = nw; apply(); };
    const panPx = (dx, dy) => { const r = svg.getBoundingClientRect(); v.x -= (dx / r.width) * v.w; v.y -= (dy / r.height) * v.h; apply(); };
    const showInfo = () => {
      svg.querySelectorAll("path.sel").forEach((p) => p.classList.remove("sel"));
      if (!mapPick) { info.innerHTML = `${counts.size} ${counts.size === 1 ? "land" : "länder"} · tryck på ett land, zooma med två fingrar eller +/−`; return; }
      svg.querySelectorAll(`path[data-c="${mapPick}"]`).forEach((p) => { p.classList.add("sel"); svg.appendChild(p); });
      const k = counts.get(mapPick) || 0;
      info.innerHTML = `<b>${esc(countryName(mapPick))}</b>: ${k ? plural(k) : "inga böcker"} <button class="btn-text small show-land">${books.some((b) => b.country.includes(mapPick)) ? "Visa böckerna" : "Visa tips"}</button>`;
      info.querySelector(".show-land").onclick = () => countryPopup(mapPick);
    };
    apply(); showInfo();
    wrap.querySelector(".map-zoom").onclick = (e) => {
      const z = e.target.closest("button")?.dataset.z;
      if (z === "reset") { Object.assign(v, full); apply(); return; }
      if (z) zoomAt({ x: v.x + v.w / 2, y: v.y + v.h / 2 }, z === "in" ? 1.6 : 1 / 1.6);
    };
    svg.addEventListener("wheel", (e) => { e.preventDefault(); zoomAt(toSvg(e.clientX, e.clientY), e.deltaY < 0 ? 1.25 : 0.8); }, { passive: false });
    svg.addEventListener("dblclick", (e) => { e.preventDefault(); zoomAt(toSvg(e.clientX, e.clientY), 2); });
    const pts = new Map();
    let moved = 0, downC = null;
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    svg.addEventListener("pointerdown", (e) => {
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) { moved = 0; downC = e.target.closest("path")?.dataset.c || null; } else moved = 99;
    });
    svg.addEventListener("pointermove", (e) => {
      const prev = pts.get(e.pointerId);
      if (!prev) return;
      const cur = { x: e.clientX, y: e.clientY };
      if (pts.size === 1) {
        moved += Math.abs(cur.x - prev.x) + Math.abs(cur.y - prev.y);
        pts.set(e.pointerId, cur);
        if (moved > 6) panPx(cur.x - prev.x, cur.y - prev.y);
      } else if (pts.size === 2) {
        const [a0, b0] = [...pts.values()];
        pts.set(e.pointerId, cur);
        const [a1, b1] = [...pts.values()];
        const m0 = mid(a0, b0), m1 = mid(a1, b1), d0 = dist(a0, b0);
        if (d0 > 0) zoomAt(toSvg(m1.x, m1.y), dist(a1, b1) / d0);
        panPx(m1.x - m0.x, m1.y - m0.y);
      }
    });
    const up = (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      tapC = !pts.size && moved <= 6 && e.type === "pointerup" ? (downC || "") : null;
    };
    // Popupen öppnas på click (som kommer efter att fingret lyfts), annars kan telefonens efterföljande
    // klick hamna i den nyss öppnade popupen och trigga en knapp där.
    let tapC = null;
    svg.addEventListener("click", (e) => {
      if (tapC === null) return;
      const c = tapC; tapC = null;
      e.stopPropagation();
      mapPick = c || null; showInfo();
      if (mapPick && !document.querySelector(".land-pop")) countryPopup(mapPick);
    });
    svg.addEventListener("pointerup", up);
    svg.addEventListener("pointercancel", up);
  }).catch(() => { if (host.isConnected) wrap.innerHTML = `<div class="map-msg">Kartan kunde inte laddas. Den behöver internet första gången.</div>`; });
}

// Böcker grupperade per författare (används i popuper från kartan och statistiken).
// Tryck på en författare för författarvyn, på en bok för att öppna den.
function renderBookGroups(body, list, close) {
  const groups = new Map();
  for (const b of sortByAuthor(list)) { const k = groupKey(b); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(b); }
  body.insertAdjacentHTML("beforeend", `<p class="muted small">${plural(list.length)} av ${groups.size} författare</p>`);
  for (const gb of groups.values()) {
    const a = document.createElement("button");
    a.className = "land-author";
    a.innerHTML = `${esc(displayAuthor(gb[0].author) || "Okänd författare")} <small>${gb.length}</small>`;
    a.onclick = () => showTips(gb[0].author.trim());
    body.appendChild(a);
    for (const b of gb) {
      const r = document.createElement("button");
      r.className = "land-book";
      const st = b.read ? "Läst" : isPartial(b) ? "Delvis" : "";
      r.innerHTML = `<span>${esc(b.title || "(utan titel)")}</span>${b.year ? `<small>${b.year}</small>` : ""}${b.returned ? `<small>Återlämnad</small>` : isBorrowed(b) ? `<small>Inlånad</small>` : ""}${st ? `<small class="lb-read">${st}</small>` : ""}`;
      r.onclick = () => editBook(b); // listan ligger kvar under bokrutan
      body.appendChild(r);
    }
  }
}
// Böcker och texter ur samlingar i var sin grupp, så att antalet böcker stämmer med statistiken.
function renderParted(body, list, close, sub = false) {
  const bs = list.filter((b) => !isPart(b)), ps = list.filter(isPart);
  if (!ps.length || (!bs.length && !sub)) { renderBookGroups(body, list, close); return; }
  const h = sub ? "h4" : "h3";
  if (bs.length) { body.insertAdjacentHTML("beforeend", `<${h} class="lp-group">Böcker</${h}>`); renderBookGroups(body, bs, close); }
  body.insertAdjacentHTML("beforeend", `<${h} class="lp-group">Ur samlingar</${h}>`);
  renderBookGroups(body, ps, close);
}
// Böckerna inom filtret först, sedan de utanför filtret under en egen rubrik. Inom varje: Böcker / Ur samlingar.
function renderSplit(body, list, close) {
  const inF = list.filter((b) => matches(b, "")), out = list.filter((b) => !matches(b, ""));
  if (!out.length) { renderParted(body, list, close); return; }
  if (inF.length) { body.insertAdjacentHTML("beforeend", `<h3>Inom filtret</h3>`); renderParted(body, inF, close, true); }
  body.insertAdjacentHTML("beforeend", `<h3>Utanför filtret</h3>`);
  renderParted(body, out, close, true);
}
// Slutförs något i en ruta som ligger direkt ovanpå en meny (Inställningar, Verktyg, Import/Export, Startvy) stängs
// menyerna under också – man är klar. Avbryt, Stäng och bakåt går däremot bara tillbaka ett steg.
function closeMenusBelow(scrim) {
  let prev = scrim && scrim.previousElementSibling;
  while (prev && prev.classList.contains("scrim") && prev.dataset.menu === "1") { const p = prev.previousElementSibling; prev.remove(); prev = p; }
}
// Ersätter en ruta med en nyritad på samma plats i högen, med samma läge i rullningen.
function reopenDialog(dlg, open) {
  const y = dlg.el.querySelector(".body").scrollTop;
  dlg.close();
  const n = open();
  if (n) n.el.querySelector(".body").scrollTop = y;
}
// Lista med böcker (t.ex. "Läst av David"). Ligger kvar under när man öppnar en bok ur den och ritas om om något ändrats.
function bookListPopup(title, list, split = false) {
  const body = document.createElement("div");
  body.className = "land-pop";
  if (list.length) (split ? renderSplit : renderParted)(body, list);
  else body.innerHTML = `<p class="muted small">Inga böcker.</p>`;
  const dlg = dialog({ title, body, buttons: [{ label: "Stäng" }],
    onReveal: () => reopenDialog(dlg, () => bookListPopup(title, list.map((b) => bookById(b.id)).filter(Boolean), split)) });
  return dlg;
}
// Popup för ett land på kartan: författarna och deras böcker, eller tips om vi inte har något därifrån.
// Visar alla böcker från landet i biblioteket, oavsett filter; tips bara om biblioteket saknar böcker därifrån.
function countryPopup(code) {
  const name = countryName(code);
  const list = books.filter((b) => b.country.includes(code));
  const body = document.createElement("div");
  body.className = "land-pop";
  let dlg;
  const tipsBox = document.createElement("div");
  const loadTips = async () => {
    tipsBox.innerHTML = `<h3>Kända författare från ${esc(name)}</h3><div class="progress small"><div class="spinner"></div><span>Hämtar tips från Wikidata …</span></div>`;
    let res = [];
    try { res = await getCountryAuthors(code); } catch (e) { tipsBox.innerHTML = `<p class="muted small">Kunde inte hämta tips just nu. Försök igen senare.</p>`; return; }
    tipsBox.innerHTML = `<h3>Kända författare från ${esc(name)}</h3>`;
    if (!res.length) { tipsBox.insertAdjacentHTML("beforeend", `<p class="muted small">Hittade inga författare från ${esc(name)} på Wikidata.</p>`); return; }
    for (const t of res) {
      const have = books.some((b) => sameAuthor(b.author, t.name)), onWish = !!authorWish(t.name);
      const row = document.createElement("div");
      row.className = "land-tip";
      row.innerHTML = `<button class="lt-name"><b>${esc(t.name)}</b>${t.born ? ` <small>f. ${t.born}</small>` : ""}${t.work ? `<small class="lt-work">${esc(t.work)}</small>` : ""}</button>` +
        (have ? `<span class="gap-on">I biblioteket</span>` : onWish ? `<span class="gap-on">♥ På önskelistan</span>` : `<button class="btn-text small lt-wish">+ Önskelista</button>`);
      row.querySelector(".lt-name").onclick = () => showTips(t.name);
      const wb = row.querySelector(".lt-wish");
      if (wb) wb.onclick = () => { if (addWish({ author: t.name, title: "", kind: "Skönlitteratur" })) { toast(`${t.name} tillagd på önskelistan`); wb.outerHTML = `<span class="gap-on">♥ På önskelistan</span>`; } };
      tipsBox.appendChild(row);
    }
  };
  if (list.length) {
    renderSplit(body, list);
    const more = document.createElement("button");
    more.className = "btn-text small";
    more.textContent = `Fler tips från ${name}`;
    more.onclick = () => { more.remove(); loadTips(); };
    body.append(more, tipsBox);
  } else {
    body.insertAdjacentHTML("beforeend", `<p class="muted small">Ni har inga böcker från ${esc(name)} ännu. Här är några kända författare därifrån.</p>`);
    body.appendChild(tipsBox);
    loadTips();
  }
  dlg = dialog({ title: name, body, onReveal: () => reopenDialog(dlg, () => countryPopup(code)), buttons: list.length ? [{ label: "Visa i listan", action: () => { selectedCountries.clear(); excludedCountries.clear(); selectedCountries.add(code); setMode("library"); } }, { label: "Stäng" }] : [{ label: "Stäng" }] });
  return dlg;
}

// ---------- Påminnelse om säkerhetskopia ----------
const BACKUP_KEY = "bibliotek-backup";
let backupChecked = false;
function checkBackup() {
  if (backupChecked || !books.length) return;
  backupChecked = true;
  let last = 0;
  try { last = Number(localStorage.getItem(BACKUP_KEY)) || 0; if (!last) { localStorage.setItem(BACKUP_KEY, String(Date.now())); return; } } catch (e) { return; }
  if (Date.now() - last < 30 * 864e5) return;
  setTimeout(() => snackbar("Det är över en månad sedan du sparade en säkerhetskopia", "Exportera", () => exportBooks(sortByAuthor(books), true), 12000), 2500);
}

// ---------- Sök och statusfilter ----------
$("search").addEventListener("input", (e) => {
  query = e.target.value.trim();
  $("searchWrap").classList.toggle("has-text", !!e.target.value);
  renderList();
});
$("clearSearch").onclick = () => { $("search").value = ""; query = ""; $("searchWrap").classList.remove("has-text"); renderList(); };

$("filterBtn").onclick = openFilters;
// Olästa/Lästa: välj vems läsning som gäller (vem som helst, David eller Felicia). Valet görs i filterrutan.
function setStatus(s, reader) {
  statusFilter = s; statusReader = s === "all" || s === "partial" ? null : reader;
  renderChips(); renderList();
}
function syncStatusUI() {} // Läst-raden finns inte längre i huvudvyn; filterrutan och filterchipsen ritas om från statusFilter.
const STATUS_LABEL = { all: "Alla", unread: "Olästa", partial: "Delvis", read: "Lästa" };
const statusText = () => STATUS_LABEL[statusFilter] + (statusReader ? " · " + statusReader : "");
function pickStatus(s, done) {
  if (s === "all" || s === "partial") { setStatus(s, null); if (done) done(); return; }
  const verb = s === "read" ? "Lästa av" : "Olästa av";
  choiceDialog(s === "read" ? "Visa lästa" : "Visa olästa",
    [["", s === "read" ? "Lästa av någon" : "Olästa av alla"], ...READERS.map((n) => [n, `${verb} ${n}`])],
    statusFilter === s ? (statusReader || "") : null,
    (k) => { setStatus(s, k || null); if (done) done(); });
}
window.addEventListener("online", () => { if (syncState === "offline") { syncState = "synkar …"; renderList(); } });
window.addEventListener("offline", () => { syncState = "offline"; renderList(); });

// ---------- Offline-stöd och start ----------
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
refreshAll();
startFirebase();
