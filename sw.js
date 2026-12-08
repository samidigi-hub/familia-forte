/* Família Forte — service worker do site do cadastro
   Guarda a "casca" do app (tela e ícones) para abrir rápido e ser instalável.
   Os dados (cadastro, calendário) sempre vêm da internet, do back-end no Google. */
const VERSAO = 'familia-forte-v2';
const CASCA = ['./', './index.html', './Cadastro.html', './manifest.webmanifest',
  './icones/icone-192.png', './icones/icone-512.png', './icones/icone-maskable-512.png',
  './icones/apple-touch-icon.png', './icones/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(CASCA)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return; // back-end do Google: sempre online
  // Rede primeiro (pega a versão nova); sem internet, usa a cópia guardada
  e.respondWith(
    fetch(e.request).then(r => {
      const copia = r.clone();
      caches.open(VERSAO).then(c => c.put(e.request, copia));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./Cadastro.html')))
  );
});
