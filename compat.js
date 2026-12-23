// 古いiPad（Safari 12以降）で足りない機能を補う。ES5だけで書く
(function(){
  var box=document.getElementById('trouble');
  function trouble(m){box.hidden=false;box.textContent='うまく動いていません。この画面の写真を送ってください。［'+m+'］ '+(navigator.userAgent.match(/(OS [\d_]+|Version\/[\d.]+|CriOS\/[\d.]+|Chrome\/[\d.]+)/g)||[navigator.userAgent]).join(' ')}
  window.addEventListener('error',function(e){if(e.message&&e.message!=='Script error.')trouble(e.message+' '+(e.filename||'').split('/').pop()+':'+e.lineno)});
  window.addEventListener('unhandledrejection',function(e){var r=e.reason;trouble(r&&(r.message||r.code)||String(r))});
  if(!Object.fromEntries)Object.fromEntries=function(a){var o={};Array.from(a).forEach(function(x){o[x[0]]=x[1]});return o};
  // 小窓
  if(!window.HTMLDialogElement||!HTMLDialogElement.prototype.showModal||window.TEST_OLD_DIALOG){
    Array.prototype.forEach.call(document.querySelectorAll('dialog'),function(d){
      Object.defineProperty(d,'open',{configurable:true,get:function(){return d.hasAttribute('open')}});
      d.showModal=function(){d.setAttribute('open','');d.classList.add('old');d.scrollTop=0};
      d.close=function(){if(!d.hasAttribute('open'))return;d.removeAttribute('open');d.classList.remove('old');d.dispatchEvent(new Event('close'))};
    });
  }
  // flexのgapがないとき
  var t=document.createElement('div');t.style.cssText='display:flex;flex-direction:column;gap:1px;position:absolute;visibility:hidden';
  t.appendChild(document.createElement('div'));t.appendChild(document.createElement('div'));document.body.appendChild(t);
  if(t.scrollHeight!==1)document.documentElement.classList.add('nogap');document.body.removeChild(t);
  // 指とペンの入力
  if(!window.PointerEvent||window.TEST_NO_POINTER){
    var pad=document.getElementById('pad'),send=function(type,p){var e=new Event(type,{bubbles:true,cancelable:true});
      e.clientX=p.clientX;e.clientY=p.clientY;e.pointerId=p.identifier;e.pointerType=p.touchType==='stylus'?'pen':'touch';pad.dispatchEvent(e)};
    [['touchstart','pointerdown'],['touchmove','pointermove'],['touchend','pointerup'],['touchcancel','pointercancel']].forEach(function(m){
      pad.addEventListener(m[0],function(e){e.preventDefault();Array.prototype.forEach.call(e.changedTouches,function(p){send(m[1],p)})},{passive:false})});
  }
})();
