function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(r) { for (var t = 1; t < arguments.length; t++) { var o = null != arguments[t] ? arguments[t] : {}; t % 2 ? ownKeys(Object(o), !0).forEach(function (t) { _defineProperty(r, t, o[t]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(r, Object.getOwnPropertyDescriptors(o)) : ownKeys(Object(o)).forEach(function (e) { Object.defineProperty(r, e, Object.getOwnPropertyDescriptor(o, e)); }); } return r; }
function _defineProperty(r, t, o) { return (t = _toPropertyKey(t)) in r ? Object.defineProperty(r, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : r[t] = o, r; }
function _toPropertyKey(r) { var o = _toPrimitive(r, "string"); return "symbol" == typeof o ? o : o + ""; }
function _toPrimitive(t, e) { if ("object" != typeof t && "function" != typeof t || !t) return t; for (var i, o, r = _toPrimitive.call, n = "undefined" != typeof Symbol && null != (i = t[Symbol.toPrimitive]), f = n ? 1 : 2; f--;) if ((n || "function" == typeof (i = "string" === e == !f ? t.valueOf : t.toString)) && ("object" != typeof (o = n ? r.call(i, t, e || "default") : r.call(i, t)) && "function" != typeof o || !o)) return o; throw new TypeError(n ? "@@toPrimitive must return a primitive value." : "Cannot convert object to primitive value"); }
// 名簿と票を、この端末の中だけに保存する。外部には送信しない。
(function (_navigator$storage, _navigator$storage$pe) {
  const K = 'vote-v1/',
    subs = [],
    meta = {
      fromCache: false,
      hasPendingWrites: false
    };
  const all = () => {
    const d = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith(K)) try {
        d[k.slice(K.length)] = JSON.parse(localStorage.getItem(k));
      } catch (e) {}
    }
    return d;
  };
  const snap = (p, d = all()) => ({
    id: p.split('/').pop(),
    exists: p in d,
    data: () => d[p],
    metadata: meta
  });
  const coll = c => {
    const d = all(),
      a = Object.keys(d).filter(p => p.startsWith(c + '/')).sort().map(p => snap(p, d));
    return {
      docs: a,
      size: a.length,
      empty: !a.length,
      metadata: meta
    };
  };
  const fire = () => subs.forEach(f => f());
  const put = (p, v) => {
    const j = JSON.stringify(v);
    localStorage.setItem(K + p, j);
    if (localStorage.getItem(K + p) !== j) throw {
      code: 'unavailable'
    };
  };
  const doc = p => ({
    id: p.split('/').pop(),
    path: p,
    get: async () => snap(p),
    set: async v => {
      if (p.startsWith('votes/') && localStorage.getItem(K + p)) throw {
        code: 'taken'
      };
      try {
        put(p, v);
      } catch (e) {
        throw {
          code: 'unavailable'
        };
      }
      fire();
    },
    delete: async () => {
      localStorage.removeItem(K + p);
      fire();
    },
    acquire: async () => ({
      acquired: true
    }),
    onSnapshot: f => {
      const g = () => f(snap(p));
      subs.push(g);
      setTimeout(g);
    }
  });
  const db = {
    doc,
    collection: c => ({
      add: async v => {
        const r = doc(c + '/t' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
        await r.set(v);
        return r;
      },
      onSnapshot: f => {
        const g = () => f(coll(c));
        subs.push(g);
        setTimeout(g);
      }
    })
  };
  addEventListener('storage', fire);
  // QRコードの # より後ろに入っている名簿を取り込む（# より後ろはサーバーへ送られない）
  const load = () => loadRoster(location.hash);
  window.loadRoster = loadRoster;
  function loadRoster(text) {
    const m = /(?:^|#)(r=[\w-]+)/.exec(String(text || '').trim());
    if (!m) return false;
    const h = m[1];
    try {
      const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h.slice(2).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
      if (localStorage.getItem(K + 'config/roster') === JSON.stringify({
        h
      }) && coll('teachers').size) return true;
      const have = new Set(coll('teachers').docs.map(d => d.data().name));
      let n = 0;
      for (const [g, names] of o.t) for (const name of names.split(',')) {
        n++;
        if (!have.has(name)) put('teachers/k' + String(n).padStart(2, '0'), _objectSpread({
          name,
          order: n
        }, g ? {
          group: g + '年'
        } : {}));
      }
      put('config/contact', {
        name: o.c
      });
      put('config/roster', {
        h
      });
      fire();
      if (document.getElementById('contact')) contact();
      return true;
    } catch (e) {
      console.error('名簿を読み込めませんでした', e);
      return false;
    }
  }
  load();
  addEventListener('hashchange', () => {
    load();
    contact();
  });
  const contact = () => {
    const c = all()['config/contact'];
    document.getElementById('contact').textContent = ((c === null || c === void 0 ? void 0 : c.name) || '担当者') + 'まで連絡ください';
  };
  const user = {
    can: async () => true,
    canEdit: async () => true
  };
  window.claude = {
    use: async n => n === 'db' ? db : n === 'user' ? user : null
  };
  (_navigator$storage = navigator.storage) === null || _navigator$storage === void 0 || (_navigator$storage$pe = _navigator$storage.persist) === null || _navigator$storage$pe === void 0 || _navigator$storage$pe.call(_navigator$storage).catch(() => {});
  document.addEventListener('DOMContentLoaded', () => {
    contact();
    const touch = navigator.maxTouchPoints > 1,
      app = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    const place = () => {
      document.getElementById('place').hidden = !touch || app || Object.keys(all()).some(p => p.startsWith('votes/'));
    };
    place();
    setInterval(place, 2000);
    const s = document.getElementById('setup');
    if (touch && !app && location.hash && !Object.keys(all()).some(p => p.startsWith('votes/'))) s.showModal();
    s.addEventListener('cancel', e => e.preventDefault());
    document.getElementById('skip').onclick = () => s.close();
  });
  document.addEventListener('click', async e => {
    const id = e.target.id;
    if (id === 'copyRoster') {
      let ok = false;
      try {
        await navigator.clipboard.writeText(location.hash.slice(1));
        ok = true;
      } catch (x) {}
      e.target.textContent = ok ? 'コピーしました' : 'コピーできませんでした';
    }
    if (id === 'pasteRoster') {
      let t = '';
      try {
        t = await navigator.clipboard.readText();
      } catch (x) {}
      if (!loadRoster(t)) document.getElementById('pasteErr').textContent = '名簿が見つかりません。SafariでQRコードを開き、「名簿をコピー」を押してから、もう一度お試しください。';
    }
  });
  // 名簿QRコードをカメラで読み取る。映像はこの端末の中だけで処理する
  const el = i => document.getElementById(i);
  let stream = null,
    timer = 0;
  const lib = () => window.jsQR ? Promise.resolve() : new Promise((y, n) => {
    const s = document.createElement('script');
    s.src = 'jsqr.js';
    s.onload = y;
    s.onerror = n;
    document.head.append(s);
  });
  const cv = document.createElement('canvas'),
    cx = cv.getContext('2d', {
      willReadFrequently: true
    });
  function read(src, w, h, max, crop) {
    // 中央を正方形に切り出すか、全体を縮めて読む
    const sw = crop ? Math.min(w, h) : w,
      sh = crop ? sw : h,
      k = Math.min(1, max / Math.max(sw, sh));
    cv.width = Math.round(sw * k);
    cv.height = Math.round(sh * k);
    cx.drawImage(src, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, cv.width, cv.height);
    const q = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, {
      inversionAttempts: 'dontInvert'
    });
    return q && q.data;
  }
  function stop() {
    clearTimeout(timer);
    stream === null || stream === void 0 || stream.getTracks().forEach(t => t.stop());
    stream = null;
    el('cam').srcObject = null;
    if (el('scan').open) el('scan').close();
  }
  function got(t) {
    if (!t) return false;
    if (loadRoster(t)) {
      stop();
      return true;
    }
    el('scanMsg').textContent = 'これは名簿のQRコードではありません。「名簿入り」のQRコードを写してください。';
    return false;
  }
  async function scan() {
    el('scanMsg').textContent = 'カメラを準備しています。';
    el('scan').showModal();
    try {
      await lib();
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: 'environment',
          width: {
            ideal: 1920
          },
          height: {
            ideal: 1080
          }
        }
      });
    } catch (e) {
      el('scanMsg').textContent = 'カメラを使えませんでした。「写真を撮って読み取る」を押してください。';
      return;
    }
    if (!el('scan').open) return stop();
    const v = el('cam');
    v.srcObject = stream;
    await v.play().catch(() => {});
    el('scanMsg').textContent = '読み取っています。ぴったり写ると自動で終わります。';
    let n = 0;
    const tick = () => {
      if (!stream) return;
      if (v.videoWidth) {
        n++;
        if (got(read(v, v.videoWidth, v.videoHeight, n % 2 ? 1080 : 800, true))) return;
      }
      timer = setTimeout(tick, 120);
    };
    tick();
  }
  document.addEventListener('DOMContentLoaded', () => {
    el('scanStop').onclick = stop;
    el('scan').addEventListener('close', stop);
    el('scanPhoto').onclick = () => el('scanFile').click();
    el('scanFile').onchange = async e => {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      el('scanMsg').textContent = '写真を読み取っています。';
      const u = URL.createObjectURL(f),
        i = new Image();
      try {
        await lib();
        i.src = u;
        await i.decode();
        for (const [m, c] of [[1200, false], [1200, true], [1800, false], [800, true], [1800, true]]) {
          const t = read(i, i.naturalWidth, i.naturalHeight, m, c);
          if (t && got(t)) return;
        }
        el('scanMsg').textContent = '読み取れませんでした。QRコードを大きく、まっすぐ、ピントを合わせて撮り直してください。';
      } catch (x) {
        el('scanMsg').textContent = '写真を読み込めませんでした。もう一度撮ってください。';
      } finally {
        URL.revokeObjectURL(u);
      }
    };
  });
  document.addEventListener('click', e => {
    if (e.target.id === 'scanRoster') scan();
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();