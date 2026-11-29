(() => {
  // Если у какого-то диктора первым загрузилось парное фото, укажи здесь одиночное:
  // например: volodarsky: "img/volodarsky-2.jpg"
  const MAIN_PHOTO = { kashkin: "img/kashkin-2.jpg" };

  const probe = (src) =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(src);
      img.onerror = () => resolve(null);
      img.src = src;
    });

  async function enhancePortrait() {
    const m = location.hash.match(/^#\/d\/([^/]+)/);
    if (!m) return;
    const id = m[1];
    const portrait = document.querySelector(".person .portrait");
    if (!portrait || portrait.dataset.galleryId === id) return;
    portrait.dataset.galleryId = id;

    const s = (typeof SPEAKERS !== "undefined" ? SPEAKERS : []).find((x) => x.id === id);
    const full = s ? (s.nick ? `${s.name} ${s.surname}` : `${s.surname} ${s.name}`) : id;

    const candidates = [];
    if (MAIN_PHOTO[id]) candidates.push(MAIN_PHOTO[id]);
    if (s?.photo?.src && !candidates.includes(s.photo.src)) candidates.push(s.photo.src);
    [`img/${id}.jpg`, `img/${id}-1.jpg`, `img/${id}-2.jpg`, `img/${id}-3.jpg`].forEach((u) => {
      if (!candidates.includes(u)) candidates.push(u);
    });
    const extraMeta = {};
    (s?.extraPhotos || []).forEach((p) => {
      extraMeta[p.src] = p;
      if (!candidates.includes(p.src)) candidates.push(p.src);
    });

    const loaded = (await Promise.all(candidates.map(probe))).filter(Boolean);
    if (portrait.dataset.galleryId !== id || !portrait.isConnected) return;

    document.querySelectorAll(".person .inline-photo").forEach((el) => el.remove());

    if (!loaded.length) {
      portrait.innerHTML = `<img src="img/placeholder.svg" alt="${full} — фото не найдено">`;
      return;
    }

    const mainSrc = loaded[0];
    const badge = s?.photo?.status === "unverified" && mainSrc === s.photo.src
      ? '<span class="badge warn">Не проверено</span>'
      : "";
    portrait.innerHTML = `<img src="${mainSrc}" alt="${full}">${badge}`;

    const extras = loaded.slice(1);
    if (!extras.length) return;

    const preferredIds = ["s-bio", "s-how", "s-after", "s-voices", "s-quotes", "s-timeline", "s-films"];
    const targets = preferredIds
      .map((sid) => document.getElementById(sid))
      .filter(Boolean);

    if (!targets.length) return;

    extras.forEach((src, i) => {
      const target = targets[Math.min(i, targets.length - 1)];
      const meta = extraMeta[src];
      const fig = document.createElement("figure");
      fig.className = "inline-photo";
      let cap = "";
      if (meta) {
        const parts = [];
        if (meta.caption) parts.push(meta.caption);
        if (meta.credit) parts.push(meta.u ? `<a href="${meta.u}" target="_blank" rel="noopener">${meta.credit}</a>` : meta.credit);
        if (parts.length) cap = `<figcaption>${parts.join(" · ")}</figcaption>`;
      }
      fig.innerHTML = `<img src="${src}" alt="${full}" loading="lazy">${cap}`;
      target.appendChild(fig);
    });
  }

  const main = document.getElementById("main");
  if (main) {
    new MutationObserver(() => enhancePortrait()).observe(main, { childList: true });
  }
  window.addEventListener("hashchange", enhancePortrait);
  window.addEventListener("DOMContentLoaded", enhancePortrait);
  enhancePortrait();
})();
