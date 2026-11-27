(() => {
  const $main = document.getElementById("main");
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const byAlpha = [...SPEAKERS].sort((a, b) => a.surname.localeCompare(b.surname, "ru"));
  const featured = byAlpha.filter((s) => s.featured);
  const BRANDS = [["b-red", "E-180"], ["b-blue", "E-240"], ["b-gold", "E-195"], ["b-silver", "E-180"], ["b-black", "E-240"], ["b-green", "E-180"], ["b-orange", "E-195"]];
  const displayName = (s) => (s.nick ? `${s.name} ${s.surname}` : s.surname);

  const silhouette = `<svg viewBox="0 0 200 220" aria-hidden="true"><path fill="currentColor" d="M100 28c-25 0-42 19-42 45 0 18 8 34 19 43v10c-30 8-55 26-63 58-2 8-3 17-3 36h178c0-19-1-28-3-36-8-32-33-50-63-58v-10c11-9 19-25 19-43 0-26-17-45-42-45z" opacity=".55"/></svg>`;
  const iconSearch = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`;
  const iconPlay = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>`;
  const iconPrev = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>`;
  const iconNext = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>`;

  const setNav = (key) => document.querySelectorAll("[data-nav]").forEach((a) => (a.dataset.nav === key ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));

  // ---------- home ----------
  function spine(s, i) {
    const [cls, mark] = BRANDS[i % BRANDS.length];
    const first = s.nick ? "" : s.name.split(" ")[0];
    const sn = s.nick ? `${s.name} ${s.surname}` : s.surname;
    return `<a class="spine" href="#/d/${s.id}" aria-label="${esc(sn)}${first ? ", " + esc(first) : ""}">
      <div class="brand ${cls}">${mark}</div>
      <div class="label"><span><b class="sn">${esc(sn)}</b>${first ? `<i class="fn">${esc(first)}</i>` : ""}</span></div>
      <div class="foot">${esc(/\d/.test(s.years) ? s.years.replace("р. ", "р.\u00a0") : "—")}</div>
    </a>`;
  }
  function row(s) {
    return `<li class="row"><a href="#/d/${s.id}">
      <span class="who">${esc(displayName(s))}<small>${esc(s.nick ? "прозвище" : s.name)}${s.nickNote ? " · " + esc(s.nickNote) : ""}</small>${s.featured ? '<span class="tag-feat">избранное</span>' : ""}</span>
      <span class="meta">${esc(s.era)} · ${esc(s.langs.join(", "))}</span>
      <span class="years">${esc(s.years)}</span></a></li>`;
  }
  function alphaList(list) {
    if (!list.length) return `<p class="empty">Никого не нашлось.</p>`;
    const groups = {};
    list.forEach((s) => { const l = s.surname[0].toUpperCase(); (groups[l] ||= []).push(s); });
    return Object.keys(groups).map((l) => `<div class="letter-group"><div class="letter" aria-hidden="true">${l}</div><ul class="rows">${groups[l].map(row).join("")}</ul></div>`).join("");
  }
  function home() {
    setNav("home");
    document.title = "В озвучке… — голоса эпохи видеосалонов";
    $main.innerHTML = `
      <section class="wrap hero">
        <p class="eyebrow">Авторский закадровый перевод · 1970–1990-е</p>
        <h1>В озвучке<em>…</em></h1>
        <p class="lede">Люди, чьими голосами говорило зарубежное кино в видеосалонах и на кассетах: откуда они пришли, как работали и как звучали.</p>
        <div class="hero-meta"><span><b>${SPEAKERS.length}</b> дикторов</span><span><b>${featured.length}</b> на полке избранного</span><span>Сэмплы — в каждой карточке</span></div>
      </section>
      <section class="shelf-band" aria-labelledby="shelf-h">
        <div class="wrap">
          <div class="shelf-head">
            <div><p class="eyebrow">Полка</p><h2 id="shelf-h">Избранные голоса</h2><p>Корешки кассет — по алфавиту. Нажмите, чтобы открыть страницу диктора.</p></div>
            <div class="shelf-controls" id="shelf-controls" hidden>
              <button type="button" class="shelf-btn" data-dir="-1" aria-label="Листать кассеты влево">${iconPrev}</button>
              <button type="button" class="shelf-btn" data-dir="1" aria-label="Листать кассеты вправо">${iconNext}</button>
            </div>
          </div>
          <div class="shelf" id="shelf" role="list">${featured.map((s, i) => `<div role="listitem">${spine(s, i)}</div>`).join("")}</div>
          <div class="shelf-floor"></div>
        </div>
      </section>
      <section class="wrap section" aria-labelledby="all-h">
        <div class="list-head"><div><p class="eyebrow">От А до Я</p><h2 id="all-h">Все дикторы</h2></div>
          <label class="search">${iconSearch}<span class="sr">Поиск</span><input id="q" type="search" placeholder="Фамилия, язык, студия" autocomplete="off"></label></div>
        <div class="alpha" id="alpha">${alphaList(byAlpha)}</div>
      </section>
      <section class="wrap section" style="padding-top:0">
        <div class="teaser">
          <div><p class="eyebrow">Контекст</p><h2>Как работали в эпоху видеосалонов</h2>
            <p class="muted">Фестивальные синхронисты, домашние студии с микрофоном и магнитофоном, «Горбушка» и голосовые модуляторы.</p>
            <a class="more" href="#/epoch">Читать об эпохе</a></div>
          <ul class="facts">
            <li><b>7 р. 50 к.</b><span>за фильм на фестивальном показе</span></li>
            <li><b>25 р.</b><span>за перевод фильма для видео</span></li>
            <li><b>до 7</b><span>фильмов в день у самых быстрых</span></li>
            <li><b>1200 р.</b><span>стоил видеомагнитофон «Электроника ВМ-12»</span></li>
          </ul>
        </div>
      </section>`;
    const shelf = document.getElementById("shelf");
    const controls = document.getElementById("shelf-controls");
    const [btnPrev, btnNext] = controls.querySelectorAll("button");
    const syncShelf = () => {
      if (!shelf.isConnected) { window.removeEventListener("resize", syncShelf); return; }
      const max = shelf.scrollWidth - shelf.clientWidth;
      controls.hidden = max <= 2;
      btnPrev.disabled = shelf.scrollLeft <= 2;
      btnNext.disabled = shelf.scrollLeft >= max - 2;
    };
    controls.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn || btn.disabled) return;
      const step = Math.max(220, Math.round(shelf.clientWidth * 0.7));
      shelf.scrollBy({ left: Number(btn.dataset.dir) * step, behavior: "smooth" });
    });
    shelf.addEventListener("scroll", syncShelf, { passive: true });
    window.addEventListener("resize", syncShelf);
    requestAnimationFrame(syncShelf);

    const q = document.getElementById("q");
    q.addEventListener("input", () => {
      const v = q.value.trim().toLowerCase();
      const list = byAlpha.filter((s) => !v || [s.surname, s.name, s.nickNote, s.langs.join(" "), s.studios.join(" ")].join(" ").toLowerCase().includes(v));
      document.getElementById("alpha").innerHTML = alphaList(list);
    });
  }

  // ---------- speaker ----------
  function player(sm, i) {
    let inner;
    if (sm.source?.type === "vimeo") inner = `<iframe src="https://player.vimeo.com/video/${esc(sm.source.id)}?dnt=1&title=0&byline=0&portrait=0" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="${esc(sm.title)}"></iframe>`;
    else if (sm.source?.type === "file") inner = `<video controls preload="metadata" playsinline src="${esc(sm.source.src)}"${sm.source.poster ? ` poster="${esc(sm.source.poster)}"` : ""}></video>`;
    else inner = `<div class="ph"><span class="play">${iconPlay}</span>Место для сэмпла<br>Vimeo или видеофайл</div>`;
    return `<figure class="player"><div class="screen">${inner}</div><figcaption><b>${esc(sm.film)}</b><span>${esc(sm.title)}</span></figcaption></figure>`;
  }
  function speaker(id) {
    const i = byAlpha.findIndex((s) => s.id === id);
    if (i < 0) return notFound();
    const s = byAlpha[i];
    setNav("home");
    const full = s.nick ? `${s.name} ${s.surname}` : `${s.surname} ${s.name}`;
    document.title = `${full} — В озвучке…`;
    const photo = s.photo
      ? `<img src="${esc(s.photo.src)}" alt="${esc(full)}">${s.photo.status === "unverified" ? '<span class="badge warn">Не проверено</span>' : ""}`
      : `<div class="ph">${silhouette}</div><span class="badge">Фото нет</span>`;
    const credit = s.photo ? `<p class="credit">${s.photo.status === "unverified" ? "Подлинность и автор снимка не установлены. " : "Фото: "}<a href="${esc(s.photo.u)}" target="_blank" rel="noopener">${esc(s.photo.credit)}</a></p>` : `<p class="credit">Условный портрет: фотографии диктора пока не найдены.</p>`;
    const sec = [];
    const add = (key, title, html) => html && sec.push({ key, title, html });
    const P = (t) => (t ? `<p>${esc(t)}</p>` : "");
    add("bio", "Мини-био", P(s.bio));
    const how = [["Как попал в профессию", s.entry], ["Как работал: ритм и условия", s.work], ["Манера и голос", s.manner], ["Легенды и мифы", s.legends]].filter((x) => x[1]);
    add("how", "Профессия", how.length ? `<div class="prose-grid">${how.map(([h, t]) => `<div><h3>${h}</h3>${P(t)}</div>`).join("")}</div>` : "");
    add("quotes", "Цитаты", s.quotes.map((q) => `<blockquote>${esc(q)}</blockquote>`).join(""));
    add("after", "После эпохи", P(s.after));
    add("films", "Фильмография", (s.films.length ? `<ol class="films">${s.films.map((f) => `<li>${esc(f)}</li>`).join("")}</ol>` : "") + (s.filmsNote || !s.films.length ? `<p class="note">${esc(s.filmsNote || "Названия фильмов не установлены.")}</p>` : ""));
    add("samples", "Сэмплы", `<div class="samples">${s.samples.map(player).join("")}</div><p class="note">Три фрагмента из разных фильмов. Названия условные.</p>`);
    add("links", "Ссылки и источники", `<ul class="links">${s.links.map((l) => `<li><a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t)}</a></li>`).join("")}</ul>`);
    const prev = byAlpha[(i - 1 + byAlpha.length) % byAlpha.length], next = byAlpha[(i + 1) % byAlpha.length];
    $main.innerHTML = `
      <div class="wrap">
        <nav class="crumbs" aria-label="Навигация"><a href="#/">Дикторы</a> / ${esc(displayName(s))}</nav>
        <article class="person">
          <aside class="aside">
            <div><div class="portrait">${photo}</div>${credit}</div>
            <dl class="facts-card">
              <div><dt>Годы</dt><dd>${esc(s.years)}</dd></div>
              <div><dt>В профессии</dt><dd>${esc(s.era)}</dd></div>
              <div><dt>Языки</dt><dd>${esc(s.langs.join(", "))}</dd></div>
              ${s.studios.length ? `<div><dt>Студии</dt><dd>${esc(s.studios.join(", "))}</dd></div>` : ""}
              ${s.nickNote ? `<div><dt>У фанатов</dt><dd>${esc(s.nickNote)}</dd></div>` : ""}
            </dl>
          </aside>
          <div>
            ${s.featured ? '<p class="eyebrow" style="color:var(--accent-ink)">С полки избранного</p>' : '<p class="eyebrow">Диктор</p>'}
            <h1>${esc(s.nick ? `${s.name} ${s.surname}` : s.surname)}<span class="first">${esc(s.nick ? "Настоящее имя неизвестно" : s.name)}</span></h1>
            <nav class="toc" aria-label="Разделы страницы">${sec.map((x) => `<a href="#/d/${s.id}/${x.key}">${x.title}</a>`).join("")}</nav>
            ${sec.map((x, n) => `<section class="block" id="s-${x.key}"><h2><span class="n">${String(n + 1).padStart(2, "0")}</span>${x.title}</h2>${x.html}</section>`).join("")}
            <nav class="pager" aria-label="Соседние дикторы">
              <a href="#/d/${prev.id}">← Предыдущий<b>${esc(displayName(prev))}</b></a>
              <a href="#/d/${next.id}">Следующий →<b>${esc(displayName(next))}</b></a>
            </nav>
          </div>
        </article>
      </div>`;
  }

  // ---------- epoch ----------
  function epoch() {
    setNav("epoch");
    document.title = "Об эпохе — В озвучке…";
    const kp = SRC.kp.u;
    $main.innerHTML = `
      <header class="wrap page-head"><p class="eyebrow">Контекст</p><h1>Эпоха видеосалонов</h1>
        <p>Как зарубежное кино попадало к советскому и российскому зрителю через голос одного человека.</p></header>
      <div class="wrap essay">
        <div>
          <h2>Фестивали и закрытые показы</h2>
          <p>Первое поколение синхронистов сложилось задолго до видео: Московский кинофестиваль, «Иллюзион», показы в Госкино и Доме кино. За фильм на фестивальном показе платили 7 рублей 50 копеек, за рабочий день переводили по пять-шесть лент.</p>
          <h2>Кассета и магнитофон</h2>
          <p>С конца 1970-х видеомагнитофоны появились у состоятельных москвичей, а вместе с ними — спрос на перевод. Отечественная «Электроника ВМ-12» стоила 1200 рублей. Записывались дома или у заказчика: микрофон, наушники, второй магнитофон. Перевод фильма для видео оценивался примерно в 25 рублей.</p>
          <h2>Ритм работы</h2>
          <p>Обычная схема — посмотреть фильм и сразу наговорить перевод с одного дубля: на всё уходило три-четыре часа. Самые быстрые успевали до семи фильмов в день. Кто-то переводил вслепую, синхронно, кто-то сначала отсматривал картину и делал заметки.</p>
          <h2>Горбушка и пиратские студии</h2>
          <p>С конца 1980-х рынок кассет сосредоточился на «Горбушке»: около десятка контор выпускали по двадцать фильмов в неделю. Новинку нужно было перевести «сразу», пока не опередили конкуренты. Чтобы скрыть узнаваемые голоса, иногда использовали модуляторы.</p>
          <h2>Лицензия и конец эпохи</h2>
          <p>Со второй половины 1990-х рынок легализовался: монтажные листы, сроки в четыре-пять дней на фильм, оплата поминутно. Многоголосый закадр и дубляж постепенно вытеснили одноголосый авторский перевод, но многие из дикторов продолжают работать по частным заказам.</p>
          <p class="note">По материалам <a href="${kp}" target="_blank" rel="noopener">Кинопоиска</a> и <a href="${SRC.audio.u}" target="_blank" rel="noopener">Audiomania</a>.</p>
        </div>
        <aside><ul class="facts">
          <li><b>7 р. 50 к.</b><span>фильм на фестивальном показе</span></li>
          <li><b>25 р.</b><span>перевод фильма для видео</span></li>
          <li><b>5–10 р.</b><span>в сутки — прокат кассеты, плюс залог 100–200 р.</span></li>
          <li><b>3–4 часа</b><span>на один фильм: просмотр и запись</span></li>
          <li><b>$3</b><span>за минуту в лицензионной работе</span></li>
        </ul><a class="more" href="#/resources">Ресурсы об эпохе</a></aside>
      </div>`;
  }
  function resources() {
    setNav("resources");
    document.title = "Ресурсы — В озвучке…";
    $main.innerHTML = `
      <header class="wrap page-head"><p class="eyebrow">Ссылки</p><h1>Ресурсы</h1>
        <p>Статьи об эпохе видеосалонов в СССР и России, фанатские архивы, каталоги переводов и памятные страницы.</p></header>
      <div class="wrap section" style="padding-top:28px">
        ${RESOURCES.map((g) => `<section class="res-group"><h2>${g.group}</h2><ul class="links">${g.items.map((l) => `<li><a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t)}</a></li>`).join("")}</ul></section>`).join("")}
        <section class="res-group"><h2>Страницы дикторов</h2><ul class="links">${byAlpha.map((s) => `<li><a href="#/d/${s.id}/links" style="">${esc(displayName(s))}: ссылки и памятные страницы</a></li>`).join("")}</ul></section>
      </div>`;
  }
  function notFound() {
    $main.innerHTML = `<div class="wrap page-head"><h1>Страница не найдена</h1><p><a class="more" href="#/">К списку дикторов</a></p></div>`;
  }

  function route() {
    const parts = (location.hash.replace(/^#\/?/, "") || "").split("/");
    const scrollTo = (id) => { const el = id && document.getElementById("s-" + id); el ? el.scrollIntoView() : window.scrollTo(0, 0); };
    if (parts[0] === "d") {
      if ($main.dataset.view !== "d/" + parts[1]) { speaker(parts[1]); $main.dataset.view = "d/" + parts[1]; window.scrollTo(0, 0); }
      if (parts[2]) scrollTo(parts[2]);
      return;
    }
    $main.dataset.view = parts[0] || "home";
    if (parts[0] === "epoch") epoch(); else if (parts[0] === "resources") resources(); else if (!parts[0]) home(); else notFound();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();
})();
