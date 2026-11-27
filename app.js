(() => {
  const $main = document.getElementById("main");
  if (typeof EXTENDED !== "undefined") SPEAKERS.forEach((s) => Object.assign(s, EXTENDED[s.id] || {}));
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
            <li><b>7,50–25 р.</b><span>за фильм на фестивальном показе</span></li>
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
    const P = (t) => (Array.isArray(t) ? t.map((x) => `<p>${esc(x)}</p>`).join("") : t ? `<p>${esc(t)}</p>` : "");
    add("bio", "Мини-био", P(s.bio));
    add("timeline", "Хронология", s.timeline && s.timeline.length ? `<ol class="timeline">${s.timeline.map(([y, t]) => `<li><b>${esc(y)}</b><span>${esc(t)}</span></li>`).join("")}</ol>` : "");
    const how = [["Как попал в профессию", s.entry], ["Как работал: ритм и условия", s.work], ["Манера и голос", s.manner], ["Легенды и мифы", s.legends]].filter((x) => x[1]);
    add("how", "Профессия", how.length ? `<div class="prose-grid">${how.map(([h, t]) => `<div><h3>${h}</h3>${P(t)}</div>`).join("")}</div>` : "");
    add("voices", "Что о нём говорили", s.voices && s.voices.length ? `<ul class="voices">${s.voices.map((v) => `<li><b>${esc(v.by)}</b>${esc(v.t)}</li>`).join("")}</ul>` : "");
    add("quotes", "Цитаты", s.quotes.map((q) => `<blockquote>${esc(q)}</blockquote>`).join(""));
    add("after", "После эпохи", P(s.after));
    add("films", "Фильмография", (s.films.length ? `<ol class="films">${s.films.map((f) => `<li>${esc(f)}</li>`).join("")}</ol>` : "") + (s.filmsNote || !s.films.length ? `<p class="note">${esc(s.filmsNote || "Названия фильмов не установлены.")}</p>` : ""));
    add("samples", "Сэмплы", `<div class="samples">${s.samples.map(player).join("")}</div><p class="note">Три фрагмента из разных фильмов. Названия условные.</p>`);
    add("notes", "Расхождения в источниках", s.notes && s.notes.length ? `<ul class="notes-list">${s.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : "");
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
            ${s.lead ? `<p class="lead">${esc(s.lead)}</p>` : ""}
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
  function epochFig(file, alt, caption) {
    const enc = encodeURIComponent(file);
    return `<figure class="essay-fig">
      <img src="https://commons.wikimedia.org/wiki/Special:FilePath/${enc}?width=960" alt="${esc(alt)}" loading="lazy" onerror="this.closest('figure').hidden=true">
      <figcaption>${caption} · <a href="https://commons.wikimedia.org/wiki/File:${enc}" target="_blank" rel="noopener">Викисклад</a></figcaption>
    </figure>`;
  }
  const COST_ROWS = [
    { label: "Фестиваль, 1970–80-е", sum: "7,50–25 ₽", lo: 26, hi: 88, share: "≈ 4–13% месячной зарплаты" },
    { label: "Видеосалон, конец 1980-х", sum: "20–25 ₽", lo: 70, hi: 88, share: "≈ 11–13% месячной зарплаты" },
    { label: "Закадр сегодня, студия", sum: "2 250–8 100 ₽", lo: 15, hi: 53, share: "≈ 2–8% месячной зарплаты" },
  ];
  function costCard() {
    return `<section class="cost" aria-labelledby="cost-h">
      <h3 id="cost-h">90 минут экшена: сколько получал переводчик</h3>
      <ol class="cost-rows">${COST_ROWS.map((r) => `<li>
        <div class="cost-head"><span>${r.label}</span><b>${r.sum}</b></div>
        <div class="cost-bar" aria-hidden="true"><i class="hi" style="--w:${r.hi}%"></i><i class="lo" style="--w:${r.lo}%"></i></div>
        <small>${r.share}</small></li>`).join("")}</ol>
      <small class="cost-note">Полоска показывает долю от средней месячной зарплаты своего времени: около 190 ₽ в середине 1980-х и 103 014 ₽ в августе 2026 года по данным Росстата. Современная ставка — 25–90 ₽ за минуту перевода с озвучкой в студии (90 минут), у востребованных дикторов выше. Фестивальные цифры в источниках расходятся.</small>
    </section>`;
  }
  function epoch() {
    setNav("epoch");
    document.title = "Об эпохе — В озвучке…";
    const kp = SRC.kp.u;
    $main.innerHTML = `
      <header class="wrap page-head"><p class="eyebrow">Контекст</p><h1>Эпоха видеосалонов и VHS</h1>
        <p>Как зарубежное кино попадало к советскому и российскому зрителю до интернета и стриминга — через магнитную ленту, подпольные залы и голос одного человека.</p></header>
      <div class="wrap essay">
        <div>
          <h2>Зачем вообще были нужны видеокассеты</h2>
          <p>В СССР не существовало свободного кинопроката: все зарубежные фильмы, попадавшие в кинотеатры, проходили отбор и цензуру Госкино. До зрителя доходила лишь небольшая часть мирового репертуара — с задержкой в несколько лет и часто с вырезанными сценами. Интернета, кабельного телевидения и легальных онлайн-кинотеатров не было.</p>
          <p>Ситуацию изменил формат VHS (Video Home System), представленный японской компанией JVC в 1976 году. Фильм записывался на аналоговую магнитную ленту шириной 12,65 мм внутри пластиковой кассеты. Впервые в истории кино можно было физически положить в сумку, принести домой, посмотреть в любое время и переписать соседу. Для зрителя позднего СССР видеокассета стала тем же, чем позже стал интернет — окном в мир без официального посредника.</p>
          ${epochFig("VHS cassette tape 01.JPG", "Видеокассета формата VHS", "Видеокассета стандарта VHS: аналоговая магнитная лента в пластиковом корпусе вмещала от двух до четырёх часов видео.")}

          <h2>Видеомагнитофон как предмет роскоши</h2>
          <p>Первые бытовые видеомагнитофоны («видики») начали появляться в Советском Союзе в конце 1970-х — их привозили из загранкомандировок дипломаты, моряки, артисты и сотрудники внешнеторговых ведомств. Импортный Panasonic или Sharp стоил на чёрном рынке как подержанный автомобиль «Жигули».</p>
          <p>В 1984 году в серийное производство пошёл первый советский кассетный видеомагнитофон формата VHS — «Электроника ВМ-12», созданный на базе японского Panasonic NV-2000. В магазинах он стоил 1200 рублей при средней месячной зарплате по стране около 190 рублей — то есть больше полугодового дохода. Купить его свободно было почти невозможно: люди годами стояли в очередях или переплачивали с рук.</p>
          ${epochFig("Советский телевизор и советский видеомагнитофон.JPG", "Советский телевизор и видеомагнитофон Электроника ВМ-12", "Советский цветной телевизор и видеомагнитофон «Электроника ВМ-12» — типичный домашний комплект конца 1980-х.")}

          <h2>Видеосалоны и подпольные просмотры</h2>
          <p>Поскольку домашний «видик» оставался редкостью, в конце 1980-х по всей стране массово открылись видеосалоны. Выглядело это предельно просто: арендованный подвал, комната в доме культуры, общежитии или даже переоборудованный автобус, внутри — один-два цветных телевизора на высокой подставке, видеомагнитофон и несколько рядов стульев. На стене висело рукописное расписание сеансов: боевики с Брюсом Ли, Шварценеггером и Сталлоне, комедии, фантастика и фильмы ужасов. Билет стоил 1 рубль, на вечерние «взрослые» сеансы — 1 рубль 50 копеек.</p>
          <p>До перестройки подобные просмотры были уголовно наказуемы. Милиция и КГБ применяли статью 228 УК РСФСР («изготовление и распространение порнографии», под которую могли подвести обычные голливудские мелодрамы и боевики с откровенными сценами) и введённую в 1986 году статью 228.1 («пропаганда культа насилия и жестокости»). Про ночные обыски пересказывают такую историю: милиция сначала отключала электричество в щитке подъезда, и без питания видеомагнитофон не отдавал кассету, так что хозяева не успевали её спрятать. Она приводится по воспоминаниям очевидцев в статье <a href="https://oper-1974.livejournal.com/467204.html" target="_blank" rel="noopener">«Видеомагнитофоны и видеосалоны разрушили СССР?»</a> (пересказ по материалу Саши Сковороды «Секс, видео и рок-н-ролл»). Документальных подтверждений я не нашёл, поэтому считайте её правдоподобным устным преданием.</p>

          <h2>От фестивальных синхронистов к кассетам</h2>
          <p>Когда в стране появились кассеты с западными фильмами, возникла очевидная проблема: почти никто из зрителей не знал английского, французского или итальянского на уровне, достаточном для просмотра в оригинале. Первыми на помощь пришли профессиональные переводчики-синхронисты, уже имевшие опыт работы с кино.</p>
          <p>Эта школа сложилась ещё в 1960–1970-е годы на Московском международном кинофестивале, в московском кинотеатре «Иллюзион», в Доме кино и на закрытых показах Госкино. Переводчик сидел в зале или в будке с микрофоном и переводил фильм в реальном времени поверх звука с экрана. За один фильм на фестивальном показе платили от 7 рублей 50 копеек до 25 рублей (источники расходятся), за рабочий день приходилось переводить по пять-шесть лент. С появлением частных заказчиков видеокассет гонорар вырос до 20–25 рублей за фильм — приличные деньги по советским меркам.</p>
          <p>Чтобы понять масштаб, переведём эту сумму в доллары. Официальный курс Госбанка СССР в конце 1980-х держался около 0,6 рубля за доллар (в 1988 году — 0,58–0,63), и по нему 20–25 рублей — это примерно 33–41 доллар. Курс Банка России на 28 ноября 2026 года — 82,27 рубля за доллар, то есть сегодня такая сумма в долларах стоила бы около 2 700–3 400 рублей. Это условный расчёт: официальный курс был искусственным, рубль не был свободно конвертируемым, а реальная покупательная способность долларов и рублей тогда и сейчас различается. Но порядок цифр показателен: он близок к нижней части современной студийной ставки за закадровый перевод 90-минутного фильма.</p>
          ${epochFig("Зал кинотеатра Иллюзион.jpg", "Зрительный зал кинотеатра Иллюзион в Москве", "Зрительный зал московского кинотеатра «Иллюзион» — одна из главных площадок, где в 1970-е сформировалась советская школа синхронного киноперевода.")}

          <h2>Как записывали перевод: техника и ритм</h2>
          <p>Почему переводы эпохи VHS были именно одноголосыми и закадровыми? Полноценный дубляж требовал киностудии, актёров, режиссёра и недель работы, а подпольному рынку требовались скорость и низкая себестоимость. К тому же зрителям нравилось слышать оригинальные голоса актёров на фоне.</p>
          <p>Технически домашняя студия состояла из двух видеомагнитофонов, телевизора, микрофона и наушников. Первый аппарат проигрывал оригинал, второй записывал копию на чистую кассету, подмешивая голос переводчика поверх приглушённой оригинальной дорожки. Обычный цикл занимал три-четыре часа: сначала переводчик отсматривал фильм и делал пометки, затем наговаривал текст с одного дубля. Но многие — особенно в 1990-е, когда новинки нужно было выпустить быстрее конкурентов — переводили «вслепую», видя картину впервые. Останавливать запись при оговорке часто не было времени, поэтому в историю вошли живые паузы, смешки, переспрашивания и мгновенная импровизация. На пике самые быстрые дикторы успевали озвучить до семи фильмов в день.</p>
          ${epochFig("Inside of VHS.jpg", "Внутреннее устройство видеокассеты VHS", "Внутри кассеты VHS: две катушки и магнитная лента шириной 12,65 мм, на которую писались и картинка, и звук, и голос переводчика.")}

          <h2>Миф о «прищепке на носу» и модуляторы</h2>
          <p>Самая живучая легенда эпохи гласит, что переводчики якобы надевали на нос бельевую прищепку, чтобы КГБ не узнал их по голосу. На самом деле никакой прищепки не существовало. Характерный «гнусавый» тембр Леонида Володарского — главного символа этого мифа — был следствием двух переломов носа в юности. Дополнительный эффект давали дешёвые бытовые микрофоны, отсутствие шумоподавления и искажения звука на многократно переписанной ленте.</p>
          <p>При этом в 1990-е годы, уже в эпоху пиратских студий, голос действительно иногда меняли намеренно — но не прищепкой, а электронными голосовыми модуляторами. Так конторы либо скрывали узнаваемого переводчика от конкурентов, либо пытались создать видимость, что у студии работает целый штат разных дикторов.</p>

          <h2>«Горбушка», пиратские студии и копии копий</h2>
          <p>В 1990-е годы подпольный рынок превратился в полноценную полулегальную индустрию. Её центром стал рынок «Горбушка» в Филёвском парке у Дворца культуры имени Горбунова в Москве, выросший из клуба филофонистов, открытого в 1987 году. Около десятка крупных пиратских контор («Студия № 1», «Викинг», «Лазер-видео» и другие) еженедельно выпускали по два десятка новинок. Чистые кассеты закупали ящиками, а исходники добывали всеми способами — от фирменных американских изданий и лазерных дисков (LaserDisc) до «экранок», снятых любительской камерой прямо в зале зарубежного кинотеатра.</p>
          <p>Важная особенность аналоговой эпохи — потеря качества при каждом копировании. В отличие от цифрового файла, который можно скопировать миллион раз без изменений, каждая перезапись VHS-кассеты добавляла шумы, размывала цвета и съедала высокие частоты в звуке. К третьему или четвёртому зрителю картинка становилась тусклой и «снежила», а речь переводчика звучала глухо — именно этот характерный звук до сих пор вызывает ностальгию у тех, кто застал видеокассеты.</p>
          ${epochFig("Early JVC VHS videorecorder (3803238887).jpg", "Видеомагнитофон JVC стандарта VHS", "Импортный видеомагнитофон JVC формата VHS: связки из нескольких таких аппаратов использовали для тиражирования кассет в студиях и пунктах проката.")}

          <h2>Лицензия, DVD и уход эпохи</h2>
          <p>Во второй половине 1990-х рынок начал стремительно легализовываться. Показательна история «Студии № 1» Тиграна Дохалова, которая выросла из пиратской конторы в одного из крупнейших официальных дистрибьюторов страны — компанию West Video. Вместе с лицензией изменился и сам процесс перевода: появились монтажные листы с точным текстом диалогов, сроки выросли до четырёх-пяти дней на фильм, а оплата стала поминутной — около 3 долларов за минуту экранного времени.</p>
          <p>Постепенно одноголосый авторский перевод уступил место многоголосому закадру и полному дубляжу. В начале 2000-х на смену кассетам пришли цифровые диски DVD (в 2003 году в США и вскоре в России прокат DVD впервые обогнал VHS), а затем — торренты и стриминговые сервисы. Тем не менее авторский перевод не исчез полностью: многие дикторы эпохи видеосалонов продолжили переводить кино для коллекционеров и по частным заказам, а их голоса стали самостоятельной частью культурной памяти.</p>

          <p class="note">По материалам <a href="${kp}" target="_blank" rel="noopener">Кинопоиска</a> и <a href="${SRC.audio.u}" target="_blank" rel="noopener">Audiomania</a>. Курсы валют — по данным <a href="https://www.cbr.ru/currency_base/dynamics/" target="_blank" rel="noopener">Банка России</a>.</p>
        </div>
        <aside><ul class="facts">
          <li><b>~190 р.</b><span>средняя зарплата в СССР в середине 1980-х</span></li>
          <li><b>1200 р.</b><span>цена «Электроники ВМ-12» — больше шести зарплат</span></li>
          <li><b>1–1,5 р.</b><span>билет на сеанс в видеосалоне</span></li>
          <li><b>7,50–25 р.</b><span>гонорар за фильм на фестивальном показе</span></li>
          <li><b>20–25 р.</b><span>перевод одного фильма для видеокассеты</span></li>
          <li><b>5–10 р.</b><span>прокат кассеты в сутки, плюс залог 100–200 р.</span></li>
          <li><b>3–4 часа</b><span>на один фильм: просмотр и запись с одного дубля</span></li>
          <li><b>до 7</b><span>фильмов в день у самых быстрых дикторов</span></li>
          <li><b>$3 / мин</b><span>ставка в лицензионном переводе конца 1990-х</span></li>
        </ul>${costCard()}<a class="more" href="#/resources">Ресурсы об эпохе</a></aside>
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
