// In the installed web app, use the same photo during page loading.
// The OS/browser-controlled launch screen itself still uses the app icon.
(function () {
  if (navigator.userAgent.includes('RebentaosAPK/')) return;
  if (!window.matchMedia('(display-mode: standalone)').matches && navigator.standalone !== true) return;
  if (document.readyState === 'complete') return;
  const root = document.documentElement;
  const style = document.createElement('style');
  style.textContent = 'html.rebentaos-loading::after{content:"";position:fixed;inset:0;z-index:2147483647;background:#363432 url("assets/carrega.webp") center center/contain no-repeat;pointer-events:auto;}';
  document.head.append(style);
  root.classList.add('rebentaos-loading');
  let timeout;
  function ready() {
    clearTimeout(timeout);
    root.classList.remove('rebentaos-loading');
    style.remove();
  }
  window.addEventListener('load', ready, {once:true});
  window.addEventListener('pageshow', ready, {once:true});
  // Never delay an already loaded page or leave an overlay for a hung resource.
  timeout = setTimeout(ready, 4000);
})();

// Read the saved theme before the page is painted. Light remains the default.
(function () {
  const root = document.documentElement;
  const key = 'rebentaos-theme';
  try { root.dataset.theme = localStorage.getItem(key) === 'dark' ? 'dark' : 'light'; }
  catch (_) { root.dataset.theme = 'light'; }

  document.addEventListener('DOMContentLoaded', function () {
    const selector = document.querySelector('header #lang');
    if (!selector) return;
    const controls = document.createElement('div');
    controls.className = 'header-controls';
    selector.before(controls);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    button.innerHTML = '<svg class="theme-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.9 13.35A9 9 0 0 1 10.65 3.1a9 9 0 1 0 10.25 10.25Z"/></svg><svg class="theme-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>';
    const contact = document.createElement('a');
    contact.href = 'contacte.html';
    contact.className = 'header-contact';
    contact.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg><span class="header-contact-label">Contacte</span>';
    if (document.body.dataset.page === 'contact') contact.setAttribute('aria-current', 'page');
    controls.append(contact, button, selector);

    function syncLabel() {
      const es = root.lang === 'es';
      const dark = root.dataset.theme === 'dark';
      const label = dark ? (es ? 'Activar modo claro' : 'Activa el mode clar') : (es ? 'Activar modo oscuro' : 'Activa el mode fosc');
      button.setAttribute('aria-label', label);
      button.title = label;
      const contactLabel = es ? 'Contacto' : 'Contacte';
      contact.setAttribute('aria-label', contactLabel);
      contact.title = contactLabel;
      contact.querySelector('.header-contact-label').textContent = contactLabel;
    }

    let switching = false;
    let fallbackTimer;
    function applyTheme(next) {
      root.dataset.theme = next;
      try { localStorage.setItem(key, next); } catch (_) {}
      syncLabel();
    }
    function smoothFallback(next) {
      clearTimeout(fallbackTimer);
      root.classList.add('theme-smooth');
      // Establish the transition styles before changing the colors.
      void root.offsetWidth;
      applyTheme(next);
      fallbackTimer = setTimeout(() => root.classList.remove('theme-smooth'), 450);
    }
    button.addEventListener('click', async function () {
      if (switching) return;
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        applyTheme(next);
        return;
      }
      if (typeof document.startViewTransition !== 'function') {
        smoothFallback(next);
        return;
      }
      const rect = button.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 2;
      switching = true;
      root.style.setProperty('--theme-x', x + 'px');
      root.style.setProperty('--theme-y', y + 'px');
      root.style.setProperty('--theme-radius', radius + 'px');
      root.classList.add('theme-revealing');
      try {
        const transition = document.startViewTransition(() => applyTheme(next));
        // A skipped transition still updates the theme.
        transition.ready.catch(() => {});
        await transition.finished;
      } catch (_) {
        applyTheme(next);
      } finally {
        root.classList.remove('theme-revealing');
        ['--theme-x','--theme-y','--theme-radius'].forEach(p => root.style.removeProperty(p));
        switching = false;
      }
    });
    selector.addEventListener('change', syncLabel);
    new MutationObserver(syncLabel).observe(root, {attributes:true,attributeFilter:['lang','data-theme']});
    syncLabel();
  });
})();


