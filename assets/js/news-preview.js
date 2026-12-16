function jmPhrase(index) {
  const entries = {
  "14": [
    "Richtig!",
    "Correct!",
    "Bonne réponse !",
    "¡Correcto!"
  ],
  "15": [
    "Richtig wäre „",
    "The correct answer is “",
    "La bonne réponse est « ",
    "La respuesta correcta es «"
  ],
  "16": [
    "“.",
    "”.",
    " ».",
    "»."
  ],
  "17": [
    "Quelle bei ",
    "Source on ",
    "Source sur ",
    "Fuente en "
  ],
  "18": [
    "Ausgabe vom ",
    "Edition for ",
    "Édition du ",
    "Edición del "
  ],
  "19": [
    "de-DE",
    "en-GB",
    "fr-FR",
    "es-ES"
  ],
  "20": [
    "Die Frage wird geladen …",
    "Loading the question…",
    "Chargement de la question…",
    "Cargando la pregunta…"
  ],
  "21": [
    "Die aktuelle Frage ist gerade nicht verfügbar. Öffne in KNOWI das Tagesarchiv für frühere Ausgaben.",
    "Today’s question is unavailable. You can find earlier editions in KNOWI’s daily archive.",
    "La question du jour est indisponible. Retrouvez les éditions précédentes dans les archives de KNOWI.",
    "La pregunta de hoy no está disponible. Consulta ediciones anteriores en el archivo diario de KNOWI."
  ]
};
  return entries[index][{de:0, en:1, fr:2, es:3}[document.documentElement.lang] ?? 0];
}
// Same public edition as the app. No account, storage or answer requests.
const preview = document.querySelector('#news-preview');
const fields = preview.querySelector('fieldset');
const message = preview.querySelector('[role="status"]');

function renderQuestion(issue) {
  if ((issue.locale || 'de') !== document.documentElement.lang) throw new Error('Language mismatch');
  const now = Date.now();
  const start = Date.parse(issue.validFrom);
  const end = Date.parse(issue.validUntil);
  if (!(start <= now && now < end) || !Array.isArray(issue.items) || issue.items.length !== 10) {
    throw new Error('No current edition');
  }
  const questions = issue.items.filter(q => q && typeof q.question === 'string' &&
    Array.isArray(q.answers) && q.answers.length === 4 &&
    q.answers.every(a => typeof a === 'string' && a.trim()) &&
    Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 4 &&
    typeof q.explanation === 'string');
  const item = questions.find(q => q.question.length <= 180 &&
    q.answers.every(a => a.length <= 70)) || questions[0];
  if (!item) throw new Error('No suitable question');

  const legend = document.createElement('legend');
  legend.textContent = item.question;
  fields.replaceChildren(legend);
  const options = item.answers.map((answer, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = answer;
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      options.forEach(choice => choice.setAttribute('aria-disabled', 'true'));
      options[item.correctIndex].classList.add('correct');
      button.classList.add('chosen');
      const verdict = index === item.correctIndex
        ? jmPhrase(14)
        : jmPhrase(15) + item.answers[item.correctIndex].replace(/\.$/, '') + jmPhrase(16);
      message.textContent = verdict + ' ' + item.explanation;
      try {
        const url = new URL(item.url);
        if (url.protocol !== 'https:' || url.username || url.password) return;
        const source = document.createElement('a');
        source.href = url.href;
        source.rel = 'noreferrer';
        source.textContent = jmPhrase(17) + url.hostname.replace(/^www\./, '');
        message.append(' ', source);
      } catch { /* The explanation also works without a link. */ }
    });
    fields.append(button);
    return button;
  });
  fields.hidden = false;
  message.textContent = '';
  preview.querySelector('time').dateTime = issue.date;
  preview.querySelector('time').textContent = jmPhrase(18) +
    new Date(start).toLocaleDateString(jmPhrase(19), { timeZone: 'Europe/Berlin', dateStyle: 'long' });
}

preview.addEventListener('toggle', async () => {
  if (!preview.open || !fields.hidden || preview.hasAttribute('aria-busy')) return;
  preview.setAttribute('aria-busy', 'true');
  message.textContent = jmPhrase(20);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6500);
  try {
    const response = await fetch('/content/knowi/news/' + (document.documentElement.lang === 'de' ? '' : document.documentElement.lang + '/') + 'latest.json', {
      cache: 'no-cache', credentials: 'omit', signal: controller.signal,
    });
    if (!response.ok) throw new Error('Unavailable');
    renderQuestion(await response.json());
  } catch {
    message.textContent = jmPhrase(21);
  } finally {
    clearTimeout(timeout);
    preview.removeAttribute('aria-busy');
  }
});
preview.hidden = false;
if (location.hash === '#news-preview') preview.open = true;
