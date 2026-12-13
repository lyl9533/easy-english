const cacheName = 'easy-english-shell-1'
const assets = ['./','./index.html','./app.js','./backend.js','./courses.js','./icons.js','./style.css','./cat.svg',
  './cafe.svg','./icon-192.png','./icon-512.png','./app.webmanifest']
const urls = new Set(assets.map(path=>new URL(path,self.registration.scope).href))
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets)))
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for (const name of await caches.keys()){
      if(name.startsWith('easy-english-shell-')&&name!==cacheName)await caches.delete(name)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const req=event.request
  const url = new URL(req.url)
  url.hash=''
  if(req.mode==='navigate')url.search=''
  if(req.method!=='GET'||!urls.has(url.href))return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    try{
      const response=await fetch(req)
      if(response.ok)await cache.put(url.href,response.clone())
      return response
    }catch{
      return await cache.match(url.href)||Response.error()
    }
  })())
})
