const prefix='yuma-'+self.registration.scope+'-'
const cacheName=prefix+'v27'
const files=['./','index.html','app.js','plan.js','onboarding.js','onboarding.css','gifts.js','foundation.js','setup.js','setup.css','join.js','thread.js','thread.css','sequence.js','pockets.js','changes.js','garden.js','path.js','coach.js','decrease.js','calm.css','shelf.js','shelf.css','knits.js','hooks.js','samples.js','mini.js','mini-steps.js','mini-art.js','mini.css','row.js','row-art.js','first.js','first-motion.js','kitten.js','first.css','style.css','model.js','catalog.js','art.js','guides.js','player.js','motion.js','camera.js','illustration.js','hands.js','grips.js','exercise.js','depth.js','scenes.js','rehearsal.js','rehearsal.css','lesson.css','app.webmanifest',
 ...['welcome.webp',...Array.from({length:12},(_,i)=>'gift'+i+'.webp'),...Array.from({length:6},(_,i)=>'pocket'+i+'.webp'),...Array.from({length:12},(_,i)=>'garden'+i+'.webp'),'mini0.webp','mini1.webp','hero.webp','cat.webp','room.webp','icon.png','small.png','pati.png','apple-touch-icon.png','yuma.svg',
 ...Array.from({length:36},(_,i)=>'yarn'+i+'.webp'),
 ...[0,1,2,3].map(n=>'extra'+n+'.webp'),
 ...[0,1,2,3,4,5].map(n=>'item'+n+'.webp'),
 ...['Fraunces','DMSans'].flatMap(font=>[font+'_400Regular.woff',font+'_700Bold.woff'])].map(f=>'assets/'+f)]
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys()){
  if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
 }
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  return await cache.match(e.request,{ignoreSearch:true})||fetch(e.request)
 })())
})
