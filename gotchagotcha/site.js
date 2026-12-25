/* Shared by the intro page and the comparison page. */
'use strict';
// THE SWITCH: set to true once the app is public on Google Play. Until then the store button reads "coming soon".
const RELEASED = false;

const KO = ((navigator.languages && navigator.languages[0]) || navigator.language || 'ko').toLowerCase().startsWith('ko');
const tr = (ko, en) => (KO ? ko : en);

/** The Play page. Visits that come from a share (`?s=…` or `?g=…`) carry it in the install referrer. */
function storeUrl() {
  const q = new URLSearchParams(location.search);
  const g = (q.get('g') || '').toLowerCase();
  let url = 'https://play.google.com/store/apps/details?id=com.gotchagotcha';
  if (q.has('s') || q.has('g')) url += '&referrer=utm_source%3Dshare';
  // game ids are letters, one has a digit (connect4)
  if (/^[a-z][a-z0-9]{0,19}$/.test(g)) url += '%26utm_campaign%3D' + g;
  return url;
}

// Korean is written in the pages; other browsers get the English of data-en / data-en-alt.
if (!KO) {
  document.documentElement.lang = 'en';
  for (const e of document.querySelectorAll('[data-en]')) e.textContent = e.dataset.en;
  for (const e of document.querySelectorAll('[data-en-alt]')) e.alt = e.dataset.enAlt;
  for (const e of document.querySelectorAll('[data-en-src]')) e.src = e.dataset.enSrc;
}
for (const a of document.querySelectorAll('[data-store]')) {
  if (RELEASED) {
    a.href = storeUrl();
    a.rel = 'noopener noreferrer';
    a.textContent = tr('Google Play에서 설치하기', 'Install from Google Play');
  } else {
    a.removeAttribute('href');
    a.setAttribute('aria-disabled', 'true');
    a.textContent = tr('곧 출시돼요', 'Coming soon');
  }
}
for (const e of document.querySelectorAll('[data-before-release]')) e.hidden = RELEASED;
