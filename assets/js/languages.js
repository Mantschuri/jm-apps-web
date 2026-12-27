(() => {
  const locales = ['de', 'en', 'fr', 'es'];
  const key = 'jm.site.locale';
  const page = document.documentElement;
  const pick = () => {
    try {
      const saved = localStorage.getItem(key);
      if (locales.includes(saved)) return saved;
    } catch { /* Private browsing can block storage. */ }
    const list = navigator.languages?.length ? navigator.languages : [navigator.language];
    return list.map(value => String(value).toLowerCase().split(/[-_]/)[0])
      .find(code => locales.includes(code)) || 'en';
  };
  if (page.dataset.entry === 'neutral' && ['/', '/index.html'].includes(location.pathname)) {
    const target = new URL(location.href);
    target.pathname = '/' + pick() + '/';
    location.replace(target.href);
    return;
  }
  if (page.dataset.entry === 'error' && !location.pathname.endsWith('/404.html')) {
    const lang = location.pathname.split('/')[1];
    const target = locales.includes(lang) ? lang : pick();
    if (target !== 'de' && !/^\/(knowi\/(daily|duel|friends)|talumi\/join)\b/.test(location.pathname)) {
      location.replace('/' + target + '/404.html');
      return;
    }
  }
  document.addEventListener('DOMContentLoaded', () => {
    const chooser = document.querySelector('.jm-languages');
    if (chooser) {
      const dismiss = event => {
        if (chooser.open && !chooser.contains(event.target)) chooser.open = false;
      };
      document.addEventListener('click', dismiss);
      document.addEventListener('focusin', dismiss);
      chooser.addEventListener('keydown', event => {
        if (event.key === 'Escape' && chooser.open) {
          chooser.open = false;
          chooser.querySelector('summary').focus();
        }
      });
    }
    const links = document.querySelectorAll('[data-language]');
    const refresh = () => links.forEach(link => {
      const target = new URL(link.href);
      target.search = location.search;
      target.hash = location.hash;
      link.href = target.href;
    });
    refresh();
    window.addEventListener('hashchange', refresh);
    links.forEach(link => link.addEventListener('click', () => {
      try { localStorage.setItem(key, link.dataset.language); } catch { /* Links still work. */ }
    }));
    const form = document.querySelector('[data-compose]');
    if (!form) return;
    const field = form.querySelector('textarea');
    const status = form.querySelector('[role=status]');
    form.addEventListener('submit', event => {
      event.preventDefault();
      const text = field.value.trim();
      const valid = text.length > 0 && text.length <= 800;
      field.setAttribute('aria-invalid', String(!valid));
      status.textContent = valid ? form.dataset.ready : form.dataset.invalid;
      if (!valid) { field.focus(); return; }
      const topic = form.querySelector('select').value;
      location.href = 'mailto:contact.jm.apps@gmail.com?subject=' + encodeURIComponent(topic) +
        '&body=' + encodeURIComponent(text);
    });
    form.hidden = false;
  });
})();
