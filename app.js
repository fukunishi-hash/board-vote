function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(r) { for (var t = 1; t < arguments.length; t++) { var o = null != arguments[t] ? arguments[t] : {}; t % 2 ? ownKeys(Object(o), !0).forEach(function (t) { _defineProperty(r, t, o[t]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(r, Object.getOwnPropertyDescriptors(o)) : ownKeys(Object(o)).forEach(function (e) { Object.defineProperty(r, e, Object.getOwnPropertyDescriptor(o, e)); }); } return r; }
function _defineProperty(r, t, o) { return (t = _toPropertyKey(t)) in r ? Object.defineProperty(r, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : r[t] = o, r; }
function _toPropertyKey(r) { var o = _toPrimitive(r, "string"); return "symbol" == typeof o ? o : o + ""; }
function _toPrimitive(t, e) { if ("object" != typeof t && "function" != typeof t || !t) return t; for (var i, o, r = _toPrimitive.call, n = "undefined" != typeof Symbol && null != (i = t[Symbol.toPrimitive]), f = n ? 1 : 2; f--;) if ((n || "function" == typeof (i = "string" === e == !f ? t.valueOf : t.toString)) && ("object" != typeof (o = n ? r.call(i, t, e || "default") : r.call(i, t)) && "function" != typeof o || !o)) return o; throw new TypeError(n ? "@@toPrimitive must return a primitive value." : "Cannot convert object to primitive value"); }
// Safari 16には、いちばん外側の { } に入れた関数から let や const が見えない不具合がある。関数で包む
(function () {
  const P = [["m01", "KOKUYO", "ヨクミエール", "細字"], ["m02", "KOKUYO", "ヨクミエール", "中字"], ["m03", "KOKUYO", "ヨクミエール", "太字"], ["m04", "KOKUYO", "ヨクミエール", "太字・角芯"], ["m05", "PILOT", "ボードマスター", "中細字・丸芯"], ["m06", "PILOT", "ボードマスター", "中字・丸芯"], ["m07", "PILOT", "ボードマスター", "中字・平芯"], ["m08", "PILOT", "ボードマスター", "太字・丸芯"], ["m09", "PILOT", "ボードマスター", "太字・平芯"], ["m10", "PILOT", "ボードマスター", "極太"], ["m11", "Pentel", "ノック式ホワイトボードマーカー", "中字・丸芯"], ["m12", "Pentel", "ノック式ホワイトボードマーカー", "太字・平芯"], ["m13", "Pentel", "ホワイトボードマーカータフ", "中字・丸芯"], ["m14", "Pentel", "ボードにフィット", "中字"], ["m15", "Pentel", "ボードにフィット", "太字"], ["m16", "UCHIDA", "MARVYホワイトボードマーカー", "筆"], ["m17", "UNI", "お知らセンサー", "中字・丸芯"], ["m18", "UNI", "お知らセンサー", "中字・角芯"], ["e01", "DEBIKA", "ホワイトボードイレーザー", "Mサイズ"], ["e02", "KOKUYO", "めくれるホワイトボード用イレーザーメクリーナ16", "Mサイズ"], ["e03", "KOKUYO", "めくれるホワイトボード用イレーザーメクリーナ16", "Lサイズ"], ["e04", "KOKUYO", "キレイが続くホワイトボードイレーザー＜マイクロフィット＞", "Mサイズ"], ["e05", "KOKUYO", "キレイが続くホワイトボードイレーザー＜マイクロフィット＞", "Lサイズ"], ["e06", "KOKUYO", "ホワイトボード用イレーザー", "中サイズ"], ["e07", "KOKUYO", "ホワイトボード用イレーザー", "大サイズ"], ["e08", "MagX", "ホワイトボードイレーザーラクリフ", "Mサイズ"], ["e09", "Nakabayashi", "ホワイトボードイレーザー", ""], ["e10", "PLUS", "ボードイレーザー", "グレー"], ["e11", "Raymay", "シートタイプはがせるイレーザー", ""]].map(([id, maker, name, kind]) => ({
    id,
    maker,
    name,
    kind,
    g: id[0],
    src: `img/${id}.jpg`
  }));
  const byId = Object.fromEntries(P.map(p => [p.id, p]));
  const $ = i => document.getElementById(i);
  const esc = s => String(s !== null && s !== void 0 ? s : '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const G = {
    m: 'マーカー',
    e: 'イレーザー'
  };
  const EMPTY = {
    view: 'home',
    tid: null,
    m: null,
    e: null,
    text: '',
    ink: [],
    tab: 'm',
    names: ''
  };
  let S = _objectSpread({}, EMPTY),
    teachers = [],
    votes = {},
    mode = 'each',
    gotT = false,
    gotV = false,
    db = null,
    canWrite = true,
    canEdit = true,
    peek = false,
    busy = false,
    thxTimer = 0,
    attempt = null;
  const tab = Math.random().toString(36).slice(2);
  const snap = () => {
    var _window$claude, _window$claude$snapsh;
    return (_window$claude = window.claude) === null || _window$claude === void 0 || (_window$claude = _window$claude.hot) === null || _window$claude === void 0 || (_window$claude$snapsh = _window$claude.snapshot) === null || _window$claude$snapsh === void 0 ? void 0 : _window$claude$snapsh.call(_window$claude, () => S);
  };
  const cap = p => `<i>${esc(p.maker)}</i><b>${esc(p.name)}</b>${p.kind ? `<em>${esc(p.kind)}</em>` : ''}`;
  const label = p => [p.maker, p.name, p.kind].filter(Boolean).join(' ');
  const inkSvg = ink => `<svg class="ink" viewBox="0 0 1000 560">${inkPaths(ink)}</svg>`;
  const inkPaths = ink => (Array.isArray(ink) ? ink : []).filter(s => typeof s === 'string' && /^[\d ,]+$/.test(s)).map(s => `<path d="M${s.includes(' ') ? s : s + ' ' + s}"/>`).join('');
  const voted = id => {
    var _votes$id;
    return !!((_votes$id = votes[id]) !== null && _votes$id !== void 0 && _votes$id.at);
  };

  /* ---- 画面 ---- */
  function show(v) {
    S.view = v;
    clearTimeout(thxTimer);
    for (const s of document.querySelectorAll('.view')) s.hidden = s.id !== v;
    scrollTo(0, 0);
    snap();
    if (v === 'home') drawHome();
    if (v === 'results') drawResults();
    if (v === 'manage') drawManage();
  }
  function drawHome() {
    const ready = gotT && gotV,
      todo = teachers.filter(t => !voted(t.id)),
      done = teachers.filter(t => voted(t.id));
    $('nTodo').textContent = ready ? todo.length + '人' : '';
    $('nDone').textContent = ready ? done.length + '人' : '';
    $('todo').innerHTML = !ready ? '' : [...new Set(todo.map(t => t.group || ''))].map(g => `<div class="grp"><h3>${esc(g)}</h3><div class="tags">${todo.filter(t => (t.group || '') === g).map(t => `<button class="tag" data-t="${esc(t.id)}">${esc(t.name)}</button>`).join('')}</div></div>`).join('') || `${teachers.length ? '<p class="empty">全員の投票が終わりました。</p>' : '<p class="empty">まだ名簿がありません。</p><p class="empty" style="margin-bottom:14px">パソコンに出した名簿のQRコードを、下のボタンから読み取ってください。</p><button class="btn go" id="scanRoster" style="min-height:72px;font-size:23px">カメラで名簿を読み取る</button><div style="margin-top:14px"><button class="btn" id="pasteRoster">コピーした名簿を読み込む</button></div><p class="err" id="pasteErr" role="alert"></p>'}`;
    $('done').innerHTML = !ready ? '' : done.map(t => `<div class="tag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13 9 19 21 5"/></svg><span>${esc(t.name)}</span></div>`).join('') || '<p class="empty">まだいません。</p>';
    $('sampleNote').hidden = !teachers.some(t => t.sample);
  }
  function openBallot(tid) {
    const t = teachers.find(x => x.id === tid);
    if (!t || voted(tid)) return;
    if (!canWrite) return say('このアカウントでは投票を保存できません。ページの持ち主に、書き込める権限をもらってください。');
    S = _objectSpread(_objectSpread({}, EMPTY), {}, {
      tid
    });
    attempt = null;
    $('text').value = '';
    drawBallot();
    show('ballot');
    $('listm').scrollTop = $('liste').scrollTop = 0;
  }
  function drawBallot() {
    const t = teachers.find(x => x.id === S.tid);
    $('who').textContent = ((t === null || t === void 0 ? void 0 : t.name) || '') + ' 先生の投票';
    $('sideTitle').textContent = mode === 'one' ? '選んだ1点' : '選んだ2点';
    for (const g of 'me') {
      $('tab' + g).setAttribute('aria-selected', S.tab === g);
      $('list' + g).hidden = S.tab !== g;
      const p = byId[S[g]],
        b = $('slot' + g);
      b.className = 'slot' + (p ? ' full' : '');
      b.hidden = mode === 'one' && !p && !!(S.m || S.e);
      b.innerHTML = p ? `<img src="${p.src}" alt=""><span><small>${esc(p.maker)}</small><b>${esc(p.name)} ${esc(p.kind)}</b></span>` : `<span class="ph">？</span><span><small>${G[g]}</small><b>まだ選んでいません</b></span>`;
    }
    for (const el of document.querySelectorAll('.item')) {
      const on = S.m === el.dataset.p || S.e === el.dataset.p;
      el.classList.toggle('on', on);
      el.firstElementChild.setAttribute('aria-pressed', on);
    }
    drawInk();
    const miss = missing();
    $('send').textContent = miss ? mode === 'one' ? '1点を選んでください' : `${G[miss]}を選ぶ` : '投票へ進む';
    $('send').disabled = mode === 'one' && !!miss;
    snap();
  }
  const missing = () => mode === 'one' ? S.m || S.e ? null : 'm' : !S.m ? 'm' : !S.e ? 'e' : null;
  function drawInk() {
    const h = S.ink.length > 0;
    $('inkPrev').hidden = !h;
    $('inkPrev').innerHTML = h ? inkSvg(S.ink) : '';
    $('openPad').textContent = h ? '手書きを直す' : '手書きで書く';
  }
  function pick(id) {
    const g = id[0];
    if (S[g] === id) S[g] = null;else {
      S[g] = id;
      if (mode === 'one') S[g === 'm' ? 'e' : 'm'] = null;
    }
    drawBallot();
  }
  function setTab(g) {
    S.tab = g;
    drawBallot();
    if (innerWidth <= 860) scrollTo(0, 0);
  }
  for (const g of 'me') $('list' + g).innerHTML = P.filter(p => p.g === g).map(p => `<div class="item" data-p="${p.id}"><button class="pick"><img src="${p.src}" alt="" loading="lazy"><span class="cap">${cap(p)}</span></button><button class="zoom" aria-label="${esc(label(p))}を大きく見る"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M10 7v6M7 10h6"/></svg></button></div>`).join('');
  let zid = null;
  for (const g of 'me') $('list' + g).addEventListener('click', e => {
    const it = e.target.closest('.item');
    if (!it) return;
    if (!e.target.closest('.zoom')) return pick(it.dataset.p);
    const p = byId[zid = it.dataset.p];
    $('zimg').src = p.src;
    $('zimg').alt = label(p);
    $('zcap').innerHTML = cap(p);
    $('dzoom').showModal();
  });
  $('zpick').onclick = () => {
    if (S[zid[0]] !== zid) pick(zid);
    $('dzoom').close();
  };
  for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => b.closest('dialog').close();
  for (const g of 'me') {
    $('tab' + g).onclick = () => setTab(g);
    $('slot' + g).onclick = () => {
      var _document$querySelect;
      setTab(g);
      (_document$querySelect = document.querySelector(`[data-p="${S[g]}"]`)) === null || _document$querySelect === void 0 || _document$querySelect.scrollIntoView({
        block: 'center'
      });
    };
  }
  $('text').addEventListener('input', () => {
    S.text = $('text').value;
    snap();
  });
  $('quit').onclick = () => {
    S = _objectSpread({}, EMPTY);
    show('home');
  };
  $('todo').addEventListener('click', e => {
    const b = e.target.closest('[data-t]');
    if (b) openBallot(b.dataset.t);
  });

  /* ---- 手書き ---- */
  const pad = $('pad');
  let cur = null,
    pen = false,
    pid = null;
  const pt = e => {
    const r = pad.getBoundingClientRect(),
      c = (v, m) => Math.max(0, Math.min(m, Math.round(v)));
    return c((e.clientX - r.left - 2) / (r.width - 4) * 1000, 1000) + ',' + c((e.clientY - r.top - 2) / (r.height - 4) * 560, 560);
  };
  const drawPad = () => pad.innerHTML = inkPaths(S.ink);
  $('openPad').onclick = $('inkPrev').onclick = () => {
    $('padErr').textContent = '';
    drawPad();
    $('dpad').showModal();
  };
  pad.addEventListener('pointerdown', e => {
    if (e.pointerType === 'pen') pen = true;else if (pen) return; // ペン使用中は手のひらを無視
    if (cur && e.pointerType !== 'pen') return;
    if (S.ink.join('').length > 120000) {
      $('padErr').textContent = '手書きメモがいっぱいです。';
      return;
    }
    e.preventDefault();
    if (cur) cur.el.remove();
    pid = e.pointerId;
    try {
      pad.setPointerCapture(pid);
    } catch (_unused) {}
    const p = pt(e);
    cur = {
      pts: [p],
      el: document.createElementNS('http://www.w3.org/2000/svg', 'path')
    };
    cur.el.setAttribute('d', `M${p} ${p}`);
    pad.append(cur.el);
  });
  pad.addEventListener('pointermove', e => {
    if (!cur || e.pointerId !== pid) return;
    for (const q of (_e$getCoalescedEvents = e.getCoalescedEvents) !== null && _e$getCoalescedEvents !== void 0 && _e$getCoalescedEvents.call(e).length ? e.getCoalescedEvents() : [e]) {
      var _e$getCoalescedEvents;
      const p = pt(q);
      if (p !== cur.pts[cur.pts.length - 1]) cur.pts.push(p);
    }
    cur.el.setAttribute('d', 'M' + (cur.pts.length > 1 ? cur.pts.join(' ') : cur.pts[0] + ' ' + cur.pts[0]));
  });
  const endInk = e => {
    if (!cur || e.pointerId !== pid) return;
    S.ink = [...S.ink, cur.pts.join(' ')];
    cur = null;
    snap();
  };
  pad.addEventListener('pointerup', endInk);
  pad.addEventListener('pointercancel', endInk);
  $('undo').onclick = () => {
    S.ink = S.ink.slice(0, -1);
    drawPad();
  };
  $('wipe').onclick = () => {
    S.ink = [];
    drawPad();
  };
  $('dpad').addEventListener('close', () => {
    cur = null;
    drawInk();
    snap();
  });

  /* ---- 投票の保存 ---- */
  $('send').onclick = () => {
    const g = missing();
    if (g) return setTab(g);
    $('ctitle').textContent = $('who').textContent;
    $('cerr').textContent = '';
    $('cpair').innerHTML = [S.m, S.e].filter(Boolean).map(id => `<div class="slot"><img src="${byId[id].src}" alt=""><span><small>${esc(byId[id].maker)}</small><b>${esc(byId[id].name)} ${esc(byId[id].kind)}</b></span></div>`).join('');
    $('dconf').showModal();
  };
  $('cno').onclick = () => $('dconf').close();
  $('dconf').addEventListener('cancel', e => {
    if (busy) e.preventDefault();
  });
  const limit = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r({
    code: 'timeout'
  }), ms))]);
  async function castVote() {
    const {
        tid,
        m,
        e,
        text,
        ink
      } = S,
      ref = db.doc('votes/' + tid);
    attempt !== null && attempt !== void 0 ? attempt : attempt = tab + Date.now();
    const lease = await limit(ref.acquire({
      holder: tab,
      ttlMs: 8000
    }), 15000);
    if (!lease.acquired) return 'locked';
    const old = (await limit(ref.get(), 15000)).data();
    if (old !== null && old !== void 0 && old.at) return old.by === attempt ? 'ok' : 'taken';
    await limit(ref.set({
      m,
      e,
      text: text.trim(),
      ink,
      at: Date.now(),
      by: attempt
    }), 15000);
    return 'ok';
  }
  $('cyes').onclick = async () => {
    if (busy) return;
    busy = true;
    $('cyes').disabled = $('cno').disabled = true;
    $('cyes').textContent = '送信中';
    $('cerr').textContent = '';
    let r;
    try {
      r = db ? await castVote() : 'nodb';
    } catch (x) {
      r = (x === null || x === void 0 ? void 0 : x.code) || 'error';
    }
    busy = false;
    $('cyes').disabled = $('cno').disabled = false;
    $('cyes').textContent = '投票する';
    if (r === 'ok') {
      $('dconf').close();
      $('thx').textContent = $('who').textContent.replace(' 先生の投票', '') + ' 先生、ありがとうございました。次の先生へiPadをお渡しください。';
      S = _objectSpread({}, EMPTY);
      show('thanks');
      thxTimer = setTimeout(() => show('home'), 10000);
    } else $('cerr').textContent = {
      taken: 'この名前ではすでに投票が終わっています。名札を確認してください。',
      locked: '同じ名前で、ほかの端末から送信中です。少し待ってからもう一度押してください。',
      invalid_argument: 'このアカウントでは投票を保存できません。ページの持ち主に権限を確認してください。',
      nodb: '保存先につながっていません。ページを開き直してください。'
    }[r] || '送信できませんでした。通信を確認して、もう一度「投票する」を押してください。選んだ内容は残っています。';
    if ($('cerr').textContent) $('cerr').textContent += ' 解決しないときは、' + $('contact').textContent + '。';
  };
  $('back').onclick = () => show('home');

  /* ---- 集計 ---- */
  const tally = g => P.filter(p => p.g === g).map(p => ({
    p,
    n: teachers.filter(t => voted(t.id) && votes[t.id][g] === p.id).length
  })).sort((a, b) => b.n - a.n);
  function drawResults() {
    const done = teachers.filter(t => voted(t.id)),
      left = teachers.length - done.length,
      open = peek || teachers.length > 0 && left === 0;
    $('resWait').hidden = open;
    $('resBody').hidden = $('copy').hidden = !open;
    $('resWaitT').textContent = teachers.length ? `あと${left}人が投票していません` : 'まだ投票がありません';
    if (!open) return;
    $('resHead').textContent = `${teachers.length}人中${done.length}人が投票ずみ${left ? '（途中の結果）' : ''}`;
    for (const g of 'me') {
      const t = tally(g),
        max = t[0].n,
        has = t.filter(x => x.n);
      $('r' + g).innerHTML = has.map(({
        p,
        n
      }) => `<div class="bar${n === max ? ' win' : ''}"><img src="${p.src}" alt=""><span>${esc(label(p))}<u style="width:${n / max * 100}%"></u></span><strong>${n}<small>票</small></strong></div>`).join('') + `<p class="sub">${has.length ? `ほかの${t.length - has.length}点は0票です。` : 'まだ票が入っていません。'}</p>`;
    }
    $('memos').innerHTML = done.filter(t => {
      var _votes$t$id$ink;
      return votes[t.id].text || ((_votes$t$id$ink = votes[t.id].ink) === null || _votes$t$id$ink === void 0 ? void 0 : _votes$t$id$ink.length);
    }).map(t => {
      var _v$ink;
      const v = votes[t.id];
      return `<article><b>${esc(t.name)}</b>${v.text ? `<p>${esc(v.text)}</p>` : ''}${(_v$ink = v.ink) !== null && _v$ink !== void 0 && _v$ink.length ? inkSvg(v.ink) : ''}</article>`;
    }).join('') || '<p class="sub">メモはまだありません。</p>';
  }
  $('peek').onclick = () => {
    peek = true;
    drawResults();
  };
  $('copy').onclick = async () => {
    const L = [$('resHead').textContent];
    for (const g of 'me') L.push('', G[g], ...tally(g).filter(x => x.n).map(x => `${x.n}票\t${label(x.p)}`));
    L.push('', 'メモ', ...teachers.filter(t => {
      var _votes$t$id$ink2;
      return voted(t.id) && (votes[t.id].text || ((_votes$t$id$ink2 = votes[t.id].ink) === null || _votes$t$id$ink2 === void 0 ? void 0 : _votes$t$id$ink2.length));
    }).map(t => {
      var _votes$t$id$ink3;
      return `${t.name}：${votes[t.id].text || ''}${(_votes$t$id$ink3 = votes[t.id].ink) !== null && _votes$t$id$ink3 !== void 0 && _votes$t$id$ink3.length ? '（手書きあり）' : ''}`;
    }));
    try {
      await navigator.clipboard.writeText(L.join('\n'));
      $('copy').textContent = 'コピーしました';
    } catch (_unused2) {
      $('copy').textContent = 'コピーできませんでした';
    }
    setTimeout(() => $('copy').textContent = '結果をコピー', 2500);
  };
  $('toRes').onclick = () => {
    peek = false;
    show('results');
  };
  $('toMan').onclick = () => show('manage');
  for (const b of document.querySelectorAll('[data-home]')) b.onclick = () => show('home');

  /* ---- 名簿と設定 ---- */
  function drawManage() {
    $('manLock').hidden = canEdit;
    $('addBox').hidden = !canEdit;
    $('rost').innerHTML = teachers.map(t => `<div data-t="${esc(t.id)}"><span>${esc(t.name)}</span><span class="sub">${voted(t.id) ? '投票ずみ' : 'まだ'}</span>${canEdit ? `<button class="btn sm" data-a="reset" ${voted(t.id) ? '' : 'style="visibility:hidden"'}>票を取り消す</button><button class="btn sm" data-a="del">名簿から消す</button>` : ''}</div>`).join('') || '<p class="sub">まだ登録がありません。</p>';
    const any = teachers.some(t => voted(t.id));
    $('modeEach').setAttribute('aria-pressed', mode === 'each');
    $('modeOne').setAttribute('aria-pressed', mode === 'one');
    $('modeEach').disabled = $('modeOne').disabled = any || !canEdit;
    $('modeNote').textContent = any ? '票が入っているあいだは変えられません。' : '';
  }
  const fail = () => $('addErr').textContent = '保存できませんでした。通信と権限を確認して、もう一度押してください。';
  $('names').addEventListener('input', () => {
    S.names = $('names').value;
    snap();
  });
  $('add').onclick = async () => {
    var _window$loadRoster, _window;
    $('addErr').textContent = '';
    if ((_window$loadRoster = (_window = window).loadRoster) !== null && _window$loadRoster !== void 0 && _window$loadRoster.call(_window, $('names').value)) {
      $('names').value = S.names = '';
      return;
    }
    const have = new Set(teachers.filter(t => !t.sample).map(t => t.name));
    const ns = [...new Set($('names').value.split(/[\n、,]/).map(s => s.replace(/\s*先生\s*$/, '').trim()).filter(Boolean))],
      fresh = ns.filter(n => !have.has(n));
    if (!gotT || !db) return fail();
    if (!fresh.length) return $('addErr').textContent = ns.length ? 'すでに登録されているお名前です。' : 'お名前を入れてください。';
    $('add').disabled = true;
    const samples = teachers.filter(t => t.sample);
    let o = Date.now();
    try {
      for (const n of fresh) await limit(db.collection('teachers').add({
        name: n.slice(0, 40),
        order: o++
      }), 15000);
      for (const t of samples) {
        await limit(db.doc('votes/' + t.id).delete(), 15000);
        await limit(db.doc('teachers/' + t.id).delete(), 15000);
      }
      $('names').value = S.names = '';
      snap();
    } catch (_unused3) {
      fail();
    }
    $('add').disabled = false;
  };
  $('rost').addEventListener('click', async e => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const id = b.closest('[data-t]').dataset.t;
    if (!b.dataset.sure) {
      b.dataset.sure = 1;
      b.textContent = '本当に？もう一度押す';
      b.classList.add('go');
      setTimeout(() => {
        if (b.isConnected) drawManage();
      }, 4000);
      return;
    }
    b.disabled = true;
    try {
      await limit(db.doc('votes/' + id).delete(), 15000);
      if (b.dataset.a === 'del') await limit(db.doc('teachers/' + id).delete(), 15000);
    } catch (_unused4) {
      fail();
    }
    drawManage();
  });
  const setMode = async v => {
    if (v === mode || !db) return;
    try {
      await limit(db.doc('config/main').set({
        mode: v
      }), 15000);
    } catch (_unused5) {
      fail();
    }
  };
  $('modeEach').onclick = () => setMode('each');
  $('modeOne').onclick = () => setMode('one');

  /* ---- つなぐ ---- */
  function say(t) {
    $('status').hidden = !t;
    $('status').textContent = t || '';
  }
  function refresh() {
    if (S.view === 'home') drawHome();
    if (S.view === 'results') drawResults();
    if (S.view === 'manage' && !document.querySelector('[data-sure]')) drawManage();
  }
  async function connect() {
    var _window$claude2;
    if (!((_window$claude2 = window.claude) !== null && _window$claude2 !== void 0 && _window$claude2.use)) return say('読み込めませんでした。ページを開き直してください。');
    const slow = setTimeout(() => say('まだつながりません。通信を確認してください。つながると名札が出ます。'), 10000);
    const fresh = s => {
      if (!s.metadata.fromCache && gotT && gotV) {
        clearTimeout(slow);
        if (canWrite) say('');
      }
      refresh();
    };
    const dead = () => {
      clearTimeout(slow);
      say('接続が切れました。ページを開き直してください。');
    };
    claude.use('user').then(async u => {
      if (!u) return;
      canWrite = (await u.can('data.write')) !== false;
      canEdit = (await u.canEdit()) !== false;
      if (!canWrite) say('このアカウントでは見るだけです。投票するには、ページの持ち主から、書き込める権限をもらってください。');
      refresh();
    });
    db = await claude.use('db');
    if (!db) {
      clearTimeout(slow);
      return say('保存先につながりません。ページを開き直してください。');
    }
    db.collection('teachers').onSnapshot(s => {
      teachers = s.docs.map(d => _objectSpread(_objectSpread({}, d.data()), {}, {
        id: d.id
      })).sort((a, b) => (a.order || 0) - (b.order || 0));
      gotT = true;
      if (S.view === 'ballot') drawBallot();
      fresh(s);
    }, dead);
    db.collection('votes').onSnapshot(s => {
      votes = Object.fromEntries(s.docs.map(d => [d.id, d.data()]));
      gotV = true;
      fresh(s);
    }, dead);
    db.doc('config/main').onSnapshot(s => {
      var _s$data;
      mode = ((_s$data = s.data()) === null || _s$data === void 0 ? void 0 : _s$data.mode) === 'one' ? 'one' : 'each';
      if (mode === 'one' && S.m && S.e) S.e = null;
      if (S.view === 'ballot') drawBallot();
      refresh();
    }, dead);
  }
  const start = d => {
    if (d !== null && d !== void 0 && d.view) {
      S = _objectSpread(_objectSpread({}, EMPTY), d);
      if (S.view === 'thanks') S = _objectSpread({}, EMPTY);
      $('text').value = S.text;
      $('names').value = S.names;
    }
    if (S.view === 'ballot') drawBallot();
    show(S.view);
    connect();
  };
  start();
})();