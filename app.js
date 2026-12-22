const en = {
  navCollection:'Collection', join:'Join the waitlist', classification:'THE STRANGE TAKES SHAPE', titleFirst:'Your setup.', titleSecond:'An anomaly.', intro:'Sculpted accessories for your headset, controller and phone.', discover:'Discover the concepts ↓', heroNote:'Sign up to discover the first prototypes. Free to join. No order required.', featured:'HEADSET + CONTROLLER STAND', concept:'AI CONCEPT', scroll:'Explore', collectionTitle:'Two anomalies to discover.', collectionBody:'A graphite and violet universe, imagined to transform your everyday objects.', development:'IN DEVELOPMENT', relicTitle:'Headset + controller stand', phoneTitle:'Phone stand', relicBody:'A bone-like column, claws and sculpted base to give your gear its place.', phoneBody:'A hand rising from rock, violet claws and a place for your screen.', interested:'I’m interested in this concept ↗', inspectionLabel:'3D INSPECTION', inspectionTitle:'From every angle.', inspectionBody:'Explore the digital research sculptures. Details and proportions will evolve before production.', relicShort:'Dual stand', phoneShort:'Phone', modelNote:'AI concept meshes · simplified 3D rendering', archiveLabel:'THE LAB ARCHIVES', archiveBody:'The first Anomalie Labs specimen returns as a luminous portal. A lamp concept still under investigation.', joinUpper:'WAITLIST', waitTitle:'The next anomaly starts here.', waitBody:'Get the first prototype photos and an alert if the collection goes ahead.', email:'Email address', interest:'Which concept would you like to see released first? (optional)', noPreference:'No preference', consent:'I agree to receive email updates about the Anomalie Labs collection.', submit:'Join the waitlist', noOrder:'Free to join. No order required.', privacy:'Privacy', footer:'Fictional universe · AI-generated visuals', close:'Close', privacyText:'With your consent, we use your email, language and optional concept preference to share collection updates and measure interest. Access is limited to the people managing the waitlist and its hosting providers. You can leave at any time using the personal link shown after signing up.', privacyExternal:'With your consent, Anomalie Labs uses your email, language and optional concept preference to share collection updates and measure interest. Formspree processes the form. You can leave at any time by contacting the address below.', privacyRights:'Use the contact below to request access, correction or deletion, or to exercise your other rights. You can also lodge a complaint with the French data protection authority (CNIL).', heroAlt:'AI concept render of a sculpted headset and controller stand in use', emptyAlt:'AI concept render of the empty headset and controller stand', phoneAlt:'AI concept of sculpted claws holding a smartphone', watcherAlt:'AI concept render of The Watcher in front of a glowing violet portal', earlyLink:'Waitlist opening soon', earlyNote:'The waitlist will open soon to share the first prototype photos.', earlyTitle:'The waitlist opens soon.'
};
Object.assign(en, {discover:'Explore in 3D ↓', equipped:'Equipped', empty:'Empty', showGear:'Headset + controller', modelNote:'Colorized AI concept meshes · illustrative 3D accessories'});
const nodes = [...document.querySelectorAll('[data-i],[data-alt]')];
const fr = Object.fromEntries(nodes.map(el => el.dataset.i ? [el.dataset.i, el.textContent] : [el.dataset.alt, el.alt]));
const messages = {
  fr:{ pending:'Inscription en cours…', success:'Tu es sur la liste Anomalie Labs.', error:'Le formulaire est momentanément indisponible. Réessaie dans un instant.', invalid:'Vérifie ton adresse e-mail et coche la case pour t’inscrire.', leave:'Lien de retrait à conserver', removed:'Ton inscription a été retirée.', confirm:'Retirer mon inscription', contact:'Responsable et contact', pause:'Mettre les effets en pause', resume:'Reprendre les effets', loading:'Chargement du concept 3D…', ready:'Glisse pour faire pivoter le modèle.', failed:'Vue 3D indisponible sur cet appareil.', left:'Pivoter à gauche', right:'Pivoter à droite' },
  en:{ pending:'Signing up…', success:'You’re on the Anomalie Labs waitlist.', error:'The form is temporarily unavailable. Please try again in a moment.', invalid:'Check your email address and tick the box to sign up.', leave:'Save your removal link', removed:'You’ve been removed from the waitlist.', confirm:'Remove me from the waitlist', contact:'Data controller and contact', pause:'Pause motion effects', resume:'Resume motion effects', loading:'Loading the 3D concept…', ready:'Drag to rotate the model.', failed:'The 3D view is unavailable on this device.', left:'Rotate left', right:'Rotate right' }
};
const form = document.querySelector('#signup');
const usesFormspree = form?.dataset.provider === 'formspree';
const status = document.querySelector('#form-status');
const submit = form?.querySelector('[type=submit]');
const email = form?.elements.email;
const interest = form?.elements.interest;
const privacy = document.querySelector('#privacy');
const contact = document.querySelector('#privacy-contact');
const privacyRights = document.querySelector('#privacy-rights');
const motion = document.querySelector('#motion');
const modelStatus = document.querySelector('#model-status');
const modelControls = document.querySelector('.model-controls');
const modelButtons = [...document.querySelectorAll('[data-model]')];
const gearToggle = document.querySelector('#gear-toggle');
const inspection = document.querySelector('.inspection');
const modelCanvas = document.querySelector('#model-canvas');
const modelFallback = document.querySelector('#model-fallback');
const params = new URLSearchParams(location.search);
const removalToken = usesFormspree ? null : new URLSearchParams(location.hash.slice(1)).get('remove');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let stored, pauseRequested = false;
try { stored = localStorage.getItem('anomalie-language'); pauseRequested = localStorage.getItem('anomalie-pause-effects') === 'true'; } catch {}
let lang = ['fr','en'].includes(params.get('lang')) ? params.get('lang') : stored;
if (!['fr','en'].includes(lang)) lang = /^fr\b/i.test(navigator.language) ? 'fr' : 'en';
let formState = '', removalLink = '', legal, view, modelState = '', selectedModel = 'relic';
let modelRequest = 0;
const t = key => messages[lang][key];
const effectsPaused = () => pauseRequested || reducedMotion.matches;
function renderStatus() {
  if (!status) return;
  status.replaceChildren();
  if (!formState) return;
  status.append(t(formState));
  if (removalLink) { const link = document.createElement('a'); link.href = removalLink; link.textContent = t('leave'); status.append(' ',link); }
}
function renderLegal() {
  if (!contact) return;
  contact.hidden = !legal?.controller || !legal?.contact;
  privacyRights.hidden = contact.hidden;
  if (contact.hidden) return;
  const link = document.createElement('a'); link.href = 'mailto:' + legal.contact; link.textContent = legal.contact;
  contact.replaceChildren(t('contact') + ' — ' + legal.controller + '. ', link);
}
function renderLanguage() {
  document.documentElement.lang = lang;
  document.title = lang === 'fr' ? 'Anomalie Labs — Accessoires sculptés' : 'Anomalie Labs — Sculpted Accessories';
  for (const node of nodes) { const value = (lang === 'fr' ? fr : en)[node.dataset.i || node.dataset.alt]; if (value === undefined) continue; if (node.dataset.alt) node.alt = value; else node.textContent = value; }
  for (const item of document.querySelectorAll('[data-lang]')) item.setAttribute('aria-pressed',String(item.dataset.lang === lang));
  if (email) email.placeholder = lang === 'fr' ? 'toi@exemple.fr' : 'you@example.com';
  if (form && removalToken) submit.textContent = t('confirm');
  document.querySelector('#rotate-left').setAttribute('aria-label',t('left'));
  document.querySelector('#rotate-right').setAttribute('aria-label',t('right'));
  renderStatus(); renderLegal(); renderMotion(); renderModelStatus();
}
for (const item of document.querySelectorAll('[data-lang]')) item.addEventListener('click',() => { lang = item.dataset.lang; try { localStorage.setItem('anomalie-language',lang); } catch {} if (params.has('lang')) { params.set('lang',lang); history.replaceState(null,'',location.pathname+'?'+params+location.hash); } renderLanguage(); });
function renderMotion() {
  const paused = effectsPaused(); document.documentElement.classList.toggle('effects-paused',paused);
  motion.hidden = reducedMotion.matches; motion.setAttribute('aria-label',t(paused?'resume':'pause')); motion.title = t(paused?'resume':'pause');
  if (paused) for (const el of document.querySelectorAll('[data-tilt]')) { el.style.removeProperty('--tilt-x'); el.style.removeProperty('--tilt-y'); }
  view?.setPaused(paused); scheduleScroll();
}
motion.addEventListener('click',() => { pauseRequested = !pauseRequested; try { localStorage.setItem('anomalie-pause-effects',String(pauseRequested)); } catch {} renderMotion(); });
reducedMotion.addEventListener('change',renderMotion);
const depths = [...document.querySelectorAll('[data-depth]')];
const cards = [...document.querySelectorAll('[data-scroll-card]')];
const inspectionScene = document.querySelector('.inspection-scene');
let frame;
function scheduleScroll() { if (!frame) frame = requestAnimationFrame(updateScroll); }
function updateScroll() {
  frame = undefined;
  if (effectsPaused()) return;
  const height = innerHeight;
  for (const element of depths) {
    const area = element.getBoundingClientRect();
    const previous = parseFloat(element.style.getPropertyValue('--depth')) || 0;
    const factor = innerWidth <= 700 ? .32 : 1;
    const offset = Math.max(-80,Math.min(80,(height*.5 - area.top + previous - area.height*.5) * Number(element.dataset.depth))) * factor;
    element.style.setProperty('--depth',offset+'px');
  }
  for (const element of cards) {
    const area = element.getBoundingClientRect();
    const entry = Math.max(0,Math.min(1,(area.top-height*.62)/(height*.48)));
    element.style.setProperty('--card-y',entry*38+'px'); element.style.setProperty('--card-r',entry*12+'deg');
  }
  const area = inspection.getBoundingClientRect();
  const progress = Math.max(0,Math.min(1,-area.top/Math.max(1,area.height-inspectionScene.offsetHeight)));
  inspection.style.setProperty('--orbit',progress*330+'deg'); inspection.style.setProperty('--glow',1+progress*.18);
  if (area.bottom > 0 && area.top < height) view?.setScroll(progress);
}
addEventListener('scroll',scheduleScroll,{passive:true}); addEventListener('resize',scheduleScroll);
if (matchMedia('(hover: hover) and (pointer: fine)').matches) for (const element of document.querySelectorAll('[data-tilt]')) {
  element.addEventListener('pointermove',event => { if (effectsPaused()) return; const rect = element.getBoundingClientRect(); element.style.setProperty('--tilt-y',((event.clientX-rect.left)/rect.width-.5)*8+'deg'); element.style.setProperty('--tilt-x',(.5-(event.clientY-rect.top)/rect.height)*7+'deg'); });
  element.addEventListener('pointerleave',() => { element.style.removeProperty('--tilt-x'); element.style.removeProperty('--tilt-y'); });
}
function renderModelStatus() { modelStatus.textContent = modelState ? t(modelState) : ''; }
async function loadModel(name) {
  const request = ++modelRequest; selectedModel = name;
  for (const item of modelButtons) item.setAttribute('aria-pressed',String(item.dataset.model === name));
  modelFallback.src = new URL('assets/'+(name==='phone'?'phone-claw.webp':'relic-in-use.webp'),document.baseURI).href;
  gearToggle.hidden = name !== 'relic';
  modelState = 'loading'; modelFallback.hidden = false; modelCanvas.hidden = true; modelControls.hidden = true; renderModelStatus();
  try {
    if (!view) { const { createViewer } = await import('./viewer.js?v=1512f3037e2b'); if (request !== modelRequest) return; view ??= createViewer(modelCanvas); view.setPaused(effectsPaused()); }
    await view.setModel(name);
    if (request !== modelRequest) return;
    view.setGear(gearToggle.getAttribute('aria-pressed') === 'true');
    modelState = 'ready'; modelFallback.hidden = true; modelCanvas.hidden = false; modelControls.hidden = false; scheduleScroll();
  } catch { if (request !== modelRequest) return; modelState = 'failed'; modelFallback.hidden = false; modelCanvas.hidden = true; modelControls.hidden = true; }
  renderModelStatus();
}
for (const item of modelButtons) item.addEventListener('click',() => loadModel(item.dataset.model));
gearToggle.addEventListener('click',() => {
  const equipped = gearToggle.getAttribute('aria-pressed') !== 'true';
  gearToggle.setAttribute('aria-pressed',String(equipped)); view?.setGear(equipped);
});
for (const item of document.querySelectorAll('[data-photo]')) item.addEventListener('click',() => {
  for (const button of document.querySelectorAll('[data-photo]')) button.setAttribute('aria-pressed',String(button===item));
  for (const image of document.querySelectorAll('[data-product-view]')) image.hidden = image.dataset.productView !== item.dataset.photo;
});
const observer = new IntersectionObserver(entries => { for (const entry of entries) if (entry.isIntersecting) { observer.disconnect(); if (!modelState) loadModel(selectedModel); } },{rootMargin:'180px'}); observer.observe(inspection);
document.querySelector('#rotate-left').addEventListener('click',() => view?.rotate(-.42)); document.querySelector('#rotate-right').addEventListener('click',() => view?.rotate(.42));
for (const link of document.querySelectorAll('.choose-product')) link.addEventListener('click',() => { if (interest && !removalToken) interest.value = link.dataset.product; });
if (privacy) {
  document.querySelector('#privacy-open').addEventListener('click',() => privacy.showModal());
  if (usesFormspree) legal = {controller:privacy.dataset.controller,contact:privacy.dataset.contact};
  else fetch('/api/privacy').then(response => response.json()).then(data => { legal=data; renderLegal(); }).catch(()=>{});
}
if (form && removalToken) {
  for (const name of ['email','interest','consent']) form.elements[name].disabled = true;
  for (const selector of ['label[for=email]','#email','label[for=interest]','#interest','.consent']) form.querySelector(selector).hidden = true;
  document.querySelector('#waitlist').scrollIntoView();
}
renderLanguage();
form?.addEventListener('submit',async event => {
  event.preventDefault(); formState='pending'; removalLink=''; renderStatus(); submit.disabled=true;
  try {
    let response;
    if (usesFormspree) { const body = new FormData(form); body.set('lang',lang); response = await fetch(form.action,{method:'POST',headers:{Accept:'application/json'},body}); }
    else response = await fetch(removalToken?'/api/remove':'/api/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(removalToken?{token:removalToken}:{email:email.value,lang,company:form.elements.company.value,consent:form.elements.consent.checked,interest:interest.value})});
    if (response.ok) { const { token } = usesFormspree?{}:await response.json(); formState=removalToken?'removed':'success'; if (token) removalLink='/?'+new URLSearchParams({lang})+'#remove='+token; form.reset(); }
    else formState=response.status===400&&!removalToken?'invalid':'error';
  } catch { formState='error'; } finally { submit.disabled=formState==='removed'; renderStatus(); }
});
