var CACHE='tide-94702';
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(['./','assets/portraits-85.webp','assets/mates-87.webp','assets/giants-88.webp','assets/captains-89.webp','assets/claws-85.webp','fonts/Jua.ttf','fonts/CinzelDecorative.ttf','js/tide-sim.js?v=9.47.0','js/tide-art.js?v=9.47.0','js/tide-link.js?v=9.47.0','js/tide.js?v=9.47.0&rev=2','js/tide-board.js?v=9.47.0','tide.svg','tide.webmanifest']);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(a){return Promise.all(a.filter(function(n){return /^(eggwar-v[\d.]+|tide-\d+)$/.test(n)&&n!==CACHE;}).map(function(n){return caches.delete(n);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET'||r.url.indexOf(self.registration.scope)!==0)return;
var u=new URL(r.url),root=new URL(self.registration.scope).pathname;if(u.pathname!==root&&!/\/(assets\/[a-z]+-8[45789]\.webp|index\.html|tide\.(svg|webmanifest)|js\/tide[^/]*\.js|fonts\/(?:Jua|CinzelDecorative)\.ttf)$/.test(u.pathname))return;
e.respondWith(caches.open(CACHE).then(function(c){return r.mode==='navigate'?fetch(r,{cache:'no-cache'}).catch(function(){return c.match('./');}):c.match(r).then(function(a){return a||fetch(r);});}));});


