function jmPhrase(index) {
  const entries = {
  "8": [
    "Weiter mit KNOWI",
    "Continue with KNOWI",
    "Continuer avec KNOWI",
    "Continuar con KNOWI"
  ],
  "9": [
    "Öffne nach dem Download den ursprünglichen Link aus deiner Nachricht.",
    "After downloading, reopen the original link in your message.",
    "Après le téléchargement, rouvrez le lien initial du message.",
    "Después de la descarga, vuelve a abrir el enlace original del mensaje."
  ],
  "10": [
    "Dein Tagesquiz wartet.",
    "Your daily quiz is ready.",
    "Votre quiz du jour vous attend.",
    "Te espera tu quiz diario."
  ],
  "11": [
    "Gemeinsam macht’s mehr Spaß.",
    "It’s more fun together.",
    "À plusieurs, c’est encore mieux.",
    "En grupo es más divertido."
  ],
  "12": [
    "Bereit fürs Quizduell?",
    "Ready for a quiz duel?",
    "Prêt pour un duel ?",
    "¿Todo listo para el duelo?"
  ]
};
  return entries[index][{de:0, en:1, fr:2, es:3}[document.documentElement.lang] ?? 0];
}
/* Keep the original app link local. Only known KNOWI routes are accepted. */
(() => {
  const render = () => {
    const banner = document.querySelector('meta[name="apple-itunes-app"]');
    const status = document.getElementById('link-status');
    const title = document.getElementById('content-title');
    banner.content = 'app-id=6817281226';
    title.textContent = jmPhrase(8);
    status.textContent = jmPhrase(9);
    const params = new URLSearchParams(location.hash.slice(1));
    const target = params.get('link') || '';
    if (target.length > 6000 || !target.startsWith('/knowi/')) return;
    const url = new URL(target, location.origin);
    if (url.origin !== location.origin) return;
    const match = /^\/knowi\/(daily|friends|duel\/[^/]+)\/?$/.exec(url.pathname);
    if (!match) return;
    title.textContent = match[1] === 'daily' ? jmPhrase(10) : match[1] === 'friends' ? jmPhrase(11) : jmPhrase(12);
    status.textContent = '';
    banner.content += ', app-argument=' + url.href;
  };
  render();
  window.addEventListener('hashchange', render);
})();
