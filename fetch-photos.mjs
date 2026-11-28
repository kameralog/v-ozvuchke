import fs from "node:fs/promises";
import path from "node:path";

const SPEAKERS = [
  { id: "volodarsky", wiki: "Володарский,_Леонид_Вениаминович", queries: ['"Леонид Володарский" переводчик', '"Леонид Володарский" kino-teatr OR 24smi OR kinopoisk'] },
  { id: "gavrilov",   wiki: "Гаврилов,_Андрей_Юрьевич",          queries: ['"Андрей Гаврилов" переводчик', '"Андрей Гаврилов" переводчик kino-teatr OR 24smi OR dzen'] },
  { id: "gorchakov",  wiki: "Горчаков,_Василий_Овидиевич",       queries: ['"Василий Горчаков" переводчик', '"Василий Горчаков" kino-teatr OR stuki-druki OR 24smi'] },
  { id: "dolsky",     wiki: null,                                queries: ['"Андрей Дольский" переводчик', '"Андрей Дольский" переводчик dzen OR pikabu OR vk'] },
  { id: "dokhalov",   wiki: null,                                queries: ['"Вартан Дохалов" переводчик', '"Вартан Дохалов" фото'] },
  { id: "zhivov",     wiki: "Живов,_Юрий_Викторович",            queries: ['"Юрий Живов" переводчик', '"Юрий Живов" переводчик 24smi OR kino-teatr OR dzen'] },
  { id: "kartsev",    wiki: null,                                queries: ['"Пётр Карцев" переводчик', '"Петр Карцев" переводчик фото'] },
  { id: "kashkin",    wiki: null,                                queries: ['"Александр Кашкин" переводчик', '"Александр Кашкин" Первомайский переводчик'] },
  { id: "kuznetsov",  wiki: null,                                queries: ['"Сергей Кузнецов" переводчик Лыткаринский', '"Сергей Кузнецов" переводчик VHS'] },
  { id: "libergal",   wiki: "Либергал,_Григорий_Александрович",  queries: ['"Григорий Либергал" переводчик', '"Григорий Либергал" kino-teatr OR kinopoisk'] },
  { id: "mikhalev",   wiki: "Михалёв,_Алексей_Михайлович",       queries: ['"Алексей Михалёв" переводчик', '"Алексей Михалев" переводчик kino-teatr OR 24smi OR dzen'] },
  { id: "sanaev",     wiki: "Санаев,_Павел_Владимирович",        queries: ['"Павел Санаев" фото', '"Павел Санаев" kino-teatr OR 24smi OR kinopoisk'] },
  { id: "serbin",     wiki: null,                                queries: ['"Юрий Сербин" переводчик', '"Юрий Сербин" переводчик фото OR dzen OR pikabu'] },
  { id: "tovbin",     wiki: null,                                queries: ['"Юрий Товбин" переводчик', '"Юрий Товбин" переводчик kinopoisk OR dzen'] },
  { id: "vizgunov",   wiki: null,                                queries: ['"Сергей Визгунов" переводчик', '"Сергей Визгунов" переводчик фото OR hkcinema'] },
  { id: "shteyn",     wiki: null,                                queries: ['"Владимир Штейн" переводчик VHS', '"Владимир Сергеевич Штейн" переводчик'] },
];

const PLACEHOLDERS = ["govorun"];
const MAX_PER_SPEAKER = 6;

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const PLACEHOLDER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
  <rect width="400" height="500" fill="#1a1917"/>
  <rect x="70" y="175" width="260" height="150" rx="12" fill="none" stroke="#efe9dc" stroke-width="5" opacity="0.65"/>
  <circle cx="150" cy="250" r="28" fill="none" stroke="#efe9dc" stroke-width="5" opacity="0.65"/>
  <circle cx="250" cy="250" r="28" fill="none" stroke="#efe9dc" stroke-width="5" opacity="0.65"/>
  <line x1="150" y1="250" x2="250" y2="250" stroke="#efe9dc" stroke-width="4" opacity="0.45"/>
  <text x="200" y="375" text-anchor="middle" fill="#efe9dc" opacity="0.55" font-family="sans-serif" font-size="14" letter-spacing="2">ФОТО НЕ НАЙДЕНО</text>
</svg>`;

async function getWikiImage(title) {
  if (!title) return [];
  try {
    const url = `https://ru.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
    const res = await fetch(url, { headers: { "User-Agent": "v-ozvuchke-bot/1.0" } });
    if (!res.ok) return [];
    const data = await res.json();
    const img = data?.originalimage?.source || data?.thumbnail?.source;
    return img ? [{ url: img, from: `https://ru.wikipedia.org/wiki/${encodeURIComponent(title)}` }] : [];
  } catch {
    return [];
  }
}

async function searchYandexImages(query) {
  const url = `https://yandex.ru/images/search?text=${encodeURIComponent(query)}`;
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": UA,
        "Accept-Language": "ru-RU,ru;q=0.9",
      },
    });
    if (!res.ok) return [];
    const html = await res.text();
    const results = [];
    const seen = new Set();

    const regex = /"origin":\{"w":\d+,"h":\d+,"url":"(https?:\/\/[^"]+)"\}/g;
    let m;
    while ((m = regex.exec(html)) !== null) {
      const imgUrl = m[1].replace(/\\u002F/gi, "/").replace(/\\\//g, "/");
      if (seen.has(imgUrl)) continue;
      if (/\.(svg|gif|ico)(\?|$)/i.test(imgUrl)) continue;
      seen.add(imgUrl);
      results.push({ url: imgUrl, from: imgUrl });
      if (results.length >= 8) break;
    }
    return results;
  } catch {
    return [];
  }
}

async function searchBingImages(query) {
  const url = `https://www.bing.com/images/search?q=${encodeURIComponent(query)}&form=HDRSC2&first=1`;
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": UA,
        "Accept-Language": "ru-RU,ru;q=0.9,en;q=0.8",
      },
    });
    if (!res.ok) return [];
    const html = await res.text();
    const results = [];
    const seen = new Set();

    const regex = /murl(?:&quot;|"):\s*(?:&quot;|")(https?:\/\/[^"&]+)(?:&quot;|")/g;
    let m;
    while ((m = regex.exec(html)) !== null) {
      const imgUrl = m[1].replace(/\\u002f/g, "/").replace(/\\\//g, "/");
      if (seen.has(imgUrl)) continue;
      if (/\.(svg|gif|ico)(\?|$)/i.test(imgUrl)) continue;
      if (/logo|icon|avatar|emoji|banner|placeholder/i.test(imgUrl)) continue;
      seen.add(imgUrl);
      results.push({ url: imgUrl, from: imgUrl });
      if (results.length >= 10) break;
    }
    return results;
  } catch {
    return [];
  }
}

async function downloadImage(url, destBase) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, "Accept": "image/*,*/*;q=0.8" },
      redirect: "follow",
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "";
    if (!ct.startsWith("image/")) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 15_000 || buf.length > 8_000_000) return null;
    const ext = ct.includes("png") ? "png" : ct.includes("webp") ? "webp" : "jpg";
    const file = `${destBase}.${ext}`;
    await fs.writeFile(file, buf);
    return file;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  await fs.rm("img/candidates", { recursive: true, force: true });
  await fs.mkdir("img/candidates", { recursive: true });
  await fs.writeFile("img/placeholder.svg", PLACEHOLDER_SVG, "utf8");

  const report = [];

  for (const sp of SPEAKERS) {
    const dir = path.join("img/candidates", sp.id);
    await fs.mkdir(dir, { recursive: true });

    const pool = [];
    const seenUrls = new Set();
    const addCandidate = (c) => {
      if (!seenUrls.has(c.url)) {
        seenUrls.add(c.url);
        pool.push(c);
      }
    };

    for (const c of await getWikiImage(sp.wiki)) addCandidate(c);
    for (const c of await searchYandexImages(sp.queries[0])) addCandidate(c);
    for (const q of sp.queries) {
      for (const c of await searchBingImages(q)) addCandidate(c);
    }

    const saved = [];
    let idx = 1;
    for (const c of pool) {
      if (saved.length >= MAX_PER_SPEAKER) break;
      const f = await downloadImage(c.url, path.join(dir, `${sp.id}-${idx}`));
      if (f) {
        saved.push({ file: f, from: c.from });
        idx++;
      }
    }

    report.push({ id: sp.id, saved });
    console.log(`${sp.id}: найдено ${pool.length}, скачано ${saved.length}`);
  }

  const cardsHtml = report.map(({ id, saved }) => `
    <section>
      <h2>${id} (${saved.length})</h2>
      <div class="grid">
        ${saved.map(s => `<figure><img src="../../${s.file}"><figcaption>${path.basename(s.file)}<br><a href="${s.from}" target="_blank">источник</a></figcaption></figure>`).join("") || "<p>Не найдено — ставим заглушку.</p>"}
      </div>
    </section>`).join("\n");

  const html = `<!doctype html><meta charset="utf-8"><title>Отбор фото v2</title>
  <style>body{font-family:system-ui;background:#141413;color:#eee;padding:24px}.grid{display:flex;gap:16px;flex-wrap:wrap}figure{margin:0;width:220px}img{width:220px;height:260px;object-fit:cover;border-radius:6px;background:#222}figcaption{font-size:12px;color:#aaa;margin-top:6px;word-break:break-all}a{color:#9ec5fe}</style>
  <h1>Кандидаты для v-ozvuchke (Яндекс + Bing + Википедия + российские сайты)</h1>
  <p>Заглушка (img/placeholder.svg): ${PLACEHOLDERS.join(", ")}</p>
  ${cardsHtml}`;

  await fs.writeFile("img/candidates/review.html", html, "utf8");
  console.log("Готово.");
}

main();
