// Визитка AMR: amrsys.net/go/amr/ (+ /ar/ /en/ /uz/ /tg/). Для агентств, наклеек, видео и печати.
// Один QR ведёт в бот-помощник AMR. Без JS и без inline-стилей (CSP сайта).
// Запуск: node scripts/gen-go-amr.mjs  (файлы кладутся в public/site/go/amr/)
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import qrcode from "./vendor/qrcode.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BOT = "https://t.me/amr_taxi_bot?start=go";
const GROUP = "https://t.me/amrservic";

function qrSvg(url) {
  const q = qrcode(0, "M");
  q.addData(url);
  q.make();
  const n = q.getModuleCount(), m = 2;
  let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
  return `<svg class="qr" viewBox="0 0 ${n + 2 * m} ${n + 2 * m}" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#0B2A22"/></svg>`;
}

const APPS = [
  { k: "safar", icon: "/assets/icons/safar.webp", url: "https://safar.amrsys.net/" },
  { k: "rooms", icon: "/assets/icons/hostel.webp", url: "https://rooms.amrsys.net/" },
  { k: "market", icon: "/assets/icons/bazar.webp", url: "https://market.amrsys.net/" },
  { k: "service", icon: "/assets/go/service-icon.webp", url: "https://service.amrsys.net/" },
];

const T = {
  ru: {
    title: "AMR - один бот для приезжих в Саудовской Аравии",
    desc: "Такси межгород, жильё, товары и мастера. Напишите боту, что нужно, - он найдёт. Бесплатно, 5 языков.",
    sub: "для приезжих в Саудовской Аравии",
    h1: ["Напишите, что нужно -", "AMR найдёт"],
    lead: "Один бот вместо десятков групп: такси, жильё, товары и мастера. Бесплатно.",
    scan: "Наведите камеру на код",
    open: "Открыть бот AMR",
    openSub: "Telegram · @amr_taxi_bot",
    group: "Группа AMR Service",
    groupSub: "Все объявления в одном месте",
    how: "Как это работает",
    steps: ["Напишите боту обычным текстом: «Нужно такси из Джидды в Мекку завтра» или «Сниму койку в Эр-Рияде».", "Бот сам поймёт, что это, и спросит только недостающее.", "Заявка уходит водителям, хозяевам жилья, продавцам или мастерам - они свяжутся с вами."],
    apps: "Приложения AMR",
    a: { safar: ["Safar", "Такси межгород и до границы"], rooms: ["Rooms", "Койки, комнаты, квартиры"], market: ["Market", "Товары, еда, билеты"], service: ["Service", "Ремонт авто, дома, станков"] },
    biz: "Водителям, хозяевам жилья, продавцам и мастерам: заявки приходят сами. Клиентам всё бесплатно.",
    foot: "Бесплатно · 5 языков",
  },
  ar: {
    title: "AMR - بوت واحد للمقيمين في السعودية",
    desc: "تاكسي بين المدن، سكن، منتجات وفنيون. اكتب للبوت ما تحتاجه وهو يجده. مجاناً، 5 لغات.",
    sub: "للمقيمين والزوار في السعودية",
    h1: ["اكتب ما تحتاجه -", "AMR يجده"],
    lead: "بوت واحد بدلاً من عشرات المجموعات: تاكسي، سكن، منتجات وفنيون. مجاناً.",
    scan: "وجّه الكاميرا إلى الرمز",
    open: "افتح بوت AMR",
    openSub: "تيليجرام · @amr_taxi_bot",
    group: "مجموعة AMR Service",
    groupSub: "كل الإعلانات في مكان واحد",
    how: "كيف يعمل",
    steps: ["اكتب للبوت نصاً عادياً: «أحتاج تاكسي من جدة إلى مكة غداً» أو «أبحث عن سرير في الرياض».", "البوت يفهم الطلب ويسأل فقط عن الناقص.", "يصل الطلب إلى السائقين وأصحاب السكن والبائعين والفنيين - وهم يتواصلون معك."],
    apps: "تطبيقات AMR",
    a: { safar: ["Safar", "تاكسي بين المدن وإلى الحدود"], rooms: ["Rooms", "أسرّة، غرف، شقق"], market: ["Market", "منتجات، طعام، تذاكر"], service: ["Service", "صيانة السيارات والمنازل والمعدات"] },
    biz: "للسائقين وأصحاب السكن والبائعين والفنيين: الطلبات تصلكم تلقائياً. للعملاء كل شيء مجاني.",
    foot: "مجاناً · 5 لغات",
  },
  en: {
    title: "AMR - one bot for expats in Saudi Arabia",
    desc: "Intercity taxi, housing, goods and repair masters. Tell the bot what you need - it finds it. Free, 5 languages.",
    sub: "for expats in Saudi Arabia",
    h1: ["Say what you need -", "AMR finds it"],
    lead: "One bot instead of dozens of groups: taxi, housing, goods and masters. Free.",
    scan: "Point your camera at the code",
    open: "Open the AMR bot",
    openSub: "Telegram · @amr_taxi_bot",
    group: "AMR Service group",
    groupSub: "All listings in one place",
    how: "How it works",
    steps: ["Write to the bot in plain words: \"Need a taxi from Jeddah to Makkah tomorrow\" or \"Looking for a bed in Riyadh\".", "The bot understands and asks only what is missing.", "Your request goes to drivers, hosts, sellers or masters - they contact you."],
    apps: "AMR apps",
    a: { safar: ["Safar", "Intercity taxi and to the border"], rooms: ["Rooms", "Beds, rooms, flats"], market: ["Market", "Goods, food, tickets"], service: ["Service", "Car, home and machine repair"] },
    biz: "Drivers, hosts, sellers and masters: requests come to you. Everything is free for clients.",
    foot: "Free · 5 languages",
  },
  uz: {
    title: "AMR - Saudiya Arabistonidagi musofirlar uchun bitta bot",
    desc: "Shaharlararo taksi, turar joy, mahsulotlar va ustalar. Botga nima kerakligini yozing - u topadi. Bepul, 5 til.",
    sub: "Saudiya Arabistonidagi musofirlar uchun",
    h1: ["Nima kerakligini yozing -", "AMR topadi"],
    lead: "O'nlab guruhlar o'rniga bitta bot: taksi, turar joy, mahsulotlar va ustalar. Bepul.",
    scan: "Kamerani kodga qarating",
    open: "AMR botini ochish",
    openSub: "Telegram · @amr_taxi_bot",
    group: "AMR Service guruhi",
    groupSub: "Barcha e'lonlar bir joyda",
    how: "Qanday ishlaydi",
    steps: ["Botga oddiy matn yozing: «Ertaga Jiddadan Makkaga taksi kerak» yoki «Riyodda joy qidiryapman».", "Bot o'zi tushunadi va faqat yetishmaganini so'raydi.", "So'rov haydovchilar, uy egalari, sotuvchilar yoki ustalarga boradi - ular siz bilan bog'lanadi."],
    apps: "AMR ilovalari",
    a: { safar: ["Safar", "Shaharlararo va chegaragacha taksi"], rooms: ["Rooms", "Joy, xona, kvartira"], market: ["Market", "Mahsulot, ovqat, chiptalar"], service: ["Service", "Avto, uy va dastgoh ta'miri"] },
    biz: "Haydovchilar, uy egalari, sotuvchilar va ustalar: so'rovlar o'zi keladi. Mijozlar uchun hammasi bepul.",
    foot: "Bepul · 5 til",
  },
  tg: {
    title: "AMR - як бот барои муҳоҷирон дар Арабистони Саудӣ",
    desc: "Таксии байнишаҳрӣ, манзил, мол ва устоҳо. Ба бот нависед, ки чӣ лозим - ӯ меёбад. Ройгон, 5 забон.",
    sub: "барои муҳоҷирон дар Арабистони Саудӣ",
    h1: ["Нависед, ки чӣ лозим -", "AMR меёбад"],
    lead: "Як бот ба ҷои даҳҳо гурӯҳ: такси, манзил, мол ва устоҳо. Ройгон.",
    scan: "Камераро ба код равона кунед",
    open: "Боти AMR-ро кушодан",
    openSub: "Telegram · @amr_taxi_bot",
    group: "Гурӯҳи AMR Service",
    groupSub: "Ҳамаи эълонҳо дар як ҷо",
    how: "Чӣ тавр кор мекунад",
    steps: ["Ба бот матни оддӣ нависед: «Пагоҳ аз Ҷидда ба Макка такси лозим» ё «Дар Риёз ҷой меҷӯям».", "Бот худаш мефаҳмад ва танҳо камбудиро мепурсад.", "Дархост ба ронандагон, соҳибони манзил, фурӯшандагон ё устоҳо меравад - онҳо бо шумо тамос мегиранд."],
    apps: "Барномаҳои AMR",
    a: { safar: ["Safar", "Таксии байнишаҳрӣ ва то сарҳад"], rooms: ["Rooms", "Ҷой, ҳуҷра, хона"], market: ["Market", "Мол, хӯрок, чиптаҳо"], service: ["Service", "Таъмири мошин, хона ва дастгоҳ"] },
    biz: "Ронандагон, соҳибони манзил, фурӯшандагон ва устоҳо: дархостҳо худашон меоянд. Барои мизоҷон ҳама ройгон.",
    foot: "Ройгон · 5 забон",
  },
};

const LANGS = ["ru", "ar", "en", "uz", "tg"];
const path = (l) => (l === "ru" ? "/go/amr/" : `/go/amr/${l}/`);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const qr = qrSvg(BOT);

for (const l of LANGS) {
  const t = T[l];
  const url = `https://amrsys.net${path(l)}`;
  const html = `<!doctype html>
<html lang="${l}"${l === "ar" ? ' dir="rtl"' : ""}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(t.title)}</title><meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${url}">
${LANGS.map((x) => `<link rel="alternate" hreflang="${x}" href="https://amrsys.net${path(x)}">`).join("")}
<meta property="og:type" content="website"><meta property="og:site_name" content="AMR Systems">
<meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.desc)}"><meta property="og:url" content="${url}">
<meta name="theme-color" content="#0E3B2E"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/go/amr.css"></head>
<body><main>
<nav class="lang">${LANGS.map((x) => `<a href="${path(x)}"${x === l ? ' aria-current="page"' : ""}>${x.toUpperCase()}</a>`).join("")}</nav>
<header class="hd"><span class="mono" aria-hidden="true">AMR</span><div><b>AMR</b><span>${esc(t.sub)}</span></div></header>
<h1>${esc(t.h1[0])}<br><em>${esc(t.h1[1])}</em></h1>
<p class="lead">${esc(t.lead)}</p>
<section class="card qrcard"><a href="${BOT}" class="qrlink">${qr}</a><p class="scan">${esc(t.scan)}</p></section>
<div class="btns">
<a class="btn main" href="${BOT}"><span>${esc(t.open)}<small dir="ltr">${esc(t.openSub)}</small></span></a>
<a class="btn" href="${GROUP}"><span>${esc(t.group)}<small>${esc(t.groupSub)}</small></span></a>
</div>
<h2>${esc(t.how)}</h2>
<ol class="steps">${t.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
<h2>${esc(t.apps)}</h2>
<div class="apps">${APPS.map((a) => `<a href="${a.url}"><img src="${a.icon}" alt="" width="44" height="44" loading="lazy"><span><b>${esc(t.a[a.k][0])}</b><small>${esc(t.a[a.k][1])}</small></span></a>`).join("")}</div>
<p class="biz">${esc(t.biz)}</p>
<footer>${esc(t.foot)} · <a href="https://amrsys.net/">amrsys.net</a></footer>
</main></body></html>
`;
  const file = join(ROOT, "public/site", path(l), "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}
console.log("go/amr: ok");
