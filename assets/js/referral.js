function jmPhrase(index) {
  const entries = {
  "13": [
    "Diese Einladung ist unvollständig. Die App kannst du trotzdem entdecken.",
    "This invitation is incomplete. You can still explore the app.",
    "Cette invitation est incomplète. Vous pouvez tout de même découvrir l’application.",
    "La invitación está incompleta. Aun así, puedes descubrir la aplicación."
  ]
};
  return entries[index][{de:0, en:1, fr:2, es:3}[document.documentElement.lang] ?? 0];
}
(() => {
  'use strict';
  const url = new URL(window.location.href);
  const match = /^\/(?:[a-z]{2}\/)?(knowi|talumi)\/invite\/?$/.exec(url.pathname);
  const reference = url.searchParams.get('ref');
  if (!match || !/^[a-f0-9]{32}$/.test(reference || '')) {
    document.getElementById('referral-status').textContent = jmPhrase(13);
    return;
  }
  const brand = match[1];
  // Backend remains disabled until the owner's Phase-B activation. No cookies,
  // device fingerprint, recipient information or post-install attribution.
  const record = event => fetch('https://api.jm-apps.de/v1/referrals/events', {
    method:'POST', mode:'cors', credentials:'omit', keepalive:true,
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({brand,reference,event}),
  }).catch(() => {});
  record('link_opened');
  document.querySelectorAll('[data-referral-store]').forEach(link => {
    link.addEventListener('click', () => record('store_redirect'));
  });
})();
