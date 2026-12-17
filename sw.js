/* عوالم الأبطال — Service Worker: شبكة أولًا لطلب الصفحة، كاش أولًا لبقية الملفات */
var CACHE='awalem-v10';
var ASSETS=['./','./index.html'];
self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS).catch(function(){})}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){if(k!==CACHE)return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  var nav=(e.request.mode==='navigate')||(e.request.destination==='document');
  if(nav){
    e.respondWith(
      fetch(e.request).then(function(res){
        try{var copy=res.clone();caches.open(CACHE).then(function(c){c.put('./index.html',copy)})}catch(_){}
        return res;
      }).catch(function(){
        return caches.match('./index.html').then(function(h){return h||caches.match('./')});
      })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function(hit){
      if(hit)return hit;
      return fetch(e.request).then(function(res){
        try{var copy=res.clone();caches.open(CACHE).then(function(c){c.put(e.request,copy)})}catch(_){}
        return res;
      });
    })
  );
});
