(() => {
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest('a[href="#/epoch/legal"]') : null;
    if (!link) return;
    const section = document.getElementById('epoch-legal');
    if (!section) return;
    event.preventDefault();
    if (location.hash !== '#/epoch/legal') history.pushState(null, '', '#/epoch/legal');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    section.scrollIntoView({behavior: reduced ? 'instant' : 'smooth', block: 'start'});
  });
})();
