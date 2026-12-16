function jmPhrase(index) {
  const entries = {
  "0": [
    "Verstanden – App herunterladen",
    "Got it, download the app",
    "Compris, télécharger l’application",
    "Entendido, descargar la aplicación"
  ],
  "1": [
    "Verstanden – im App Store laden",
    "Download on the App Store",
    "Télécharger sur l’App Store",
    "Descargar en el App Store"
  ],
  "2": [
    "Verstanden – bei Google Play laden",
    "Get it on Google Play",
    "Télécharger sur Google Play",
    "Descargar en Google Play"
  ],
  "4": [
    "Kopiert. In TALUMI „Wichteln“ → „Gruppe beitreten“ wählen und die Einladung einfügen.",
    "Copied. In TALUMI, open Secret Santa, join a group and paste the invitation.",
    "Copié. Dans TALUMI, ouvrez l’échange de cadeaux, rejoignez un groupe et collez l’invitation.",
    "Copiado. En TALUMI, abre el amigo invisible, elige unirte a un grupo y pega la invitación."
  ],
  "5": [
    "Bitte den Link aus der Adresszeile kopieren.",
    "Copy the link from the address bar.",
    "Copiez le lien dans la barre d’adresse.",
    "Copia el enlace desde la barra de direcciones."
  ]
};
  return entries[index][{de:0, en:1, fr:2, es:3}[document.documentElement.lang] ?? 0];
}
/* No analytics, storage, fetches, or server-side secrets. URL fragments stay local. */
(() => {
  const appLink = () => {
    const target = new URL(window.location.href);
    target.pathname = target.pathname.replace(/^\/(?:de|en|fr|es)\//, '/');
    return target.href;
  };
  'use strict';
  const parse = hash => {
    if (hash.length > 6000) return null;
    const params = new URLSearchParams(hash.replace(/^#/, ''));
    const code = params.get('code') || '';
    const name = params.get('name') || '';
    const password = params.get('password') || '';
    if (!/^[A-F0-9]{10}$/.test(code) || !name || name.length > 200 || [...password].length < 4 || [...password].length > 128) return null;
    return { code, name, password };
  };
  if (typeof module !== 'undefined') { module.exports = { parse }; return; }
  const render = () => {
    const invitation = parse(window.location.hash);
    document.getElementById('status').hidden = !!invitation;
    document.getElementById('invitation').hidden = !invitation;
    document.getElementById('copy-status').textContent = '';
    for (const id of ['group-name', 'visible-name', 'password']) document.getElementById(id).textContent = '';
    const banner = document.querySelector('meta[name="apple-itunes-app"]');
    banner.content = 'app-id=6817282136';
    if (!invitation) return;
    const { name, password } = invitation;
    banner.content += `, app-argument=${appLink()}`;
    document.getElementById('apple-store').hidden = /Android/i.test(navigator.userAgent);
    document.getElementById('google-store').hidden = (/iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
    document.getElementById('group-name').textContent = name;
    document.getElementById('visible-name').textContent = name;
    document.getElementById('password').textContent = password;
  };
  // Platform choice only; this does not attempt to detect installation.
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(navigator.userAgent);
  if (ios !== android) {
    const target = document.getElementById(ios ? 'apple-store' : 'google-store');
    target.textContent = jmPhrase(0);
    target.setAttribute('aria-label', `${jmPhrase(0)} (${ios ? 'App Store' : 'Google Play'})`);
  } else {
    document.getElementById('apple-store').textContent = jmPhrase(1);
    document.getElementById('google-store').textContent = jmPhrase(2);
  }
  render();
  window.addEventListener('hashchange', render);
  document.getElementById('copy-invite').addEventListener('click', async () => {
    const status = document.getElementById('copy-status');
    try {
      await navigator.clipboard.writeText(appLink());
      status.textContent = jmPhrase(4);
    } catch (_) { status.textContent = jmPhrase(5); }
  });
})();
