const english = {
  join: 'Notify me if it launches',
  navCollection: 'Collection',
  classification: 'THE STRANGE TAKES SHAPE',
  titleFirst: 'An ambient lamp.',
  titleSecond: 'A specimen inside.',
  intro: 'Every Anomalie Labs lamp contains a collectible anomaly. Switch on The Watcher, our first specimen, and its violet eye emerges from the dark.',
  discover: 'Meet The Watcher',
  heroNote: 'Get prototype photos and an alert if the first batch goes ahead. Free to join. No order required.',
  stageSpecimen: '001 / THE WATCHER',
  concept: 'AI CONCEPT RENDER',
  stageLabel: 'The Watcher lamp · prototype in development',
  replay: 'Replay the reveal',
  inspect: 'Inspect in 3D',
  left: 'Left',
  right: 'Right',
  lightOn: 'Light on',
  detail: 'CONCEPT DETAIL',
  collectionTitle: 'The light is a warning.',
  collectionBody: 'In the world of Anomalie Labs, each colour and symbol signals a specimen class. The Watcher opens the archive. A second case file is under investigation.',
  palette: 'Lab lighting',
  watcherLink: 'Open The Watcher case file',
  red: 'Red',
  dangerous: 'Dangerous',
  green: 'Green',
  mutating: 'Mutating',
  blue: 'Blue',
  dormant: 'Dormant',
  dormantNote: '“No movement observed. May awaken.”',
  futureClass: 'Proposed class',
  file: 'CASE FILE 001',
  fileTwo: 'CASE FILE 002',
  research: 'Under investigation.',
  specimenName: 'Specimen',
  unknown: 'To be determined',
  toFollow: 'To be continued.',
  fieldNote: '“When the lights go out, the iris is the last thing you can make out.”',
  partSpecimen: 'The creature',
  partSpecimenDesc: 'A violet eye surrounded by dark tentacles.',
  partCapsule: 'The capsule',
  partCapsuleDesc: 'A clear enclosure that keeps the specimen in view.',
  partBase: 'The base',
  partBaseDesc: 'A violet glow rising through the capsule.',
  dossierBody: 'The prototype is in development. Its first photos will show how the lamp looks switched on and off.',
  class: 'Class',
  strange: 'Strange',
  lightLabel: 'Light signature',
  violet: 'Violet',
  joinUpper: 'WAITLIST',
  waitTitle: 'Follow the making of The Watcher.',
  waitBody: 'You’ll get the first photos when the prototype is ready. If the first batch goes ahead, we’ll let you know by email.',
  email: 'Email address',
  consent: 'I agree to receive email updates about The Watcher.',
  submit: 'Join the waitlist',
  noOrder: 'Free to join. No order required.',
  earlyLink: 'Waitlist opening soon',
  earlyNote: 'The waitlist will open soon to share the first prototype photos and announce the first batch if it goes ahead.',
  earlyTitle: 'The Watcher waitlist opens soon.',
  privacy: 'Privacy',
  footer: 'Fictional universe · Concept art',
  close: 'Close',
  privacyText: 'With your consent, we use your email address and chosen language to share Watcher updates during the waitlist campaign. Access is limited to the people managing the waitlist and its hosting providers. You can leave at any time using the personal link shown after signing up.',
  privacyExternal: 'With your consent, Anomalie Labs uses your email address and chosen language to share Watcher updates during the waitlist campaign. Formspree processes the form. You can unsubscribe at any time by emailing the contact below.',
  privacyRights: 'Use the contact below to request access, correction or deletion, or to exercise your other rights. You can also lodge a complaint with the French data protection authority (CNIL).',
  heroAlt: 'AI render of the complete Watcher lamp on a desk, with a creature inside a violet-lit capsule',
  macroAlt: 'Concept art close-up of the violet iris and tentacles'
};
const textNodes = [...document.querySelectorAll('[data-i],[data-alt]')];
const french = Object.fromEntries(textNodes.map(node => node.dataset.i ?
  [node.dataset.i, node.textContent] : [node.dataset.alt, node.alt]));
const labels = {
  fr: {
    pending: 'Inscription en cours…', success: 'Tu es sur la liste du Watcher.', error: 'Le formulaire est momentanément indisponible. Réessaie dans un instant.',
    invalid: 'Vérifie ton adresse e-mail et coche la case pour t’inscrire.', leave: 'Lien de retrait à conserver',
    loading: 'Ouverture de la vue 3D…', opened: 'Glisse pour faire pivoter le modèle.', failed: 'Vue 3D indisponible sur cet appareil.',
    back: 'Revenir au visuel', lightOff: 'Lumière éteinte', left: 'Pivoter à gauche', right: 'Pivoter à droite',
    scan: 'Balayage de la capsule…',
    pauseEffects: 'Mettre les effets en pause', resumeEffects: 'Reprendre les effets',
    removed: 'Ton inscription a été retirée.', confirm: 'Retirer mon inscription', contact: 'Responsable et contact'
  },
  en: {
    pending: 'Signing up…', success: 'You’re on The Watcher waitlist.', error: 'The form is temporarily unavailable. Please try again in a moment.',
    invalid: 'Check your email address and tick the box to sign up.', leave: 'Save your removal link',
    loading: 'Opening the 3D view…', opened: 'Drag to rotate the model.', failed: 'The 3D view is unavailable on this device.',
    back: 'Back to the render', lightOff: 'Light off', left: 'Rotate left', right: 'Rotate right',
    scan: 'Scanning the capsule…',
    pauseEffects: 'Pause motion effects', resumeEffects: 'Resume motion effects',
    removed: 'You’ve been removed from the waitlist.', confirm: 'Remove me from the waitlist', contact: 'Data controller and contact'
  }
};

const form = document.querySelector('#signup');
const usesFormspree = form?.dataset.provider === 'formspree';
const status = document.querySelector('#form-status');
const button = form?.querySelector('button[type="submit"]');
const email = form?.querySelector('#email');
const languageButtons = document.querySelectorAll('[data-lang]');
const inspect = document.querySelector('#inspect');
const replay = document.querySelector('#replay');
const motion = document.querySelector('#motion');
const stage = document.querySelector('.stage');
const scene = document.querySelector('.viewer');
const photo = document.querySelector('.stage-photo');
const poster = photo.querySelector('img');
const beam = document.querySelector('.scan-beam');
const controls = document.querySelector('.view-controls');
const viewerStatus = document.querySelector('#viewer-status');
const inspectLabel = inspect.querySelector('[data-i]');
const light = document.querySelector('#light');
const left = document.querySelector('#rotate-left');
const right = document.querySelector('#rotate-right');
const privacy = document.querySelector('#privacy');
const contact = document.querySelector('#privacy-contact');
const privacyRights = document.querySelector('#privacy-rights');
const params = new URLSearchParams(location.search);
const removalToken = usesFormspree ? null : new URLSearchParams(location.hash.slice(1)).get('remove');
let stored;
try { stored = localStorage.getItem('anomalie-language'); } catch {}
let lang = ['fr', 'en'].includes(params.get('lang')) ? params.get('lang') : stored;
if (!['fr', 'en'].includes(lang)) lang = /^fr\b/i.test(navigator.language) ? 'fr' : 'en';
let formState = '';
let removalLink = '';
let viewerState = 'photo';
let viewer;
let lit = true;
let legal;
const t = key => (lang === 'fr' ? french : english)[key];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let pauseRequested = false;
try { pauseRequested = localStorage.getItem('anomalie-pause-effects') === 'true'; } catch {}
const effectsPaused = () => pauseRequested || reducedMotion.matches;

function renderFormStatus() {
  if (!status) return;
  status.replaceChildren();
  if (!formState) return;
  status.append(labels[lang][formState]);
  if (removalLink) {
    const link = document.createElement('a');
    link.href = removalLink;
    link.textContent = labels[lang].leave;
    status.append(' ', link);
  }
}

function renderViewer() {
  viewerStatus.textContent = viewerState === 'photo' ? t('stageLabel') : labels[lang][viewerState];
  inspectLabel.textContent = viewerState === 'opened' ? labels[lang].back : t('inspect');
  light.textContent = lit ? t('lightOn') : labels[lang].lightOff;
  left.setAttribute('aria-label', labels[lang].left);
  right.setAttribute('aria-label', labels[lang].right);
}

function renderLegal() {
  if (!contact) return;
  contact.hidden = !legal?.controller || !legal?.contact;
  privacyRights.hidden = contact.hidden;
  if (contact.hidden) return;
  const link = document.createElement('a');
  link.href = 'mailto:' + legal.contact;
  link.textContent = legal.contact;
  contact.replaceChildren(labels[lang].contact + ' — ' + legal.controller + '. ', link);
}

function renderLanguage() {
  document.documentElement.lang = lang;
  document.title = lang === 'fr' ? 'Anomalie Labs — Lampes de spécimens' : 'Anomalie Labs — Specimen Lamps';
  for (const node of textNodes) {
    if (node.dataset.alt) node.alt = t(node.dataset.alt);
    else node.textContent = t(node.dataset.i);
  }
  for (const item of languageButtons) item.setAttribute('aria-pressed', String(item.dataset.lang === lang));
  if (email) email.placeholder = lang === 'fr' ? 'toi@exemple.fr' : 'you@example.com';
  if (form && removalToken) button.textContent = labels[lang].confirm;
  renderViewer();
  renderFormStatus();
  renderLegal();
  renderMotion();
}

for (const item of languageButtons) item.addEventListener('click', () => {
  lang = item.dataset.lang;
  try { localStorage.setItem('anomalie-language', lang); } catch {}
  if (params.has('lang')) {
    params.set('lang', lang);
    history.replaceState(null, '', location.pathname + '?' + params + location.hash);
  }
  renderLanguage();
});

function showPoster() {
  scene.hidden = controls.hidden = true;
  photo.hidden = false;
  stage.classList.remove('is-viewing');
  inspect.setAttribute('aria-pressed', 'false');
  viewerState = 'photo';
  renderViewer();
}

function stopScan() {
  stage.classList.remove('is-scanning');
  if (viewerState === 'scan') {
    viewerState = 'photo';
    renderViewer();
  }
}

function resetStageTilt() {
  for (const property of ['--tilt-x', '--tilt-y', '--light-x', '--light-y']) stage.style.removeProperty(property);
}

function renderMotion() {
  const paused = effectsPaused();
  document.documentElement.classList.toggle('effects-paused', paused);
  motion.hidden = reducedMotion.matches;
  const label = paused ? labels[lang].resumeEffects : labels[lang].pauseEffects;
  motion.setAttribute('aria-label', label);
  motion.title = label;
  replay.disabled = paused;
  if (paused) {
    stopScan();
    resetStageTilt();
  }
}

function playScan() {
  if (effectsPaused() || viewerState === 'loading') return;
  showPoster();
  stopScan();
  // Restart the same CSS timeline when the visitor replays the reveal.
  void beam.offsetWidth;
  viewerState = 'scan';
  stage.classList.add('is-scanning');
  renderViewer();
}

beam.addEventListener('animationend', stopScan);
replay.addEventListener('click', () => {
  playScan();
  if (stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: 'center' });
});
motion.addEventListener('click', () => {
  pauseRequested = !pauseRequested;
  try { localStorage.setItem('anomalie-pause-effects', String(pauseRequested)); } catch {}
  renderMotion();
});
reducedMotion.addEventListener('change', renderMotion);
const palette = document.querySelector('.light-palette');
const spectrum = palette.closest('.spectrum-band');
const swatches = palette.querySelectorAll('[data-spectrum]');
for (const swatch of swatches) {
  swatch.addEventListener('click', () => {
    spectrum.dataset.colour = swatch.dataset.spectrum;
    for (const item of swatches) item.setAttribute('aria-pressed', String(item === swatch));
  });
}
palette.hidden = false;
const ambientSections = document.querySelectorAll('[data-ambient]');
if ('IntersectionObserver' in window) {
  const ambientObserver = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('in-view', entry.isIntersecting);
  });
  ambientSections.forEach(section => ambientObserver.observe(section));
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      revealObserver.unobserve(entry.target);
      if (entry.target === stage) {
        poster.decode().then(() => { if (viewerState === 'photo') playScan(); }).catch(() => {});
      } else {
        entry.target.classList.add('entered');
      }
    }
  }, { threshold: .42 });
  revealObserver.observe(stage);
  document.querySelectorAll('.reveal-on-scroll').forEach(element => revealObserver.observe(element));
} else {
  ambientSections.forEach(section => section.classList.add('in-view'));
}

if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  stage.addEventListener('pointermove', event => {
    if (effectsPaused() || viewerState === 'opened') return;
    const box = stage.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    stage.style.setProperty('--tilt-x', (x - .5) * 12 + 'deg');
    stage.style.setProperty('--tilt-y', (.5 - y) * 8 + 'deg');
    stage.style.setProperty('--light-x', x * 100 + '%');
    stage.style.setProperty('--light-y', (38 + y * 48) + '%');
  });
  stage.addEventListener('pointerleave', resetStageTilt);
}

inspect.addEventListener('click', async () => {
  if (viewerState === 'opened') {
    showPoster();
    return;
  }
  stopScan();
  viewerState = 'loading';
  inspect.disabled = true;
  renderViewer();
  try {
    const { createViewer } = await import('./viewer.js');
    scene.hidden = false;
    viewer ??= createViewer(scene);
    viewer.resize();
    photo.hidden = true;
    stage.classList.add('is-viewing');
    controls.hidden = false;
    inspect.setAttribute('aria-pressed', 'true');
    viewerState = 'opened';
    if (scene.getBoundingClientRect().top < 0) scene.scrollIntoView({ block: 'center' });
  } catch {
    scene.hidden = true;
    viewerState = 'failed';
  } finally {
    inspect.disabled = false;
    renderViewer();
  }
});
left.addEventListener('click', () => viewer.rotate(-.32));
right.addEventListener('click', () => viewer.rotate(.32));
light.addEventListener('click', () => {
  lit = viewer.toggleLight();
  light.setAttribute('aria-pressed', String(lit));
  renderViewer();
});

if (privacy) {
  document.querySelector('#privacy-open').addEventListener('click', () => privacy.showModal());
  if (usesFormspree) {
    legal = { controller: privacy.dataset.controller, contact: privacy.dataset.contact };
  } else {
    fetch('/api/privacy').then(response => response.json()).then(data => { legal = data; renderLegal(); }).catch(() => {});
  }
}

if (form && removalToken) {
  email.disabled = true;
  form.querySelector('label[for=email]').hidden = email.hidden = true;
  form.querySelector('.consent').hidden = true;
  form.elements.consent.disabled = true;
  document.querySelector('#waitlist').scrollIntoView();
}
renderLanguage();

form?.addEventListener('submit', async event => {
  event.preventDefault();
  formState = 'pending';
  removalLink = '';
  renderFormStatus();
  button.disabled = true;
  try {
    let response;
    if (usesFormspree) {
      const body = new FormData(form);
      body.set('lang', lang);
      response = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body });
    } else {
      response = await fetch(removalToken ? '/api/remove' : '/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(removalToken ? { token: removalToken } : {
          email: email.value, lang, company: form.elements.company.value, consent: form.elements.consent.checked
        })
      });
    }
    if (response.ok) {
      const { token } = usesFormspree ? {} : await response.json();
      formState = removalToken ? 'removed' : 'success';
      if (token) removalLink = '/?' + new URLSearchParams({ lang }) + '#remove=' + token;
      form.reset();
    } else {
      formState = response.status === 400 && !removalToken ? 'invalid' : 'error';
    }
  } catch {
    formState = 'error';
  } finally {
    button.disabled = formState === 'removed';
    renderFormStatus();
  }
});
