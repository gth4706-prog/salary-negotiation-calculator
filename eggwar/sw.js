var CACHE='tide-840';
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(['./','assets/beasts-84.webp','assets/isles-84.webp','assets/crew-84.webp','assets/strike-84.webp','assets/run-84.webp','assets/beach-84.webp','assets/king-84.webp','assets/deck-84.webp','assets/home-84.webp','fonts/DoHyeon.ttf','js/tide-sim.js?v=8.4.0','js/tide-art.js?v=8.4.0','js/tide-link.js?v=8.4.0','js/tide.js?v=8.4.0','js/tide-board.js?v=8.4.0','tide.svg','tide.webmanifest']);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(a){return Promise.all(a.filter(function(n){return /^(eggwar-v[\d.]+|tide-\d+)$/.test(n)&&n!==CACHE;}).map(function(n){return caches.delete(n);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET'||r.url.indexOf(self.registration.scope)!==0)return;
var u=new URL(r.url),root=new URL(self.registration.scope).pathname;if(u.pathname!==root&&!/\/(assets\/[a-z]+-84\.webp|index\.html|tide\.(svg|webmanifest)|js\/tide[^/]*\.js|fonts\/DoHyeon\.ttf)$/.test(u.pathname))return;
e.respondWith(caches.open(CACHE).then(function(c){return r.mode==='navigate'?fetch(r,{cache:'no-cache'}).catch(function(){return c.match('./');}):c.match(r).then(function(a){return a||fetch(r);});}));});


