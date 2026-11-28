(() => {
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
    if (s?.photo?.src) candidates.push(s.photo.src);
    [`img/${id}.jpg`, `img/${id}-1.jpg`, `img/${id}-2.jpg`, `img/${id}-3.jpg`].forEach((u) => {
      if (!candidates.includes(u)) candidates.push(u);
    });

    const loaded = (await Promise.all(candidates.map(probe))).filter(Boolean).slice(0, 4);
    if (portrait.dataset.galleryId !== id || !portrait.isConnected) return;

    if (!loaded.length) {
      portrait.innerHTML = `<img src="img/placeholder.svg" alt="${full} — фото не найдено">`;
      return;
    }

    let idx = 0;
    const render = () => {
      const badge = s?.photo?.status === "unverified" && loaded[idx] === s.photo.src
        ? '<span class="badge warn">Не проверено</span>'
        : "";
      const nav = loaded.length > 1
        ? `<div class="gallery-nav">
            <button type="button" class="g-btn" data-dir="-1" aria-label="Предыдущее фото">‹</button>
            <span class="g-dots">${loaded.map((_, i) => `<i class="${i === idx ? "on" : ""}"></i>`).join("")}</span>
            <button type="button" class="g-btn" data-dir="1" aria-label="Следующее фото">›</button>
          </div>`
        : "";
      portrait.innerHTML = `<img src="${loaded[idx]}" alt="${full}">${badge}${nav}`;
    };

    render();
    portrait.addEventListener("click", (e) => {
      const btn = e.target.closest(".g-btn");
      if (!btn) return;
      idx = (idx + Number(btn.dataset.dir) + loaded.length) % loaded.length;
      render();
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
