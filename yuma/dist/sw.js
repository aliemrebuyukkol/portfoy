const prefix='yuma-'+self.registration.scope+'-'
const cacheName=prefix+'v38'
const files=['./','index.html','app.js','i18n.js','toolkit.js','toolkit.css','studio-collection.js','explore.js','films.js','motion-ui.css','atelier.css','paywall.js','paywall.css','tailor.js','notebook.js','supplies.js','supplies.css','tailor.css','plan.js','onboarding.js','onboarding.css','gifts.js','foundation.js','setup.js','setup.css','join.js','thread.js','thread.css','sequence.js','pockets.js','changes.js','garden.js','path.js','coach.js','decrease.js','calm.css','shelf.js','shelf.css','knits.js','hooks.js','samples.js','mini.js','mini-steps.js','mini-art.js','mini.css','row.js','row-art.js','first.js','first-motion.js','kitten.js','first.css','style.css','model.js','catalog.js','art.js','guides.js','player.js','motion.js','camera.js','illustration.js','hands.js','grips.js','exercise.js','depth.js','scenes.js','rehearsal.js','rehearsal.css','lesson.css','app.webmanifest',
 ...['heart','needles','hook','bloom'].flatMap(name=>['mp4','jpg'].map(ext=>'assets/film-'+name+'.'+ext)),
 ...['welcome.webp',...Array.from({length:12},(_,i)=>'gift'+i+'.webp'),...Array.from({length:6},(_,i)=>'pocket'+i+'.webp'),...Array.from({length:12},(_,i)=>'garden'+i+'.webp'),'mini0.webp','mini1.webp','hero.webp','cat.webp','room.webp','icon.png','small.png','pati.png','apple-touch-icon.png','yuma.svg',
 ...Array.from({length:72},(_,i)=>'chart'+i+'.webp'),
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
  const cached=await cache.match(e.request,{ignoreSearch:true})
  if(!cached)return fetch(e.request)
  const range=e.request.headers.get('Range')
  if(!range||!e.request.url.endsWith('.mp4'))return cached
  const match=/^bytes=(\d+)-(\d*)$/.exec(range)
  if(!match)return fetch(e.request)
  const data=await cached.blob(),start=Number(match[1]),end=match[2]?Math.min(data.size-1,Number(match[2])):data.size-1
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+data.size}})
  return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+data.size}})
 })())
})
