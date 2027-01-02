/* Nhận tin báo có mục chờ duyệt, kể cả khi trang đã đóng. Không cất gì, không đụng tới trang khác */
addEventListener('install',()=>skipWaiting())
addEventListener('activate',e=>e.waitUntil(clients.claim()))
addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
 e.waitUntil(Promise.all([registration.showNotification(d.t||'Chốt có mục chờ duyệt',{body:d.n||'Mở để xem',tag:'duyet',renotify:true,icon:'/icon.png',lang:'vi'}),Promise.resolve(navigator.setAppBadge?.(d.so||0)).catch(()=>{}),clients.matchAll({type:'window'}).then(l=>l.forEach(c=>c.postMessage('moi')))]))})
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(c=>new URL(c.url).pathname==='/duyet');return c?c.focus().then(()=>c.postMessage('xem')):clients.openWindow('/duyet')}))})
