/* ---------------- the inquiry: where the line has come to its end, the visitor writes the next story ----------------
   The design system's form: a field that needs fixing turns its line to the error colour and says under it what to
   fix; the result is one sentence under the form (sent, in the success colour; or what happens instead). */
const form = $('#jy-form'), note = $('#jy-note'), sendBtn = $('.jy-send', form);
let sending = false, submitted = false;
function say(text, kind) { note.textContent = text; note.classList.toggle('err', kind === 'err'); note.classList.toggle('ok', kind === 'ok'); }
function fieldError(input, text) {
  const err = $('#' + input.id + '-err');
  input.setAttribute('aria-invalid', text ? 'true' : 'false');
  if (err) { err.textContent = text || ''; err.hidden = !text; }
}
['project', 'reply'].forEach((n) => form[n].addEventListener('input', () => { if (form[n].getAttribute('aria-invalid') === 'true') fieldError(form[n], ''); }));
// (editing after a successful send re-enables sending a new inquiry, while blocking accidental double-submits)
['input', 'change'].forEach((ev) => form.addEventListener(ev, () => { if (submitted) { submitted = false; sendBtn.disabled = false; } }));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (sending || submitted) return;
  if (form.elements.botcheck && form.elements.botcheck.checked) return;
  const value = (n) => String((form.elements[n] && form.elements[n].value) || '').trim();
  fieldError(form.project, ''); fieldError(form.reply, ''); say('');
  const bad = [];
  if (!value('project')) { fieldError(form.project, COPY.needProject); bad.push(form.project); }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('reply'))) { fieldError(form.reply, COPY.needEmail); bad.push(form.reply); }
  if (bad.length) { bad[0].focus(); return; }
  const f = COPY.form || {}, contact = COPY.mail || {};
  const songs = $$('input[name="song"]:checked', form).map((x) => x.value).join(', ');
  const lines = [
    [f.nameLabel, value('name')], [f.contactLabel, value('reply')], [f.projectLabel, value('project')],
    [f.songLabel, songs], [f.budgetLabel, value('budget')], [f.scheduleLabel, value('schedule')], [f.messageLabel, value('message')],
  ].filter((r) => r[0]).map((r) => r[0] + ': ' + (r[1] || '-'));
  const subject = (contact.mailSubject || 'TALETONE MUSIC') + ' · ' + value('project');
  const mailto = () => { location.href = 'mailto:' + contact.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n')); };
  // (sent: N4ML's line goes on to the sentence that says so, 56-line-tie)
  const done = () => { submitted = true; sendBtn.disabled = true; say(COPY.received, 'ok'); $('#jy-rewind').hidden = false; tieLine(); };
  if (!contact.formKey) { mailto(); return; }
  sending = true; sendBtn.disabled = true; say(COPY.sending);
  // (no answer in 20 seconds counts as not sent)
  const stop = new AbortController(), late = setTimeout(() => stop.abort(), 20000);
  fetch('https://api.web3forms.com/submit', {
    method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ access_key: contact.formKey, botcheck: false, subject, from_name: value('name') || value('reply'), replyto: value('reply'), message: lines.join('\n') }),
  }).then((r) => { if (!r.ok) throw new Error('send failed'); return r.json(); }).then((res) => {
    if (!res || !res.success) throw new Error('send failed');
  }).finally(() => { clearTimeout(late); sending = false; if (!submitted) sendBtn.disabled = false; })
    .then(done, () => { say(COPY.failed, 'err'); mailto(); });
});
$('#jy-rewind').addEventListener('click', () => {
  $('#jy-rewind').hidden = true; submitted = false; sendBtn.disabled = false; untieLine(); say(''); form.reset();
  go('pro');
});
