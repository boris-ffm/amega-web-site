/* AMEGA SOCIAL: the moving parts of the website. No tracking, no cookies, no requests to other servers. */
(() => {
const PEOPLE = {"l1":{"to":"r2","call":["Moin!","Moin!"],"reply":["Hallo!","Hello!"]},"l2":{"to":"r1","call":["Schöne Mütze!","Nice hat!"],"reply":["Selbst gestrickt.","Knitted it myself."]},"l3":{"to":"r3","call":["Gesehen!","I saw that!"],"reply":["Ich auch.","Same."]},"r1":{"to":"l1","call":["Spielst du mit?","Want to play?"],"reply":["Gleich!","In a minute!"]},"r2":{"to":"l3","call":["Kaffee?","Coffee?"],"reply":["Komme runter!","On my way!"]},"r3":{"to":"l2","call":["Wie war dein Tag?","How was your day?"],"reply":["Lang. Und deiner?","Long. And yours?"]},"la":{"call":["Wer hat geklopft?","Who knocked?"]},"ra":{"call":["Schöner Hof, oder?","Lovely courtyard, right?"]},"rb":{"call":["Bin schon wach!","I’m up already!"]},"lk":{"call":["Miau.","Meow."]}};
const ORDER = ["l2","r2","r3","r1","l3","l1"];
const MOUTH = {"closed":"M53 66Q60 73 67 66","open":"M52 65Q60 63 68 65Q67 77 60 77Q53 77 52 65Z"};
const EN = document.documentElement.lang === 'en', L = EN ? 1 : 0;
const say = (de, en) => (EN ? en : de);
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const site = $('.site'), motion = matchMedia('(prefers-reduced-motion: reduce)');
let quiet = false;

// Opened straight from a folder, links to directories need the file name.
if (location.protocol === 'file:') $$('a[href]').forEach((a) => { const h = a.getAttribute('href'); if (/^\.{0,2}\/?.*\/$/.test(h) && !/^\w+:/.test(h)) a.setAttribute('href', h + 'index.html'); });

const setMouth = (el, open) => { const m = $('.mund', el); if (m) { m.setAttribute('d', open ? MOUTH.open : MOUTH.closed); m.setAttribute('fill', open ? '#212752' : 'none'); } };

/* ---------- Courtyard ---------- */
const yard = $('.hof');
let timers = [], next = 0, flip = false;
const stopTalk = () => { timers.forEach(clearTimeout); timers = []; };
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const silent = () => quiet || motion.matches || !yard;

function speak(id, text, kind) {
  const win = $(`[data-w="${id}"]`, yard), cell = win.parentNode;
  $('.blase', cell)?.remove();
  win.classList.toggle('red', !!text); setMouth(win, !!text);
  if (!text) return;
  const b = document.createElement('div');
  b.className = 'blase ' + kind; b.setAttribute('aria-hidden', 'true'); b.textContent = text;
  cell.prepend(b);
}
const hush = () => $$('.blase', yard).forEach((b) => speak($('.win', b.parentNode).dataset.w, ''));

// The call flies across the yard as a curve that gets thin at both ends, like the one in the logo.
function arc(from, to) {
  const svg = $('.bogen', yard), H = yard.getBoundingClientRect();
  if (!from) { svg.setAttribute('class', 'bogen'); $('path', svg).setAttribute('d', ''); return; }
  const at = (id) => { const r = $(`[data-w="${id}"]`, yard).getBoundingClientRect(); return [(id[0] === 'l' ? r.right : r.left) - H.left, r.top + r.height * .45 - H.top]; };
  const [ax, ay] = at(from), [bx, by] = at(to), mx = (ax + bx) / 2, my = Math.min(ay, by) - 150;
  flip = !flip;
  $('path', svg).setAttribute('d', `M${ax} ${ay}Q${mx} ${my} ${bx} ${by}Q${mx} ${my + 38} ${ax} ${ay}Z`);
  svg.setAttribute('class', 'bogen ' + (ax < bx ? 'lr' : 'rl') + (flip ? 1 : 2));
}
function call(id) {
  const p = PEOPLE[id]; if (!p) return;
  stopTalk(); hush();
  speak(id, p.call[L], 'fragt'); arc(p.to && id, p.to);
  if (p.to) later(() => { speak(p.to, p.reply[L], 'sagt'); arc(p.to, id); }, 1500);
  later(() => { hush(); arc(); }, 4700);
  later(goOn, 5500);
}
function goOn() {
  if (silent()) return;
  if (document.hidden || yard.getBoundingClientRect().bottom < 0) { later(goOn, 1500); return; }
  call(ORDER[next++ % ORDER.length]);
}
function startTalk(ms) { stopTalk(); if (!silent()) later(goOn, ms); }

if (yard) {
  yard.addEventListener('click', (e) => {
    const win = e.target.closest('.win'); if (!win) return;
    const id = win.dataset.w, wasClosed = win.classList.contains('zu');
    if (/^(la|rb|lp|rp)$/.test(id)) {
      win.classList.toggle('zu');
      win.setAttribute('aria-label', wasClosed ? (PEOPLE[id] ? say('Nachbarn grüßen', 'Greet the neighbour') : say('Fensterladen schließen', 'Close the shutter')) : (PEOPLE[id] ? say('Am Fensterladen klopfen', 'Knock on the shutter') : say('Fensterladen öffnen', 'Open the shutter')));
      if (!wasClosed) { if (PEOPLE[id]) speak(id, ''); return; }
    }
    call(id);
  });
  // Eyes follow the pointer.
  let frame = 0;
  yard.addEventListener('mousemove', (e) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => $$('.blick', yard).forEach((g) => {
      const r = g.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, l = Math.hypot(dx, dy) || 1, w = Math.min(1, l / 60);
      g.setAttribute('transform', `translate(${(dx / l * 3.4 * w).toFixed(2)} ${(dy / l * 2.6 * w).toFixed(2)})`);
    }));
  });
  const mute = $('.btn.neben', yard);
  mute.addEventListener('click', () => {
    quiet = !quiet;
    site.classList.toggle('ruhe', quiet); mute.setAttribute('aria-pressed', quiet);
    mute.textContent = quiet ? say('Weiterreden', 'Keep talking') : say('Ruhe im Hof!', 'Quiet, please!');
    startTalk(300);
  });
  motion.addEventListener('change', () => startTalk(600));
  startTalk(2600);
}

/* ---------- Tin can phone ---------- */
const phone = $('.tel');
if (phone) {
  const string = $('.saite', phone), line = $('[data-saite]', phone), pair = $$('.p', phone);
  let speaker = 0, visible = false, wave = null, raf = 0;
  const pull = { a: 0, v: 0, x: .5, held: false };
  const swing = () => { if (!raf) raf = requestAnimationFrame(draw); };
  function draw() {
    raf = 0;
    if (!pull.held) { pull.v = (pull.v - pull.a * .34) * .945; pull.a += pull.v; }
    let alive = pull.held || Math.abs(pull.a) > .25 || Math.abs(pull.v) > .25, c = null;
    if (wave) { const q = (performance.now() - wave.t) / 1500; if (q > 1.15) wave = null; else { alive = true; c = wave.right ? 1000 - q * 1000 : q * 1000; } }
    const wide = 1 / Math.max(.3, Math.min(1, string.clientWidth / 620)); let d = '';
    for (let x = 0; x <= 1000; x += 10) {
      const u = x / 1000, shape = pull.held ? (u < pull.x ? u / pull.x : (1 - u) / (1 - pull.x)) : Math.sin(Math.PI * u);
      const edge = Math.min(1, u * 14, (1 - u) * 14), w = c === null ? 0 : Math.exp(-(((x - c) / (95 * wide)) ** 2)) * Math.sin((x - c) / (17 * wide)) * 21 * edge;
      d += (x ? 'L' : 'M') + x + ' ' + (63 + 6.5 * Math.sin(Math.PI * u) + pull.a * shape + w).toFixed(1);
    }
    line.setAttribute('d', d);
    if (alive) swing();
  }
  string.addEventListener('pointermove', (e) => {
    if (motion.matches) return;
    const r = string.getBoundingClientRect(), y = (e.clientY - r.top) / r.height * 130 - 63;
    if (Math.abs(y) < 34 || (pull.held && Math.abs(y) < 52)) { Object.assign(pull, { held: true, a: y, v: 0, x: Math.min(.92, Math.max(.08, (e.clientX - r.left) / r.width)) }); swing(); } else pull.held = false;
  });
  string.addEventListener('pointerleave', () => { pull.held = false; });
  setInterval(() => {
    if (!visible || quiet || motion.matches || document.hidden) return;
    speaker = 1 - speaker;
    pair.forEach((p, i) => { p.classList.toggle('red', i === speaker); setMouth(p, i === speaker); });
    wave = { t: performance.now(), right: speaker === 1 }; swing();
  }, 2900);
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(phone);
}

/* ---------- Shutters open when they come into view ---------- */
const shutters = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('auf'); shutters.unobserve(e.target); } }));
$$('[data-auf]').forEach((w) => shutters.observe(w));

/* ---------- Contact form: writes a draft in the visitor's own mail program ---------- */
const form = $('form');
if (form) {
  const MAIL = 'info@amega.social', who = $('#wer'), text = $('#text'), status = $('[role=status]', form), bubble = $('aside .blase');
  const letter = () => text.value.trim() + '\n\n' + who.value.trim();
  const fail = (field, message) => { field.setAttribute('aria-invalid', !!message); $('#' + field.id + '-f').textContent = message; return !!message; };
  const tell = (message) => { if (bubble.textContent === message) return; bubble.textContent = message; bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = ''; };
  who.addEventListener('input', () => { fail(who, ''); const first = who.value.trim().split(/\s+/)[0]; tell(first ? say(`Hallo, ${first}!`, `Hello, ${first}!`) : say('Moin! Wie heißt du?', 'Hi! What’s your name?')); });
  text.addEventListener('focus', () => tell(say('Ich höre zu.', 'I’m listening.')));
  text.addEventListener('input', () => fail(text, ''));
  function note(message) {
    status.innerHTML = '<div style="display:grid;justify-items:start;gap:14px;padding:20px 22px;border-radius:16px;background:#edeef3"><p></p><button type="button" class="btn" style="min-height:44px;padding:10px 20px;font-size:16px;background:#212752;color:#fff"></button></div>';
    $('p', status).textContent = message;
    const copy = $('button', status); copy.textContent = say('Nachricht kopieren', 'Copy message');
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(letter()); copy.textContent = say('Nachricht kopiert', 'Message copied'); }
      catch { $('p', status).textContent = say('Das Kopieren wurde blockiert. Markiere den Text im Formular und kopiere ihn dort.', 'Copying was blocked. Select the text in the form and copy it from there.'); }
    });
  }
  function draft(e) {
    e.preventDefault(); status.textContent = '';
    const a = fail(who, who.value.trim() ? '' : say('Gib deinen Namen ein, damit wir wissen, wer schreibt.', 'Enter your name so we know who is writing.'));
    const b = fail(text, text.value.trim() ? '' : say('Schreib zuerst eine Nachricht.', 'Write a message first.'));
    if (a || b) { (a ? who : text).focus(); return; }
    const topic = $('input[name=thema]:checked', form).nextElementSibling.textContent;
    location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(topic) + '&body=' + encodeURIComponent(letter().replace(/\r?\n/g, '\r\n'));
    note(say(`Dein E-Mail-Programm sollte jetzt den Entwurf zeigen. Falls nicht, kopiere deine Nachricht und sende sie an ${MAIL}.`, `Your e-mail program should now show the draft. If it doesn’t, copy your message and send it to ${MAIL}.`));
    tell(say('Bis gleich!', 'See you soon!'));
  }
  form.addEventListener('submit', draft);
  $('.btn.haupt', form).addEventListener('click', draft);
}
})();
