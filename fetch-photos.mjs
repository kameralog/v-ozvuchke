import fs from "node:fs/promises";
import path from "node:path";

const SOURCES = {
  volodarsky: [
    { type: "direct", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Leonid_Volodarskiy,_October_2018-2.jpg" },
    { type: "page", url: "https://www.kp.ru/daily/27700/5089651/" },
    { type: "page", url: "https://www.kommersant.ru/doc/6148527" },
  ],
  gavrilov: [
    { type: "direct", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Andrey_Gavrilov.jpg" },
    { type: "page", url: "https://www.svoboda.org/a/24467264.html" },
    { type: "page", url: "https://www.kinopoisk.ru/media/article/4008746/" },
  ],
  libergal: [
    { type: "direct", url: "https://commons.wikimedia.org/wiki/Special:FilePath/%D0%93%D1%80%D0%B8%D0%B3%D0%BE%D1%80%D0%B8%D0%B9_%D0%9B%D0%B8%D0%B1%D0%B5%D1%80%D0%B3%D0%B0%D0%BB.jpg" },
    { type: "page", url: "https://ru.wikipedia.org/wiki/%D0%9B%D0%B8%D0%B1%D0%B5%D1%80%D0%B3%D0%B0%D0%BB,_%D0%93%D1%80%D0%B8%D0%B3%D0%BE%D1%80%D0%B8%D0%B9_%D0%90%D0%BB%D0%B5%D0%BA%D1%81%D0%B0%D0%BD%D0%B4%D1%80%D0%BE%D0%B2%D0%B8%D1%87" },
  ],
  sanaev: [
    { type: "direct", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Pavel_Sanaev1.jpg" },
    { type: "page", url: "https://sverhrazum.livejournal.com/159411.html" },
  ],
  dokhalov: [
    { type: "page", url: "https://pikabu.ru/story/segodnya_den_rozhdeniya_vartana_dokhalova_8841809" },
    { type: "page", url: "https://pikabu.ru/story/luchshie_perevodchiki_yepokhi_videokasset_8683044" },
  ],
  zhivov: [
    { type: "page", url: "https://ru.ruwiki.ru/wiki/%D0%96%D0%B8%D0%B2%D0%BE%D0%B2,_%D0%AE%D1%80%D0%B8%D0%B9_%D0%92%D0%B8%D0%BA%D1%82%D0%BE%D1%80%D0%BE%D0%B2%D0%B8%D1%87" },
    { type: "page", url: "https://pikabu.ru/story/luchshie_perevodchiki_yepokhi_videokasset_8683044" },
  ],
  mikhalev: [
    { type: "page", url: "https://vk.com/@vhscollection-mihalev-aleksei-mihailovich" },
    { type: "page", url: "https://ru.ruwiki.ru/wiki/%D0%9C%D0%B8%D1%85%D0%B0%D0%BB%D1%91%D0%B2,_%D0%90%D0%BB%D0%B5%D0%BA%D1%81%D0%B5%D0%B9_%D0%9C%D0%B8%D1%85%D0%B0%D0%B9%D0%BB%D0%BE%D0%B2%D0%B8%D1%87" },
  ],
  vizgunov: [
    { type: "page", url: "https://hkcinema.ru/translator/29" },
    { type: "page", url: "https://www.golos-za-kadrom.ru/translators/vizgunov" },
    { type: "page", url: "https://vk.com/photo-101128946_377160384" },
  ],
  gorchakov: [
    { type: "page", url: "https://kupigolos.ru/diktory/gorchakov-vasilij" },
    { type: "page", url: "https://stuki-druki.com/authors/gorchakov-vasiliy.php" },
    { type: "page", url: "https://ru.wikipedia.org/wiki/%D0%93%D0%BE%D1%80%D1%87%D0%B0%D0%BA%D0%BE%D0%B2,_%D0%92%D0%B0%D1%81%D0%B8%D0%BB%D0%B8%D0%B9_%D0%9E%D0%B2%D0%B8%D0%B4%D0%B8%D0%B5%D0%B2%D0%B8%D1%87" },
  ],
  dolsky: [
    { type: "page", url: "https://pikabu.ru/story/intervyu_s_andreem_dolskim_klassik_avtorskogo_perevoda_legenda_yepokhi_vhs_5754963" },
    { type: "page", url: "https://nsn.fm/culture/akter-ozvuchki-dolskii-rasskazal-chto-perevel-i-ozvuchil-poryadka-30-tysyach-kinolent" },
    { type: "page", url: "https://vk.ru/club47325811" },
  ],
  kartsev: [
    { type: "page", url: "https://fishki.net/4073802-glavnye-legendy-sinhronnogo-perevoda-90-h.html" },
    { type: "page", url: "https://vk.ru/@kino_maximum-luchshie-perevodchiki-90-h-i-ih-filmy" },
  ],
  serbin: [
    { type: "page", url: "https://vk.com/photo-101128946_377160541" },
    { type: "page", url: "https://vk.ru/yriserbin" },
    { type: "page", url: "http://cyclopaedia.ru/wiki/%D0%A1%D0%B5%D1%80%D0%B1%D0%B8%D0%BD_%D0%AE%D1%80%D0%B8%D0%B9_%D0%92%D0%BB%D0%B0%D0%B4%D0%B8%D0%BC%D0%B8%D1%80%D0%BE%D0%B2%D0%B8%D1%87" },
  ],
  tovbin: [
    { type: "page", url: "https://www.kinopoisk.ru/media/article/4009245/" },
    { type: "page", url: "https://tovbin.ru/docs/tovbins.shtml?p=papa_Micha" },
  ],
};

const PLACEHOLDERS = ["govorun", "kashkin", "kuznetsov", "shteyn"];

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const PLACEHOLDER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
  <rect width="400" height="500" fill="#1a1917"/>
  <rect x="70" y="175" width="260" height="150" rx="12" fill="none" stroke="#efe9dc" stroke-width="5" opacity="0.65"/>
  <circle cx="150" cy="250" r="28" fill="none" stroke="#efe9dc" stroke-width="5" opacity="0.65"/>
  <circle cx="250" cy="250" r="28" fill="none" stroke="#efe9dc" stroke-width="5" opacity="0.65"/>
  <line x1="150" y1="250" x2="250" y2="250" stroke="#efe9dc" stroke-width="4" opacity="0.45"/>
  <text x="200" y="375" text-anchor="middle" fill="#efe9dc" opacity="0.55" font-family="sans-serif" font-size="14" letter-spacing="2">ФОТО НЕ НАЙДЕНО</text>
</svg>`;

function extractImageUrls(html, baseUrl) {
  const urls = new Set();
  const og = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
    || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
  if (og?.[1]) urls.add(new URL(og[1], baseUrl).href);

  const imgRegex = /<img[^>]+(?:src|data-src|data-large-image)=["']([^"']+)["']/gi;
  let m;
  while ((m = imgRegex.exec(html)) !== null) {
    const raw = m[1];
    if (!raw || raw.startsWith("data:")) continue;
    try {
      const abs = new URL(raw, baseUrl).href;
      if (/\.(svg|gif|ico)(\?|$)/i.test(abs)) continue;
      if (/logo|icon|avatar|emoji|banner|pixel|counter|mc\.yandex/i.test(abs)) continue;
      urls.add(abs);
    } catch {}
  }
  return [...urls].slice(0, 4);
}

async function downloadImage(url, destBase) {
  const res = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow" });
  if (!res.ok) return null;
  const ct = res.headers.get("content-type") || "";
  if (!ct.startsWith("image/")) return null;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 12_000) return null;
  const ext = ct.includes("png") ? "png" : ct.includes("webp") ? "webp" : "jpg";
  const file = `${destBase}.${ext}`;
  await fs.writeFile(file, buf);
  return file;
}

async function main() {
  await fs.mkdir("img/candidates", { recursive: true });
  await fs.writeFile("img/placeholder.svg", PLACEHOLDER_SVG, "utf8");

  const report = [];

  for (const [id, entries] of Object.entries(SOURCES)) {
    const dir = path.join("img/candidates", id);
    await fs.mkdir(dir, { recursive: true });
    const saved = [];
    let idx = 1;

    for (const entry of entries) {
      if (saved.length >= 3) break;
      try {
        if (entry.type === "direct") {
          const f = await downloadImage(entry.url, path.join(dir, `${id}-${idx}`));
          if (f) { saved.push({ file: f, from: entry.url }); idx++; }
        } else {
          const res = await fetch(entry.url, { headers: { "User-Agent": UA } });
          if (!res.ok) continue;
          const html = await res.text();
          for (const imgUrl of extractImageUrls(html, entry.url)) {
            if (saved.length >= 3) break;
            const f = await downloadImage(imgUrl, path.join(dir, `${id}-${idx}`));
            if (f) { saved.push({ file: f, from: entry.url }); idx++; }
          }
        }
      } catch (e) {
        console.warn(`[skip] ${id} <- ${entry.url}: ${e.message}`);
      }
    }
    report.push({ id, saved });
    console.log(`${id}: скачано ${saved.length}`);
  }

  const cardsHtml = report.map(({ id, saved }) => `
    <section>
      <h2>${id} (${saved.length})</h2>
      <div class="grid">
        ${saved.map(s => `<figure><img src="../../${s.file}"><figcaption>${path.basename(s.file)}<br><a href="${s.from}" target="_blank">источник</a></figcaption></figure>`).join("") || "<p>Не удалось выкачать автоматически — проверь ссылки вручную.</p>"}
      </div>
    </section>`).join("\n");

  const html = `<!doctype html><meta charset="utf-8"><title>Отбор фото</title>
  <style>body{font-family:system-ui;background:#141413;color:#eee;padding:24px}.grid{display:flex;gap:16px;flex-wrap:wrap}figure{margin:0;width:220px}img{width:220px;height:260px;object-fit:cover;border-radius:6px;background:#222}figcaption{font-size:12px;color:#aaa;margin-top:6px}a{color:#9ec5fe}</style>
  <h1>Кандидаты для v-ozvuchke</h1>
  <p>Заглушки (img/placeholder.svg): ${PLACEHOLDERS.join(", ")}</p>
  ${cardsHtml}`;

  await fs.writeFile("img/candidates/review.html", html, "utf8");
  console.log("Готово. Открой img/candidates/review.html в браузере.");
}

main();
