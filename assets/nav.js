/* Gabwasseo (가봤어) — shared site data + side list of record pages.
   Edit the three settings below to update every page at once. */
(function(){
"use strict";

// Light / dark choice, applied before the page paints. No saved choice = follow the device.
function themeNow(){ try { var v = localStorage.getItem("kfn-theme"); return (v==="light"||v==="dark") ? v : "auto"; } catch(_) { return "auto"; } }
function applyTheme(v){
  if (v==="light"||v==="dark") document.documentElement.setAttribute("data-theme", v);
  else document.documentElement.removeAttribute("data-theme");
}
applyTheme(themeNow());

// ===== Site settings (edit here) =====
// Google Form link for "Suggest a place". Leave "" to hide the buttons.
var FORM_URL = "https://forms.gle/c4ezvCtmE1T5Ec9X9";
// Pages already recorded. url is relative to the site root.
var PLACES = [
  {id:"gyeongbokgung", url:"gyeongbokgung/",
   name:{ko:"경복궁",en:"Gyeongbokgung Palace",zh:"景福宫",ja:"景福宮",ar:"قصر غيونغبوكغونغ",fa:"کاخ گیونگبوک‌گونگ",tr:"Gyeongbokgung Sarayı"},
   city:{ko:"서울 · 종로구",en:"Seoul · Jongno",zh:"首尔 · 钟路区",ja:"ソウル・鍾路区",ar:"سيول · جونغنو",fa:"سئول · جونگنو",tr:"Seul · Jongno"}}
];
// Shared guides that every place page links to (shown as their own group in the side list).
var GUIDES = [
  {id:"transit", url:"transit/",
   name:{ko:"서울 교통 처음 이용하기",en:"Getting around Seoul",zh:"首尔交通入门",ja:"ソウルの交通ガイド",ar:"التنقل في سيول",fa:"رفت‌وآمد در سئول",tr:"Seul'de ulaşım"},
   sub:{ko:"교통카드 · 방면 표지 · 출구 · 버스",en:"Cards · signs · exits · buses",zh:"交通卡 · 方向标志 · 出口 · 公交",ja:"交通カード・方面表示・出口・バス",ar:"البطاقات · اللافتات · المخارج · الحافلات",fa:"کارت · تابلوها · خروجی‌ها · اتوبوس",tr:"Kartlar · tabelalar · çıkışlar · otobüs"}}
];
// Places visitors asked for that are not checked yet, e.g. {ko:"창덕궁 후원", en:"Changdeokgung Secret Garden"}
// Posts marked "Next to visit" on the board are added to this list automatically.
var REQUESTS = [];
// Visit counter: a separate free Firebase project (kept apart from the board so it can never use up the board's quota).
// Leave project "" to switch counting off. The number appears on pages only once it reaches SHOW_AT.
var COUNTER = {project:"kfn-counter", key:"AIzaSyBs6U9DUu7v7CFMdtHh0deyfq4tvY4GIBk", SHOW_AT:1000};
// =====================================


var L = {
  ko:{basics:"공통 안내",transit:"서울 교통 처음 이용하기",visits:"누적 방문 {n}",copy:"글과 사진은 허락 없이 가져다 쓸 수 없어요.",theme:"화면",auto:"자동",light:"밝게",dark:"어둡게",privacy:"개인정보 처리방침",site:"가봤어",home:"처음 화면",done:"기록한 곳",next:"다음에 가 볼 곳",none:"아직 요청이 없어요",ask:"궁금한 곳 알려 주기",menu:"목록",close:"닫기"},
  en:{basics:"Travel basics",transit:"Getting around Seoul",visits:"Total visits: {n}",copy:"Text and photos may not be reused without permission.",theme:"Theme",auto:"Auto",light:"Light",dark:"Dark",privacy:"Privacy policy",site:"Gabwasseo",home:"Home",done:"Places so far",next:"Next to visit",none:"No requests yet",ask:"Suggest a place",menu:"Menu",close:"Close"},
  zh:{basics:"通用指南",transit:"首尔交通入门",visits:"累计访问 {n}",copy:"未经许可，请勿转载本站文字和照片。",theme:"显示",auto:"自动",light:"浅色",dark:"深色",privacy:"隐私政策",site:"Gabwasseo",home:"首页",done:"已记录的地方",next:"下一个要去的地方",none:"还没有请求",ask:"推荐一个地方",menu:"目录",close:"关闭"},
  ja:{basics:"共通ガイド",transit:"ソウルの交通ガイド",visits:"累計訪問数 {n}",copy:"文章と写真の無断転載はご遠慮ください。",theme:"表示",auto:"自動",light:"ライト",dark:"ダーク",privacy:"プライバシーポリシー",site:"Gabwasseo",home:"トップ",done:"記録した場所",next:"次に行く場所",none:"まだリクエストはありません",ask:"気になる場所を教える",menu:"メニュー",close:"閉じる"},
  ar:{basics:"معلومات أساسية",transit:"التنقل في سيول",visits:"إجمالي الزيارات: {n}",copy:"لا يجوز إعادة استخدام النصوص والصور دون إذن.",theme:"المظهر",auto:"تلقائي",light:"فاتح",dark:"داكن",privacy:"سياسة الخصوصية",site:"Gabwasseo",home:"الرئيسية",done:"الأماكن حتى الآن",next:"الوجهة التالية",none:"لا توجد طلبات بعد",ask:"اقترح مكاناً",menu:"القائمة",close:"إغلاق"},
  fa:{basics:"راهنمای عمومی",transit:"رفت‌وآمد در سئول",visits:"مجموع بازدیدها: {n}",copy:"استفاده از متن‌ها و عکس‌ها بدون اجازه مجاز نیست.",theme:"نمایش",auto:"خودکار",light:"روشن",dark:"تیره",privacy:"سیاست حفظ حریم خصوصی",site:"Gabwasseo",home:"صفحه اصلی",done:"جاهای ثبت‌شده",next:"مقصد بعدی",none:"هنوز درخواستی نیست",ask:"پیشنهاد یک مکان",menu:"فهرست",close:"بستن"},
  tr:{basics:"Temel bilgiler",transit:"Seul'de ulaşım",visits:"Toplam ziyaret: {n}",copy:"Metinler ve fotoğraflar izinsiz kullanılamaz.",theme:"Görünüm",auto:"Otomatik",light:"Açık",dark:"Koyu",privacy:"Gizlilik politikası",site:"Gabwasseo",home:"Ana sayfa",done:"Şimdiye kadarki yerler",next:"Sıradaki yer",none:"Henüz istek yok",ask:"Bir yer önerin",menu:"Menü",close:"Kapat"}
};

var me = document.currentScript;
var ROOT = (me && me.getAttribute("data-root")) || "";
var BASEPAD = (me && me.getAttribute("data-base-pad")) || "0px";
// Language address (/ja/, /ja/gyeongbokgung/ …): home and place links keep that language.
var PLANG = (me && me.getAttribute("data-lang")) || "";
var LROOT = ROOT + (PLANG ? PLANG + "/" : "");
// SUGGEST: the on-site board page. FORM_URL stays as the no-sign-in fallback.
window.KFN = {FORM_URL:FORM_URL, SUGGEST:ROOT + "suggest/", PLACES:PLACES, GUIDES:GUIDES, REQUESTS:REQUESTS};

// "Next to visit": posts the site owner marked on the board (status approved + next true).
// Read-only public query through the Firestore REST API, cached for 3 minutes per tab.
var FS_URL = "https://firestore.googleapis.com/v1/projects/korea-field-notes/databases/(default)/documents:runQuery?key=AIzaSyAAhJEtT8MwevKzLNc00lpMY24AR7OVZ4E";
function addRequests(list){
  var seen = {};
  REQUESTS.forEach(function(r){ seen[String(r.text||r.ko||r.en||"").trim().toLowerCase()] = 1; });
  list.forEach(function(name){
    var k = String(name||"").trim(); if (!k || seen[k.toLowerCase()]) return;
    seen[k.toLowerCase()] = 1; REQUESTS.push({text:k});
  });
  try { document.dispatchEvent(new CustomEvent("kfn:requests")); } catch(_) {}
}
function loadNext(){
  try {
    var c = JSON.parse(sessionStorage.getItem("kfn-next") || "null");
    if (c && Date.now() - c.t < 180000) { addRequests(c.v); return; }
  } catch(_) {}
  if (!window.fetch) return;
  var f = function(path, v){ return {fieldFilter:{field:{fieldPath:path}, op:"EQUAL", value:v}}; };
  fetch(FS_URL, {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({structuredQuery:{
    from:[{collectionId:"requests"}],
    where:{compositeFilter:{op:"AND", filters:[f("status",{stringValue:"approved"}), f("next",{booleanValue:true})]}},
    select:{fields:[{fieldPath:"place"},{fieldPath:"createdAt"}]}, limit:30}})})
  .then(function(r){ return r.ok ? r.json() : []; })
  .then(function(rows){
    var docs = (rows||[]).filter(function(x){ return x.document; }).map(function(x){ return x.document.fields || {}; });
    docs.sort(function(a,b){ return String((b.createdAt||{}).timestampValue||"").localeCompare(String((a.createdAt||{}).timestampValue||"")); });
    var v = docs.map(function(d){ return (d.place||{}).stringValue || ""; }).filter(Boolean);
    try { sessionStorage.setItem("kfn-next", JSON.stringify({t:Date.now(), v:v})); } catch(_) {}
    addRequests(v);
  })
  .catch(function(){});
}
loadNext();

// Visit counter. One visit per browser per day (Korea time): reloads and extra pages add nothing.
// Only a number goes to the counter project: no IP, no ID, no cookie.
var visits = null;
function kstDay(){ return new Date(Date.now() + 9*3600000).toISOString().slice(0,10); }
function setVisits(n){
  n = Number(n); if (!(n >= 0)) return;
  visits = n;
  try { localStorage.setItem("kfn-visits", JSON.stringify({n:n, t:Date.now()})); } catch(_) {}
  try { document.dispatchEvent(new CustomEvent("kfn:visits")); } catch(_) {}
}
// Source names for the owner's stats page. Checked in order, so more specific names come first.
var SOURCES = [["gemini","gemini"],["chatgpt","chatgpt"],["openai","chatgpt"],["perplexity","perplexity"],["claude","claude"],["copilot","copilot"],
  ["google","google"],["naver","naver"],["daum","daum"],["kakao","kakao"],["bing","bing"],["yahoo","yahoo"],["duckduckgo","duckduckgo"],
  ["baidu","baidu"],["yandex","yandex"],["ecosia","ecosia"],["facebook","facebook"],["fb","facebook"],["instagram","instagram"],["threads","threads"],
  ["twitter","x"],["x","x"],["reddit","reddit"],["youtube","youtube"],["tiktok","tiktok"],["pinterest","pinterest"],["line","line"],
  ["tripadvisor","tripadvisor"],["github","github"]];
function visitSource(){
  var r = "", h = "";
  try { r = document.referrer || ""; } catch(_) {}
  if (!r) return "direct";
  try { h = new URL(r).hostname.toLowerCase(); } catch(_) { return "other"; }
  if (!h) return "other";
  if (h === location.hostname) return "internal";
  h = h.replace(/^(www|m|l|lm)\./, "");
  var parts = h.split(".");
  if (h === "t.co") return "x";
  for (var i = 0; i < SOURCES.length; i++) {
    if (SOURCES[i][0].length < 3 && parts[0] !== SOURCES[i][0]) continue;   // short names (x, t, fb) only as the first part
    if (parts.indexOf(SOURCES[i][0]) >= 0) return SOURCES[i][1];
  }
  return /^[a-z0-9][a-z0-9.-]{0,59}$/.test(h) && h.indexOf(".") > 0 ? h : "other";
}
// The owner's own devices (the stats page sets this flag after the owner signs in there) are not counted.
function isOwner(){ try { return localStorage.getItem("kfn-owner") === "1"; } catch(_) { return false; } }
function countVisit(){
  if (!COUNTER.project || !COUNTER.key || !window.fetch) return;
  var docs = "projects/" + COUNTER.project + "/databases/(default)/documents/";
  var api = "https://firestore.googleapis.com/v1/" + docs.slice(0,-1);
  var day = kstDay(), last = null, c = null, own = isOwner();
  try { last = localStorage.getItem("kfn-visit-day"); c = JSON.parse(localStorage.getItem("kfn-visits") || "null"); } catch(_) {}
  if (own) {
    // Owner: never add 1, only read the total (at most every 10 minutes) so the footer number still shows
    if (c && Date.now() - c.t < 600000) { if (c.n >= COUNTER.SHOW_AT) visits = c.n; return; }
    fetch(api + "/stats/total?key=" + COUNTER.key)
    .then(function(r){ return r.ok ? r.json() : null; })
    .then(function(j){ if (j && j.fields && j.fields.n) setVisits(j.fields.n.integerValue); })
    .catch(function(){});
    return;
  }
  if (last !== day) {
    try { localStorage.setItem("kfn-visit-day", day); } catch(_) {}
    // +1 on the running total and on today's tally (the owner sees days in the Firebase console)
    var inc = function(path){ return {update:{name:docs + path, fields:{}}, updateMask:{fieldPaths:[]},
      updateTransforms:[{fieldPath:"n", increment:{integerValue:"1"}}]}; };
    fetch(api + ":commit?key=" + COUNTER.key, {method:"POST", keepalive:true, headers:{"Content-Type":"application/json"},
      body:JSON.stringify({writes:[inc("stats/total"), inc("days/" + day)]})})
    .then(function(r){ return r.ok ? r.json() : null; })
    .then(function(j){ var t = j && j.writeResults && j.writeResults[0] && j.writeResults[0].transformResults; if (t && t[0]) setVisits(t[0].integerValue); })
    .catch(function(){});
    // Where this visit came from (search engine, social app, another site or "direct"): only the site name, never the
    // full address or anything about the visitor. Sent on its own so the total keeps counting even if this is refused.
    var src = visitSource();
    fetch(api + ":commit?key=" + COUNTER.key, {method:"POST", keepalive:true, headers:{"Content-Type":"application/json"},
      body:JSON.stringify({writes:[inc1(docs + "src/" + day + "--" + src)]})}).catch(function(){});
  } else if (c && c.n >= COUNTER.SHOW_AT) {
    // Already counted today: show the saved number, refreshed at most every 10 minutes
    if (Date.now() - c.t < 600000) { visits = c.n; return; }
    fetch(api + "/stats/total?key=" + COUNTER.key)
    .then(function(r){ return r.ok ? r.json() : null; })
    .then(function(j){ if (j && j.fields && j.fields.n) setVisits(j.fields.n.integerValue); })
    .catch(function(){});
  }
}
countVisit();

// Page views: +1 on pages/<page> (running total) and pd/<day>--<page> (that day) once per browser per day per page.
// Sent on its own so the public total keeps counting even if this write is refused.
// Nobody can read these from the site; only the owner sees them in the Firebase console.
function pageKey(){
  var seg = location.pathname.split("/").filter(function(x){ return x && x !== "index.html"; });
  if (seg.length && ["ko","en","zh","ja","ar","fa","tr"].indexOf(seg[0]) >= 0) seg.shift();
  var k = (seg[0] || "home").toLowerCase();
  return /^[a-z0-9-]{1,40}$/.test(k) ? k : "";
}
function inc1(name){ return {update:{name:name, fields:{}}, updateMask:{fieldPaths:[]}, updateTransforms:[{fieldPath:"n", increment:{integerValue:"1"}}]}; }
function countPage(){
  if (!COUNTER.project || !COUNTER.key || !window.fetch || isOwner()) return;
  var k = pageKey(), day = kstDay(), seen = {};
  if (!k) return;
  try { seen = JSON.parse(localStorage.getItem("kfn-page-days") || "{}") || {}; } catch(_) {}
  if (seen[k] === day) return;
  seen[k] = day;
  try { localStorage.setItem("kfn-page-days", JSON.stringify(seen)); } catch(_) {}
  var docs = "projects/" + COUNTER.project + "/databases/(default)/documents/";
  fetch("https://firestore.googleapis.com/v1/" + docs.slice(0,-1) + ":commit?key=" + COUNTER.key, {method:"POST", keepalive:true,
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({writes:[inc1(docs + "pages/" + k), inc1(docs + "pd/" + day + "--" + k)]})}).catch(function(){});
}
countPage();

var css = ""
+ ":root{--kfn-w:248px;--kfn-bg:#ffffff;--kfn-ink:#0a1226;--kfn-muted:#333d52;--kfn-line:#aab4c6;--kfn-accent:#153f96;--kfn-soft:#e6edf9;--kfn-red:#c9361d;--kfn-yellow:#f5b82e}"
+ "@media (prefers-color-scheme: dark){:root:not([data-theme=\"light\"]){--kfn-bg:#121a2a;--kfn-ink:#eef2fa;--kfn-muted:#a3adc2;--kfn-line:#2a3550;--kfn-accent:#7aa2f0;--kfn-soft:#1c2740;--kfn-red:#ff7a5c;--kfn-yellow:#f7c650}}"
+ ":root[data-theme=\"dark\"]{--kfn-bg:#121a2a;--kfn-ink:#eef2fa;--kfn-muted:#a3adc2;--kfn-line:#2a3550;--kfn-accent:#7aa2f0;--kfn-soft:#1c2740;--kfn-red:#ff7a5c;--kfn-yellow:#f7c650}"
+ ".kfn-theme{margin-top:auto;display:flex;flex-direction:column;gap:6px}"
+ ".kfn-theme .kfn-h{margin:0}"
+ ".kfn-seg{display:flex;gap:2px;padding:3px;border-radius:999px;background:var(--kfn-soft)}"
+ ".kfn-seg button{flex:1;font:inherit;font-size:12.5px;font-weight:700;border:0;border-radius:999px;padding:6px 4px;background:transparent;color:var(--kfn-muted);cursor:pointer}"
+ ".kfn-seg button[aria-pressed=\"true\"]{background:var(--kfn-bg);color:var(--kfn-ink);box-shadow:0 1px 3px rgba(0,0,0,.15)}"
+ ".kfn-side{position:fixed;top:0;bottom:0;inset-inline-start:0;width:var(--kfn-w);max-width:86vw;background:var(--kfn-bg);color:var(--kfn-ink);border-inline-end:1px solid var(--kfn-line);"
+ "padding:calc(18px + env(safe-area-inset-top,0px)) 16px calc(18px + env(safe-area-inset-bottom,0px));padding-inline-start:max(16px,env(safe-area-inset-left,0px));"
+ "display:flex;flex-direction:column;gap:18px;overflow-y:auto;z-index:50;font-family:\"Noto Sans KR\",\"Noto Sans Arabic\",system-ui,sans-serif;font-size:14.5px;line-height:1.5}"
+ ".kfn-side a{color:inherit;text-decoration:none}"
+ ".kfn-top{display:flex;justify-content:space-between;align-items:center;gap:8px}"
+ ".kfn-site{font-weight:900;font-size:16px;line-height:1.3}"
+ ".kfn-logo{font-family:\"Gaegu\",\"Noto Sans KR\",system-ui,sans-serif!important;font-weight:700!important;letter-spacing:0!important;text-transform:none!important}"
+ ".kfn-side .kfn-site.kfn-logo{font-size:23px;line-height:1.1}"
+ ".kfn-close{font:inherit;font-size:13px;border:1px solid var(--kfn-line);background:transparent;color:var(--kfn-ink);border-radius:999px;padding:4px 10px;cursor:pointer}"
+ ".kfn-h{font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--kfn-muted);margin:0 0 6px}"
+ ".kfn-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}"
+ ".kfn-list a{display:flex;flex-direction:column;padding:8px 10px;border-radius:10px}"
+ ".kfn-list a:hover{background:var(--kfn-soft)}"
+ ".kfn-list a[aria-current=page]{background:var(--kfn-soft);color:var(--kfn-accent);font-weight:700;box-shadow:inset 3px 0 0 var(--kfn-accent)}"
+ "[dir=rtl] .kfn-list a[aria-current=page]{box-shadow:inset -3px 0 0 var(--kfn-accent)}"
+ ".kfn-list small{font-size:12px;color:var(--kfn-muted);font-weight:400}"
+ ".kfn-req{padding:6px 10px;border:1px dashed var(--kfn-line);border-radius:10px;font-size:13.5px;display:flex;justify-content:space-between;gap:8px}"
+ ".kfn-req i{font-style:normal;width:8px;height:8px;border-radius:50%;background:var(--kfn-yellow);align-self:center;flex:none}"
+ "html:lang(ko) body{word-break:keep-all;overflow-wrap:break-word}"
+ "img{-webkit-touch-callout:none;-webkit-user-drag:none;-webkit-user-select:none;user-select:none}"
+ ".kfn-copy{max-width:680px;margin:20px auto 0;padding:0 8px 10px;text-align:center;font-size:12px;line-height:1.5;color:var(--kfn-muted)}"
+ ".kfn-visits{margin:0 auto;padding:0 8px 14px;text-align:center;font-size:12px;color:var(--kfn-muted);font-variant-numeric:tabular-nums}"
+ ".kfn-priv{font-size:12.5px;color:var(--kfn-muted)!important;text-decoration:underline!important}"
+ ".kfn-none{color:var(--kfn-muted);font-size:13.5px;padding:0 10px}"
+ ".kfn-ask{display:block;text-align:center;font-weight:700;color:#fff!important;background:var(--kfn-red);border-radius:999px;padding:10px 14px}"
+ ".kfn-menu{font:inherit;font-weight:700;font-size:13px;display:inline-flex;align-items:center;gap:6px;border:0;border-radius:999px;padding:6px 12px;cursor:pointer;background:#14213d;color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.18)}"
+ ".kfn-menu span{display:inline-block;width:14px;height:2px;background:currentColor;box-shadow:0 -4px 0 currentColor,0 4px 0 currentColor}"
+ ".kfn-shade{position:fixed;inset:0;background:rgba(10,20,45,.45);z-index:49}"
+ ".kfn-side a:focus-visible,.kfn-side button:focus-visible,.kfn-menu:focus-visible{outline:3px solid var(--kfn-yellow);outline-offset:2px}"
+ "@media (max-width:999px){.kfn-side{transform:translateX(-105%);transition:transform .22s ease;box-shadow:0 0 40px rgba(0,0,0,.25)}"
+ "[dir=rtl] .kfn-side{transform:translateX(105%)}"
+ "body.kfn-open .kfn-side{transform:none}"
+ "body:not(.kfn-open) .kfn-shade{display:none}}"
+ "@media (prefers-reduced-motion:reduce){.kfn-side{transition:none}}"
+ "@media (min-width:1000px){body.kfn-on{padding-inline-start:calc(var(--kfn-w) + " + BASEPAD + ")!important}"
+ ".kfn-menu,.kfn-close,.kfn-shade{display:none!important}}";

function langNow(){
  var l = (document.documentElement.lang || "en").toLowerCase().slice(0,2);
  return L[l] ? l : "en";
}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]})}
function here(url){
  var p = location.pathname.replace(/index\.html$/,"");
  return p.slice(-url.length) === url;
}

function build(){
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  // Handwritten logo font (Gaegu) for the site name only: just the letters of "Gabwasseo" and "가봤어" are downloaded (a few KB)
  var lf = document.createElement("link"); lf.rel = "stylesheet";
  lf.href = "https://fonts.googleapis.com/css2?family=Gaegu:wght@700&display=swap&text=" + encodeURIComponent("Gabwasseo\uAC00\uBD24\uC5B4");
  document.head.appendChild(lf);
  var side = document.createElement("nav"); side.className = "kfn-side"; side.id = "kfnSide";
  var shade = document.createElement("div"); shade.className = "kfn-shade";
  document.body.appendChild(shade); document.body.appendChild(side);
  // Copyright line at the end of every page (wording follows the page language).
  var copy = document.createElement("p"); copy.className = "kfn-copy";
  document.body.insertBefore(copy, shade);
  // Total visits, shown under the copyright line once it reaches COUNTER.SHOW_AT
  var vis = document.createElement("p"); vis.className = "kfn-visits"; vis.hidden = true;
  document.body.insertBefore(vis, shade);
  document.body.classList.add("kfn-on");

  var btn = document.createElement("button"); btn.className = "kfn-menu"; btn.type = "button";
  btn.setAttribute("aria-controls","kfnSide"); btn.setAttribute("aria-expanded","false");
  var slot = document.querySelector("[data-kfn-slot]");
  if (slot) slot.appendChild(btn);
  else { btn.style.position="fixed"; btn.style.top="calc(12px + env(safe-area-inset-top,0px))"; btn.style.insetInlineStart="max(12px,env(safe-area-inset-left,0px))"; btn.style.zIndex="48"; document.body.appendChild(btn); }

  function open(){document.body.classList.add("kfn-open");btn.setAttribute("aria-expanded","true");var c=side.querySelector(".kfn-close");if(c)c.focus()}
  function close(){document.body.classList.remove("kfn-open");btn.setAttribute("aria-expanded","false");btn.focus()}
  btn.addEventListener("click",open);
  shade.addEventListener("click",close);
  side.addEventListener("click",function(e){ if(e.target.closest(".kfn-close")) close(); });
  side.addEventListener("click",function(e){
    var b = e.target.closest("[data-kfn-theme]"); if (!b) return;
    var v = b.getAttribute("data-kfn-theme");
    try { if (v==="auto") localStorage.removeItem("kfn-theme"); else localStorage.setItem("kfn-theme", v); } catch(_) {}
    applyTheme(v); render();
  });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&document.body.classList.contains("kfn-open")) close(); });

  function render(){
    var lg = langNow(), t = L[lg];
    btn.innerHTML = "<span aria-hidden=\"true\"></span>" + esc(t.menu);
    var html = "<div class=\"kfn-top\"><a class=\"kfn-site kfn-logo\" href=\"" + LROOT + "\">" + esc(t.site) + "</a><button type=\"button\" class=\"kfn-close\">" + esc(t.close) + "</button></div>";
    html += "<div><ul class=\"kfn-list\"><li><a href=\"" + LROOT + "\"" + (here("/")&&!PLACES.some(function(p){return here(p.url)})&&!here("suggest/")&&!here("privacy/")&&!GUIDES.some(function(g){return here(g.url)})?" aria-current=\"page\"":"") + ">" + esc(t.home) + "</a></li></ul></div>";
    html += "<div><p class=\"kfn-h\">" + esc(t.basics) + "</p><ul class=\"kfn-list\">";
    GUIDES.forEach(function(g){
      html += "<li><a href=\"" + LROOT + g.url + "\"" + (here(g.url)?" aria-current=\"page\"":"") + ">" + esc(g.name[lg]||g.name.en) + "<small>" + esc(g.sub[lg]||g.sub.en) + "</small></a></li>";
    });
    html += "</ul></div>";
    html += "<div><p class=\"kfn-h\">" + esc(t.done) + "</p><ul class=\"kfn-list\">";
    PLACES.forEach(function(p){
      html += "<li><a href=\"" + LROOT + p.url + "\"" + (here(p.url)?" aria-current=\"page\"":"") + ">" + esc(p.name[lg]||p.name.en) + "<small>" + esc(p.city[lg]||p.city.en) + "</small></a></li>";
    });
    html += "</ul></div><div><p class=\"kfn-h\">" + esc(t.next) + "</p>";
    if (!REQUESTS.length) html += "<p class=\"kfn-none\">" + esc(t.none) + "</p>";
    else { html += "<ul class=\"kfn-list\">"; REQUESTS.forEach(function(r){ html += "<li class=\"kfn-req\">" + esc(r[lg]||r.en||r.ko||r.text) + "<i aria-hidden=\"true\"></i></li>"; }); html += "</ul>"; }
    html += "</div>";
    html += "<a class=\"kfn-ask\" href=\"" + ROOT + "suggest/\"" + (here("suggest/")?" aria-current=\"page\"":"") + ">" + esc(t.ask) + "</a>";
    var th = themeNow();
    html += "<div class=\"kfn-theme\"><p class=\"kfn-h\">" + esc(t.theme) + "</p><div class=\"kfn-seg\" role=\"group\" aria-label=\"" + esc(t.theme) + "\">"
      + ["auto","light","dark"].map(function(v){ return "<button type=\"button\" data-kfn-theme=\"" + v + "\" aria-pressed=\"" + (th===v) + "\">" + esc(t[v]) + "</button>"; }).join("")
      + "</div></div>";
    html += "<a class=\"kfn-priv\" href=\"" + ROOT + "privacy/\">" + esc(t.privacy) + "</a>";
    // Shown only on a device where the owner has opened the stats page signed in (the stats page sets this flag).
    if (isOwner()) html += "<a class=\"kfn-priv kfn-own\" href=\"" + ROOT + "stats/\">\ubc29\ubb38 \ud1b5\uacc4 <small>\u00b7 \ub098\ub9cc \ubcf4\uc5ec\uc694</small></a>";
    side.innerHTML = html;
    var y = new Date().getFullYear();
    copy.textContent = "\u00a9 " + (y > 2026 ? "2026\u2013" + y : "2026") + " Gabwasseo. " + t.copy;
    side.setAttribute("aria-label", t.menu);
    var showN = visits !== null && visits >= COUNTER.SHOW_AT;
    vis.hidden = !showN;
    if (showN) { var num; try { num = visits.toLocaleString(lg === "zh" ? "zh-CN" : lg); } catch(_) { num = String(visits); } vis.textContent = t.visits.replace("{n}", num); }
  }
  render();
  document.addEventListener("kfn:requests", render);
  document.addEventListener("kfn:visits", render);
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
}
// Photos: no right-click "Save image", no long-press menu, no drag-and-drop saving.
document.addEventListener("contextmenu", function(e){ if (e.target && e.target.tagName === "IMG") e.preventDefault(); });
document.addEventListener("dragstart", function(e){ if (e.target && e.target.tagName === "IMG") e.preventDefault(); });
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
