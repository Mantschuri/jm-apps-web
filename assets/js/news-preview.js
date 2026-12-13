// Same public edition as the app. No account, storage or answer requests.
const preview = document.querySelector('#news-preview');
const fields = preview.querySelector('fieldset');
const message = preview.querySelector('[role="status"]');

function renderQuestion(issue) {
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
        ? 'Richtig!'
        : 'Richtig wäre „' + item.answers[item.correctIndex].replace(/\.$/, '') + '“.';
      message.textContent = verdict + ' ' + item.explanation;
      try {
        const url = new URL(item.url);
        if (url.protocol !== 'https:' || url.username || url.password) return;
        const source = document.createElement('a');
        source.href = url.href;
        source.rel = 'noreferrer';
        source.textContent = 'Quelle bei ' + url.hostname.replace(/^www\./, '');
        message.append(' ', source);
      } catch { /* The explanation also works without a link. */ }
    });
    fields.append(button);
    return button;
  });
  fields.hidden = false;
  message.textContent = '';
  preview.querySelector('time').dateTime = issue.date;
  preview.querySelector('time').textContent = 'Ausgabe vom ' +
    new Date(start).toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'long' });
}

preview.addEventListener('toggle', async () => {
  if (!preview.open || !fields.hidden || preview.hasAttribute('aria-busy')) return;
  preview.setAttribute('aria-busy', 'true');
  message.textContent = 'Die Frage wird geladen …';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6500);
  try {
    const response = await fetch('../content/knowi/news/latest.json', {
      cache: 'no-cache', credentials: 'omit', signal: controller.signal,
    });
    if (!response.ok) throw new Error('Unavailable');
    renderQuestion(await response.json());
  } catch {
    message.textContent = 'Die aktuelle Frage ist gerade nicht verfügbar. Öffne in KNOWI das Tagesarchiv für frühere Ausgaben.';
  } finally {
    clearTimeout(timeout);
    preview.removeAttribute('aria-busy');
  }
});
preview.hidden = false;
if (location.hash === '#news-preview') preview.open = true;
