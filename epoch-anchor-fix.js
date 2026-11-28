(() => {
  const prefix = '#/epoch/';
  function targetFor(key) {
    return document.getElementById(key === 'legal' ? 'epoch-legal' : key);
  }
  function goTo(key) {
    const target = targetFor(key);
    if (!target) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({behavior: reduced ? 'instant' : 'smooth', block: 'start'});
  }
  function mountContents() {
    const main = document.getElementById('main');
    if (main.dataset.view !== 'epoch' || document.getElementById('epoch-contents')) return;
    const header = main.querySelector('.page-head');
    const article = main.querySelector('.essay > div');
    if (!header || !article) return;
    header.querySelectorAll('a[href="#/epoch/legal"]').forEach(link => link.remove());
    const nav = document.createElement('nav');
    nav.id = 'epoch-contents';
    nav.setAttribute('aria-labelledby', 'epoch-contents-title');
    nav.style.cssText = 'margin-top:28px;padding:20px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);max-width:44rem';
    const title = document.createElement('h2');
    title.id = 'epoch-contents-title';
    title.textContent = 'На этой странице';
    title.style.cssText = 'font-size:1.15rem;margin:0 0 12px';
    nav.append(title);
    const list = document.createElement('ol');
    list.style.cssText = 'margin:0;padding-left:1.4em;font-size:var(--fs-sm);line-height:1.5';
    let parent = null;
    let nested = null;
    article.querySelectorAll('h2,h3').forEach((heading, i) => {
      if (!heading.id) heading.id = 'epoch-part-' + (i + 1);
      heading.style.scrollMarginTop = '110px';
      const key = heading.id === 'legal-heading' ? 'legal' : heading.id;
      const item = document.createElement('li');
      item.style.margin = '8px 0';
      const link = document.createElement('a');
      link.href = prefix + key;
      link.textContent = heading.textContent;
      link.style.cssText = 'text-underline-offset:3px;text-decoration-thickness:1px';
      item.append(link);
      if (heading.tagName === 'H2' || !parent) {
        list.append(item);
        parent = item;
        nested = null;
      } else {
        if (!nested) {
          nested = document.createElement('ul');
          nested.style.cssText = 'padding-left:1.2em;margin:8px 0 12px;color:var(--ink-2)';
          parent.append(nested);
        }
        nested.append(item);
      }
    });
    nav.append(list);
    header.append(nav);
    const key = location.hash.startsWith(prefix) ? location.hash.slice(prefix.length) : '';
    if (key && targetFor(key)) requestAnimationFrame(() => goTo(key));
  }
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest('a') : null;
    if (!link) return;
    const href = link.getAttribute('href') || '';
    const main = document.getElementById('main');
    if (main.dataset.view !== 'epoch' || !href.startsWith(prefix)) return;
    const key = href.slice(prefix.length);
    if (!targetFor(key)) return;
    event.preventDefault();
    if (location.hash !== href) history.pushState(null, '', href);
    goTo(key);
  });
  mountContents();
  window.addEventListener('hashchange', mountContents);
})();
