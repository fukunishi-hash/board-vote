// 名簿と票を、この端末の中だけに保存する。外部には送信しない。
(function(){
  const K='vote-v1/',subs=[],meta={fromCache:false,hasPendingWrites:false};
  const all=()=>{const d={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(K))try{d[k.slice(K.length)]=JSON.parse(localStorage.getItem(k))}catch(e){}}return d};
  const snap=(p,d=all())=>({id:p.split('/').pop(),exists:p in d,data:()=>d[p],metadata:meta});
  const coll=c=>{const d=all(),a=Object.keys(d).filter(p=>p.startsWith(c+'/')).sort().map(p=>snap(p,d));return{docs:a,size:a.length,empty:!a.length,metadata:meta}};
  const fire=()=>subs.forEach(f=>f());
  const put=(p,v)=>{const j=JSON.stringify(v);localStorage.setItem(K+p,j);if(localStorage.getItem(K+p)!==j)throw{code:'unavailable'}};
  const doc=p=>({id:p.split('/').pop(),path:p,get:async()=>snap(p),
    set:async v=>{if(p.startsWith('votes/')&&localStorage.getItem(K+p))throw{code:'taken'};try{put(p,v)}catch(e){throw{code:'unavailable'}}fire()},
    delete:async()=>{localStorage.removeItem(K+p);fire()},acquire:async()=>({acquired:true}),
    onSnapshot:f=>{const g=()=>f(snap(p));subs.push(g);setTimeout(g)}});
  const db={doc,collection:c=>({add:async v=>{const r=doc(c+'/t'+Date.now().toString(36)+Math.random().toString(36).slice(2,8));await r.set(v);return r},
    onSnapshot:f=>{const g=()=>f(coll(c));subs.push(g);setTimeout(g)}})};
  addEventListener('storage',fire);
  // QRコードの # より後ろに入っている名簿を取り込む（# より後ろはサーバーへ送られない）
  const load=()=>loadRoster(location.hash);
  window.loadRoster=loadRoster;
  function loadRoster(text){
    const m=/(?:^|#)(r=[\w-]+)/.exec(String(text||'').trim());if(!m)return false;const h=m[1];
    try{
      const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h.slice(2).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
      if(localStorage.getItem(K+'config/roster')===JSON.stringify({h})&&coll('teachers').size)return true;
      const have=new Set(coll('teachers').docs.map(d=>d.data().name));let n=0;
      for(const [g,names] of o.t)for(const name of names.split(',')){n++;if(!have.has(name))put('teachers/k'+String(n).padStart(2,'0'),{name,order:n,...(g?{group:g+'年'}:{})})}
      put('config/contact',{name:o.c});put('config/roster',{h});fire();if(document.getElementById('contact'))contact();return true;
    }catch(e){console.error('名簿を読み込めませんでした',e);return false}
  }
  load();addEventListener('hashchange',()=>{load();contact()});
  const contact=()=>{const c=all()['config/contact'];document.getElementById('contact').textContent=(c?.name||'担当者')+'まで連絡ください'};
  const user={can:async()=>true,canEdit:async()=>true};
  window.claude={use:async n=>n==='db'?db:n==='user'?user:null};
  navigator.storage?.persist?.().catch(()=>{});
  document.addEventListener('DOMContentLoaded',()=>{contact();
    const touch=navigator.maxTouchPoints>1,app=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
    const s=document.getElementById('setup');if(touch&&!app&&location.hash&&!Object.keys(all()).some(p=>p.startsWith('votes/')))s.showModal();
    s.addEventListener('cancel',e=>e.preventDefault());document.getElementById('skip').onclick=()=>s.close();
  });
  document.addEventListener('click',async e=>{
    const id=e.target.id;
    if(id==='copyRoster'){let ok=false;try{await navigator.clipboard.writeText(location.hash.slice(1));ok=true}catch(x){}
      e.target.textContent=ok?'コピーしました':'コピーできませんでした'}
    if(id==='pasteRoster'){let t='';try{t=await navigator.clipboard.readText()}catch(x){}
      if(!loadRoster(t))document.getElementById('pasteErr').textContent='名簿が見つかりません。SafariでQRコードを開き、「名簿をコピー」を押してから、もう一度お試しください。'}
  });
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
