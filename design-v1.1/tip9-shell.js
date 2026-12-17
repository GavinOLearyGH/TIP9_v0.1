/* TIP9 shell integration only. Practice engine and storage are not modified. */
(() => {
  const shell = document.getElementById('appShell');
  const homeLink = document.getElementById('tipHomeLink');
  const toggle = document.getElementById('tip-products-toggle');
  const sections = [...document.querySelectorAll('main>section')];
  // Keep all three blocks, transitions and the completion/reflection local.
  const localOnly = new Set(['play','transition','complete']);
  const visible = () => sections.find(s => !s.classList.contains('hidden'));
  let previous = visible();
  const closeProducts = () => {
    if (toggle.getAttribute('aria-expanded') === 'true') toggle.click();
  };
  const sync = () => {
    const current = visible();
    shell.dataset.sessionActive = String(localOnly.has(current?.id));
    if (current !== previous) closeProducts();
    previous = current;
  };
  const observer = new MutationObserver(sync);
  sections.forEach(s => observer.observe(s,{attributes:true,attributeFilter:['class']}));
  homeLink.addEventListener('click',event => {
    event.preventDefault();
    if (localOnly.has(visible()?.id)) return;
    closeProducts();
    if (state.seen) home(); else show('welcome');
  });
  sync();
})();
