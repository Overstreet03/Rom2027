const key='rom2027-shell-1', home=new URL('./',self.location.href).href;
async function refresh(){
  const response=await fetch(home,{cache:'no-store'});
  if(!response.ok || !(await response.clone().text()).includes('id="mappe"')) throw Error('App unavailable');
  const cache=await caches.open(key);
  await cache.put(home,response.clone());
  return response;
}
self.addEventListener('install',e=>e.waitUntil(refresh().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.mode!=='navigate'||e.request.method!=='GET'||![home,home+'index.html'].includes(u.origin+u.pathname))return;
  const update=refresh();
  e.waitUntil(update.catch(()=>{}));
  e.respondWith(caches.open(key).then(async c=>{
    const saved=await c.match(home);
    if(!saved)return update.catch(()=>fetch(e.request));
    return Promise.race([update.catch(()=>saved),new Promise(resolve=>setTimeout(()=>resolve(saved),2200))]);
  }));
});