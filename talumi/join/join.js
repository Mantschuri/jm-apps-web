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
  "6": [
    "Kopiert. In TALUMI auf der Startseite „Gemeinsamer Runde beitreten“ einfügen.",
    "Copied. On TALUMI’s home screen, choose to join a round and paste the code.",
    "Copié. Sur l’accueil de TALUMI, choisissez de rejoindre une partie et collez le code.",
    "Copiado. En la pantalla de inicio de TALUMI, elige unirte a una ronda y pega el código."
  ],
  "7": [
    "Markiere den Einladungscode oben und kopiere ihn manuell.",
    "Select the invitation code above and copy it manually.",
    "Sélectionnez le code ci-dessus et copiez-le manuellement.",
    "Selecciona el código de invitación de arriba y cópialo manualmente."
  ]
};
  return entries[index][{de:0, en:1, fr:2, es:3}[document.documentElement.lang] ?? 0];
}
(() => {
  const appLink = () => {
    const target = new URL(window.location.href);
    target.pathname = target.pathname.replace(/^\/(?:de|en|fr|es)\//, '/');
    return target.href;
  };
  const render = () => {
  document.getElementById("invitation").hidden = true;
  document.getElementById("status").hidden = false;
  document.getElementById("round-code").textContent = "";
  document.getElementById("copy-status").textContent = "";
  document.querySelector('meta[name="apple-itunes-app"]').content = "app-id=6817282136";
  const match = /^#code=([A-HJ-NP-Z2-9]{6})$/.exec(location.hash);
  if (!match) return;
  const code = match[1];
  document.getElementById('status').hidden = true;
  document.getElementById('round-code').textContent = code;
  document.getElementById('invitation').hidden = false;
  document.querySelector('meta[name="apple-itunes-app"]').content = 'app-id=6817282136, app-argument=' + appLink();
  const ua = navigator.userAgent;
  document.getElementById('google-store').hidden = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  document.getElementById('apple-store').hidden = /Android/.test(ua);
  document.getElementById('copy-invite').onclick = async () => {
    try {
      await navigator.clipboard.writeText(code);
      document.getElementById('copy-status').textContent = jmPhrase(6);
    } catch (_) {
      document.getElementById('copy-status').textContent = jmPhrase(7);
    }
  };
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
  window.addEventListener("hashchange", render);
})();
