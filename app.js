'use strict';
(function () {
  /* ========== 定数 ========== */
  const KEY = 'nagi-techo.v1';
  const VERSION = '1.1.0';
  const CATS = ['s', 'm', 'e', 't', 'a'];
  const CNAME = { s: '睡眠', m: '服薬', e: '食事', t: '移動', a: '活動' };
  const EMOJI = ['😭', '😢', '😞', '😕', '😐', '🙂', '😊', '😄', '😆', '🤩'];
  const WD = ['日', '月', '火', '水', '木', '金', '土'];
  const EMPTY = '.'.repeat(48);
  const ICONS = {
    input: '<svg viewBox="0 0 24 24"><path d="M4 20l4-1 11-11a2.1 2.1 0 0 0-3-3L5 16l-1 4z"/><path d="M14 7l3 3"/></svg>',
    log: '<svg viewBox="0 0 24 24"><path d="M3 5.5C5 4.5 8.5 4.5 12 6.5c3.5-2 7-2 9-1v13c-2-1-5.5-1-9 1-3.5-2-7-2-9-1z"/><path d="M12 6.5v13"/></svg>',
    act: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="2.2"/><path d="M12 14v1.2l.8.5"/></svg>',
    set: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'
  };

  /* ========== 小さな道具 ========== */
  const $ = (s) => document.querySelector(s);
  const p2 = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const ymd = (d) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const parse = (s) => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const sow = (d) => addDays(d, -d.getDay());
  const md = (d) => (d.getMonth() + 1) + '/' + d.getDate();
  const nowStr = () => { const d = new Date(); return ymd(d) + 'T' + p2(d.getHours()) + ':' + p2(d.getMinutes()); };
  const slotTime = (i) => p2(Math.floor(i / 2)) + ':' + (i % 2 ? '30' : '00');
  const fmtPill = (t) => { const d = parse(t.slice(0, 10)); return md(d) + ' (' + WD[d.getDay()] + ') ' + t.slice(11, 16); };
  const num1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const mean = (a) => (a.length ? sum(a) / a.length : null);

  /* ========== データ ========== */
  function defaults() {
    return { version: 1, moods: [], cells: {}, days: {}, settings: { theme: 'auto', lastBackup: null, catOrder: CATS.slice() } };
  }
  function normalize(o) {
    const d = defaults();
    if (!o || typeof o !== 'object') return d;
    if (Array.isArray(o.moods)) {
      d.moods = o.moods
        .filter((m) => m && typeof m.t === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(m.t) && m.v >= 1 && m.v <= 10)
        .map((m) => ({ id: String(m.id || uid()), t: m.t.slice(0, 16), v: Math.round(m.v), memo: String(m.memo || '').slice(0, 140) }));
    }
    if (o.cells && typeof o.cells === 'object') {
      Object.keys(o.cells).forEach((k) => {
        const v = o.cells[k];
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'string' && v.length === 48 && /^[.smeta]+$/.test(v) && v !== EMPTY) d.cells[k] = v;
      });
    }
    if (o.days && typeof o.days === 'object') {
      Object.keys(o.days).forEach((k) => {
        const v = o.days[k];
        if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !v || typeof v !== 'object') return;
        const e = {};
        if (typeof v.steps === 'number' && v.steps >= 0) e.steps = Math.round(v.steps);
        if (typeof v.sleepOverride === 'number' && v.sleepOverride >= 0 && v.sleepOverride <= 24) e.sleepOverride = v.sleepOverride;
        if (typeof v.comment === 'string' && v.comment) e.comment = [...v.comment].slice(0, 25).join('');
        if (Object.keys(e).length) d.days[k] = e;
      });
    }
    if (o.settings && typeof o.settings === 'object') {
      if (['auto', 'light', 'dark'].includes(o.settings.theme)) d.settings.theme = o.settings.theme;
      if (typeof o.settings.lastBackup === 'string') d.settings.lastBackup = o.settings.lastBackup;
      const co = o.settings.catOrder;
      if (Array.isArray(co) && co.length === CATS.length && CATS.every((k) => co.indexOf(k) >= 0)) d.settings.catOrder = co.slice();
    }
    return d;
  }
  function load() {
    try {
      const r = localStorage.getItem(KEY);
      return r ? normalize(JSON.parse(r)) : defaults();
    } catch (e) { return defaults(); }
  }
  let S = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { toast('保存できませんでした(容量不足の可能性があります)'); }
  }

  const order = () => S.settings.catOrder || CATS;
  const cellsOf = (ds) => S.cells[ds] || EMPTY;
  function setCells(ds, str) { if (str === EMPTY) delete S.cells[ds]; else S.cells[ds] = str; }
  function paint(ds, s, e, c) {
    const a = cellsOf(ds).split('');
    for (let i = s; i < e; i++) a[i] = c;
    setCells(ds, a.join(''));
    save();
  }
  function runAt(ds, i) {
    const c = cellsOf(ds);
    const ch = c[i];
    if (ch === '.') return null;
    let s = i, e = i + 1;
    while (s > 0 && c[s - 1] === ch) s--;
    while (e < 48 && c[e] === ch) e++;
    return { s, e, c: ch };
  }
  function setDay(ds, patch) {
    const cur = Object.assign({}, S.days[ds] || {}, patch);
    Object.keys(cur).forEach((k) => { if (cur[k] === null || cur[k] === undefined || cur[k] === '') delete cur[k]; });
    if (Object.keys(cur).length) S.days[ds] = cur; else delete S.days[ds];
    save();
  }
  function moodAvg(ds) {
    const a = S.moods.filter((m) => m.t.slice(0, 10) === ds).map((m) => m.v);
    return a.length ? mean(a) : null;
  }
  // 睡眠: 「その日の正午〜翌正午」を1日分として数える
  function sleepInfo(ds) {
    const dd = S.days[ds] || {};
    if (typeof dd.sleepOverride === 'number') return { h: dd.sleepOverride, manual: true };
    const nxt = ymd(addDays(parse(ds), 1));
    const n = (cellsOf(ds).slice(24).split('s').length - 1) + (cellsOf(nxt).slice(0, 24).split('s').length - 1);
    return { h: n ? n / 2 : null, manual: false };
  }

  /* ========== UI状態 ========== */
  const today0 = new Date();
  const ui = {
    tab: 'input', act: 'week', weekStart: sow(today0), day: ymd(today0),
    sumMode: 'week', sumAnchor: today0,
    inVal: null, inMemo: '', inT: null,
    sel: null, lastCat: 'a'
  };
  let edit = null, pdfStart = null, pdfBlob = null, askRes = null;

  /* ========== 画面共通 ========== */
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toast.h);
    toast.h = setTimeout(() => t.classList.remove('on'), 2200);
  }
  function openSheet(html) { $('#sheetRoot').innerHTML = '<div class="ov"><div class="sh">' + html + '</div></div>'; }
  function closeSheet() { $('#sheetRoot').innerHTML = ''; }
  function ask(msg, ok, danger) {
    return new Promise((res) => {
      askRes = res;
      openSheet('<p class="cm">' + esc(msg).replace(/\n/g, '<br>') + '</p><div class="db"><button class="big' + (danger ? ' dg' : '') + '" data-a="askok">' + esc(ok) + '</button><button class="ghost" data-a="askno">キャンセル</button></div>');
    });
  }
  function applyTheme() {
    const t = S.settings.theme;
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
    else document.documentElement.removeAttribute('data-theme');
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    const m = document.querySelector('meta[name="theme-color"]');
    if (m && bg) m.setAttribute('content', bg);
  }

  function renderTabs() {
    const items = [['input', '気分入力'], ['log', 'きろく'], ['act', '活動表'], ['set', '設定']];
    $('#tabs').innerHTML = items.map((x) => '<button class="tab' + (ui.tab === x[0] ? ' on' : '') + '" data-a="tab" data-t="' + x[0] + '">' + ICONS[x[0]] + x[1] + '</button>').join('');
  }
  function render(resetScroll) {
    const view = $('#view');
    const top = resetScroll ? 0 : view.scrollTop;
    let html = '';
    let dock = '';
    if (ui.tab === 'input') html = vInput();
    else if (ui.tab === 'log') html = vLog();
    else if (ui.tab === 'act') {
      if (ui.act === 'week') html = vWeek();
      else if (ui.act === 'summary') html = vSummary();
      else { html = vDay(); dock = dDock(); }
    } else html = vSettings();
    view.innerHTML = html;
    $('#dock').innerHTML = dock;
    renderTabs();
    view.scrollTop = top;
    if (ui.tab === 'act' && ui.act === 'day' && ui.sel) {
      const el = view.querySelector('.gc.sel');
      if (el) el.scrollIntoView({ block: 'nearest' });
    }
  }

  /* ========== 気分入力 ========== */
  function numButtons(cur, act) {
    let h = '';
    for (let r = 0; r < 2; r++) {
      h += '<div class="nr">';
      for (let k = 1; k <= 5; k++) {
        const n = r * 5 + k;
        h += '<button class="nbtn' + (cur === n ? ' on' : '') + '" data-a="' + act + '" data-n="' + n + '"><span class="e">' + EMOJI[n - 1] + '</span><small>' + n + '</small></button>';
      }
      h += '</div>';
    }
    return h + '<div class="cap"><span>1 いちばん悪い</span><span>10 いちばん良い</span></div>';
  }
  function vInput() {
    const t = ui.inT || nowStr();
    return '<div class="in">' +
      '<label class="pill"><span id="pillT">' + fmtPill(t) + '</span><input type="datetime-local" id="inT" value="' + t + '" aria-label="日時を変更"></label>' +
      '<div class="nbox">' + numButtons(ui.inVal, 'pick') + '</div>' +
      '<div class="ta"><textarea id="inMemo" maxlength="140" placeholder="今の気持ちを一言… (任意)">' + esc(ui.inMemo) + '</textarea><span id="inCnt">' + [...ui.inMemo].length + ' / 140</span></div>' +
      '<button class="big' + (ui.inVal ? '' : ' off') + '" id="recBtn" data-a="rec">記録する</button></div>';
  }
  function recordMood() {
    if (!ui.inVal) { toast('気分(1〜10)を選んでください'); return; }
    S.moods.push({ id: uid(), t: (ui.inT || nowStr()).slice(0, 16), v: ui.inVal, memo: ui.inMemo.trim() });
    save();
    ui.inVal = null; ui.inMemo = ''; ui.inT = null;
    toast('記録しました');
    render(true);
  }

  /* ========== きろく ========== */
  function dayLabel(ds) {
    const d = parse(ds), t = new Date();
    const base = md(d) + ' (' + WD[d.getDay()] + ')';
    if (ds === ymd(t)) return '今日 ' + base;
    if (ds === ymd(addDays(t, -1))) return '昨日 ' + base;
    return d.getFullYear() === t.getFullYear() ? base : d.getFullYear() + '/' + base;
  }
  function vLog() {
    const arr = [...S.moods].sort((a, b) => b.t.localeCompare(a.t));
    let h = '<h1 class="ptitle">きろく</h1>';
    if (!arr.length) return h + '<div class="empty">まだ記録がありません。<br>「気分入力」から記録できます。</div>';
    h += '<div class="lg">';
    let cur = '';
    arr.forEach((m) => {
      const ds = m.t.slice(0, 10);
      if (ds !== cur) { cur = ds; h += '<div class="dv"><span>' + dayLabel(ds) + '</span></div>'; }
      h += '<button class="it" data-a="editMood" data-id="' + esc(m.id) + '"><div class="em">' + EMOJI[m.v - 1] + '</div><div><div class="hl"><b>気分 ' + m.v + '</b><span>' + m.t.slice(11, 16) + '</span></div><div class="tx' + (m.memo ? '' : ' e') + '">' + (m.memo ? esc(m.memo) : '(メモなし)') + '</div></div></button>';
    });
    return h + '</div>';
  }
  function editSheet() {
    openSheet('<h3>記録を修正</h3>' +
      '<div class="frow"><span>日時</span><input type="datetime-local" id="eT" value="' + esc(edit.t) + '"></div>' +
      '<div class="nbox" style="background:var(--bg)">' + numButtons(edit.v, 'epick') + '</div>' +
      '<div class="ta" style="background:var(--bg)"><textarea id="eMemo" maxlength="140" placeholder="一言メモ (任意)">' + esc(edit.memo) + '</textarea><span id="eCnt">' + [...edit.memo].length + ' / 140</span></div>' +
      '<div class="db"><button class="big" data-a="esave">保存する</button><button class="ghost danger" data-a="edel">この記録を削除</button><button class="ghost" data-a="ovclose">キャンセル</button></div>');
  }

  /* ========== 活動表: 週 ========== */
  function actHeader(mode) {
    return '<div class="actbar"><div class="seg"><button class="' + (mode === 'week' ? 'on' : '') + '" data-a="actmode" data-m="week">週</button><button class="' + (mode === 'summary' ? 'on' : '') + '" data-a="actmode" data-m="summary">集計</button></div>' +
      (mode === 'week' ? '<button class="chip" data-a="pdf">PDF出力</button>' : '') + '</div>';
  }
  function vWeek() {
    const ws = ui.weekStart, H = 17, tds = ymd(new Date());
    let h = '<div class="navrow"><div class="nv"><button data-a="wkprev" aria-label="前の週">‹</button>' + md(ws) + ' – ' + md(addDays(ws, 6)) + '<button data-a="wknext" aria-label="次の週">›</button></div></div>' + actHeader('week');
    h += '<div class="wkh"><span></span>';
    for (let i = 0; i < 7; i++) {
      const d = addDays(ws, i), ds = ymd(d);
      h += '<button class="' + (ds === tds ? 'today' : '') + '" data-a="openday" data-d="' + ds + '">' + WD[d.getDay()] + '<br>' + d.getDate() + '</button>';
    }
    h += '</div><div class="wkb"><div class="ax">';
    for (let i = 0; i < 24; i += 3) h += '<span style="top:' + (i * H) + 'px">' + i + '</span>';
    h += '</div>';
    for (let i = 0; i < 7; i++) {
      const ds = ymd(addDays(ws, i)), c = cellsOf(ds);
      h += '<div class="col" data-a="openday" data-d="' + ds + '">';
      let s = 0;
      while (s < 48) {
        if (c[s] === '.') { s++; continue; }
        let e = s + 1;
        while (e < 48 && c[e] === c[s]) e++;
        h += '<div class="blk" style="background:var(--c-' + c[s] + ');top:' + (s * H / 2 + 1) + 'px;height:' + ((e - s) * H / 2 - 1) + 'px"></div>';
        s = e;
      }
      h += '</div>';
    }
    return h + '</div><div class="hint">日付や列をタップで1日表示</div>';
  }

  /* ========== 活動表: 1日 ========== */
  function vDay() {
    const ds = ui.day, d = parse(ds), c = cellsOf(ds), sl = sleepInfo(ds), dd = S.days[ds] || {};
    let h = '<div class="navrow"><button class="nv" data-a="daybk" style="font-size:14px;color:var(--sub)">‹ 週に戻る</button><div class="nv"><button data-a="dayprev" aria-label="前の日">‹</button>' + md(d) + ' (' + WD[d.getDay()] + ')<button data-a="daynext" aria-label="次の日">›</button></div></div>';
    h += '<div class="dcard">' +
      '<div class="drow"><span class="k">睡眠時間 (夜〜翌朝)</span><button data-a="sleepedit" style="text-align:right;font-size:15px">' + (sl.h === null ? '<span class="muted">—</span>' : num1(sl.h) + 'h') + (sl.manual ? '<span class="tag">手動</span>' : (sl.h === null ? '' : '<span class="tag">自動</span>')) + '</button></div>' +
      '<div class="drow"><span class="k">歩数</span><input type="number" inputmode="numeric" min="0" id="dSteps" placeholder="未入力" value="' + (typeof dd.steps === 'number' ? dd.steps : '') + '"></div>' +
      '<div class="drow"><span class="k">コメント</span><input type="text" id="dCm" maxlength="25" placeholder="一言 (25字まで)" value="' + esc(dd.comment || '') + '"><span class="cnt" id="dCnt">' + [...(dd.comment || '')].length + '/25</span></div></div>';
    h += '<div class="dgrid">';
    for (let i = 0; i < 48; i++) {
      const ch = c[i], first = ch !== '.' && (i === 0 || c[i - 1] !== ch);
      const inSel = ui.sel && i >= ui.sel.s && i < ui.sel.e;
      h += '<div class="gr' + (i % 2 === 0 ? ' hr' : '') + '"><span class="gt">' + (i % 2 === 0 ? (i / 2) + ':00' : '') + '</span><button class="gc' + (ch !== '.' ? ' f c-' + ch : '') + (inSel ? ' sel' : '') + '" data-a="cell" data-i="' + i + '">' + (first ? CNAME[ch] : '') + '</button></div>';
    }
    return h + '</div>';
  }
  function dDock() {
    const sel = ui.sel;
    if (!sel) return '';
    const c = cellsOf(ui.day);
    let has = !!sel.orig;
    for (let i = sel.s; i < sel.e && !has; i++) if (c[i] !== '.') has = true;
    return '<div class="dockbox"><div class="dk-h"><span>' + slotTime(sel.s) + ' – ' + (sel.e === 48 ? '24:00' : slotTime(sel.e)) + ' (' + ((sel.e - sel.s) / 2) + '時間)</span><button data-a="selcancel" aria-label="選択を解除">×</button></div>' +
      '<div class="pl">' + order().map((k) => '<button class="pc' + (sel.cat === k ? ' on' : '') + '" data-a="selcat" data-k="' + k + '"><i style="background:var(--c-' + k + ')"></i>' + CNAME[k] + '</button>').join('') + '</div>' +
      '<div class="tm"><span>開始</span><span class="st"><button data-a="sstep" data-w="s" data-d="-1" aria-label="開始を30分前に">−</button><b>' + slotTime(sel.s) + '</b><button data-a="sstep" data-w="s" data-d="1" aria-label="開始を30分後に">+</button></span></div>' +
      '<div class="tm"><span>終了</span><span class="st"><button data-a="sstep" data-w="e" data-d="-1" aria-label="終了を30分前に">−</button><b>' + (sel.e === 48 ? '24:00' : slotTime(sel.e)) + '</b><button data-a="sstep" data-w="e" data-d="1" aria-label="終了を30分後に">+</button></span></div>' +
      '<div class="db"><button class="big" data-a="selapply">' + (sel.orig ? '変更する' : '追加する') + '</button>' + (has ? '<button class="ghost danger" data-a="seldel">' + (sel.orig ? 'このブロックを削除' : 'この範囲を消去') + '</button>' : '') + '</div></div>';
  }
  function tapCell(i) {
    const ds = ui.day, sel = ui.sel;
    if (sel && !sel.orig && sel.anchor !== null && sel.e - sel.s === 1) {
      sel.s = Math.min(sel.anchor, i); sel.e = Math.max(sel.anchor, i) + 1; sel.anchor = null;
    } else {
      const run = runAt(ds, i);
      if (run) ui.sel = { s: run.s, e: run.e, anchor: null, orig: { s: run.s, e: run.e }, cat: run.c };
      else ui.sel = { s: i, e: i + 1, anchor: i, orig: null, cat: ui.lastCat };
    }
    render();
  }

  /* ========== 集計 ========== */
  function rangeDays() {
    const a = ui.sumAnchor;
    if (ui.sumMode === 'week') {
      const s = sow(a);
      return { days: Array.from({ length: 7 }, (_, i) => ymd(addDays(s, i))), label: md(s) + ' – ' + md(addDays(s, 6)) };
    }
    const y = a.getFullYear(), m = a.getMonth(), n = new Date(y, m + 1, 0).getDate();
    return { days: Array.from({ length: n }, (_, i) => ymd(new Date(y, m, i + 1))), label: y + '年' + (m + 1) + '月' };
  }
  function chart(vals, o) {
    const w = 300, h = 96, l = 30, t = 8, b = 18, pw = w - l - 6, ph = h - t - b, n = vals.length, step = pw / n;
    const yv = (v) => t + ph - ((Math.min(Math.max(v, o.min), o.max) - o.min) / (o.max - o.min)) * ph;
    let s = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-label="' + o.aria + '">';
    o.ticks.forEach((v) => {
      const y = yv(v);
      s += '<line x1="' + l + '" x2="' + (w - 6) + '" y1="' + y + '" y2="' + y + '" stroke="var(--line2)" stroke-width="0.6"/><text x="' + (l - 4) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="var(--muted)">' + o.fmt(v) + '</text>';
    });
    let run = [];
    const flush = () => { if (run.length > 1) s += '<polyline points="' + run.join(' ') + '" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"/>'; run = []; };
    vals.forEach((v, i) => {
      const cx = l + step * i + step / 2;
      if (o.labels[i]) s += '<text x="' + cx + '" y="' + (h - 3) + '" text-anchor="middle" font-size="11" fill="var(--sub)">' + o.labels[i] + '</text>';
      if (v === null) { if (o.kind === 'line') flush(); return; }
      const y = yv(v);
      if (o.kind === 'bar') {
        const bw = Math.min(18, step * 0.7);
        s += '<rect x="' + (cx - bw / 2) + '" y="' + y + '" width="' + bw + '" height="' + Math.max(0, t + ph - y) + '" rx="2" fill="var(--accent)" opacity="0.75"/>';
      } else run.push(cx + ',' + y);
    });
    if (o.kind === 'line') {
      flush();
      vals.forEach((v, i) => { if (v !== null) s += '<circle cx="' + (l + step * i + step / 2) + '" cy="' + yv(v) + '" r="' + (n > 10 ? 2.5 : 3.5) + '" fill="var(--accent)"/>'; });
    }
    return s + '</svg>';
  }
  function vSummary() {
    const R = rangeDays(), days = R.days, isWeek = ui.sumMode === 'week';
    const moods = days.map(moodAvg);
    const sleeps = days.map((d) => sleepInfo(d).h);
    const steps = days.map((d) => { const v = (S.days[d] || {}).steps; return typeof v === 'number' ? v : null; });
    const nn = (a) => a.filter((v) => v !== null);
    const recorded = days.filter((d) => cellsOf(d) !== EMPTY);
    const catAvg = (k) => (recorded.length ? sum(recorded.map((d) => cellsOf(d).split(k).length - 1)) / 2 / recorded.length : null);
    const sleepAvg = mean(nn(sleeps));
    const barVal = { s: sleepAvg, a: catAvg('a'), e: catAvg('e'), t: catAvg('t') };
    const bars = order().filter((k) => k !== 'm').map((k) => [CNAME[k], k, barVal[k]]);
    const medCount = sum(days.map((d) => (cellsOf(d).match(/m+/g) || []).length));
    const dl = days.map((d, i) => (isWeek ? WD[parse(d).getDay()] : ((i + 1) === 1 || (i + 1) % 5 === 0 ? String(i + 1) : '')));
    const stepsMax = Math.max(4000, Math.ceil(Math.max(0, ...nn(steps)) / 4000) * 4000);
    const f1 = (v) => (v === null ? '—' : num1(v));
    let h = '<div class="navrow"><div class="nv"><button data-a="sumprev" aria-label="前へ">‹</button>' + R.label + '<button data-a="sumnext" aria-label="次へ">›</button></div></div>' + actHeader('summary');
    h += '<div class="actbar" style="padding-top:0"><div class="seg" style="width:140px"><button class="' + (isWeek ? 'on' : '') + '" data-a="sumper" data-m="week">週</button><button class="' + (!isWeek ? 'on' : '') + '" data-a="sumper" data-m="month">月</button></div></div>';
    h += '<div class="mt"><div><small>気分 平均</small><b>' + f1(mean(nn(moods))) + '</b></div><div><small>睡眠 1日平均</small><b>' + (sleepAvg === null ? '—' : num1(sleepAvg) + 'h') + '</b></div><div><small>歩数 1日平均</small><b>' + (nn(steps).length ? Math.round(mean(nn(steps))).toLocaleString('en-US') : '—') + '</b></div></div>';
    h += '<div class="cd"><h4>活動の内訳<span>1日あたり</span></h4>';
    const bmax = Math.max(8, ...bars.map((b) => b[2] || 0));
    bars.forEach((b) => {
      h += '<div class="br"><span>' + b[0] + '</span><div class="tr"><i style="width:' + (b[2] ? Math.round((b[2] / bmax) * 100) : 0) + '%;background:var(--c-' + b[1] + ')"></i></div><span class="v">' + (b[2] === null ? '—' : num1(b[2]) + 'h') + '</span></div>';
    });
    h += '<div class="note">服薬 ' + (isWeek ? '週' : '月') + medCount + '回' + (recorded.length ? ' (1日' + num1(medCount / recorded.length) + '回)' : '') + '</div>';
    if (!recorded.length) h += '<div class="note">この期間の活動記録はまだありません。</div>';
    h += '</div>';
    h += '<div class="cd"><h4>気分<span>日ごとの平均</span></h4>' + chart(moods, { min: 1, max: 10, kind: 'line', ticks: [1, 5, 10], fmt: (v) => v, labels: dl, aria: '気分の推移' }) + '</div>';
    h += '<div class="cd"><h4>睡眠時間<span>時間</span></h4>' + chart(sleeps, { min: 0, max: 10, kind: 'bar', ticks: [0, 5, 10], fmt: (v) => v + 'h', labels: dl, aria: '睡眠時間の推移' }) + '</div>';
    h += '<div class="cd"><h4>歩数</h4>' + chart(steps, { min: 0, max: stepsMax, kind: 'bar', ticks: [0, stepsMax / 2, stepsMax], fmt: (v) => (v === 0 ? '0' : (v / 1000) + 'k'), labels: dl, aria: '歩数の推移' }) + '</div>';
    return h + '<div class="hint"></div>';
  }

  /* ========== 設定 ========== */
  function vSettings() {
    const th = S.settings.theme;
    return '<h1 class="ptitle">設定</h1>' +
      '<div class="setl">表示</div><div class="setc"><div class="seg">' + [['auto', '自動'], ['light', 'ライト'], ['dark', 'ダーク']].map((x) => '<button class="' + (th === x[0] ? 'on' : '') + '" data-a="theme" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div></div>' +
      '<div class="setf">「自動」は、端末の設定に合わせて切り替わります。</div>' +
      '<div class="setl">活動の項目の並び順</div><div class="setc">' + order().map((k, i, l) => '<div class="rw"><span><i class="od" style="background:var(--c-' + k + ')"></i>' + CNAME[k] + '</span><span class="ob"><button data-a="catmove" data-k="' + k + '" data-d="-1" aria-label="' + CNAME[k] + 'を上へ"' + (i === 0 ? ' disabled' : '') + '>▲</button><button data-a="catmove" data-k="' + k + '" data-d="1" aria-label="' + CNAME[k] + 'を下へ"' + (i === l.length - 1 ? ' disabled' : '') + '>▼</button></span></div>').join('') + '</div>' +
      '<div class="setf">1日表示の選択欄、集計の内訳、PDFの凡例の並びが変わります。</div>' +
      '<div class="setl">バックアップ</div><div class="setc">' +
      '<button class="rw" data-a="export"><span>データを書き出す (JSON)</span><span class="v">↓</span></button>' +
      '<button class="rw" data-a="import"><span>データを読み込む</span><span class="v">↑</span></button>' +
      '<div class="rw"><span>最後に書き出した日</span><span class="v">' + (S.settings.lastBackup ? esc(S.settings.lastBackup.slice(5).replace('-', '/').replace(/^0/, '')) : '未実施') + '</span></div></div>' +
      '<div class="setf">記録はこの端末のブラウザ内にのみ保存されます。ブラウザのサイトデータを消すと記録も消えるため、ときどき書き出してください。</div>' +
      '<div class="setl">PDF出力</div><div class="setc"><div class="rw"><span>活動表の画面から出力できます</span></div></div>' +
      '<div class="setf">日曜始まりの2週間分を、A4横・白黒で出力します。</div>' +
      '<div class="setl">データ管理</div><div class="setc"><button class="rw dg" data-a="wipe"><span>すべてのデータを削除</span></button></div>' +
      '<div class="setl">アプリ情報</div><div class="setc"><div class="rw"><span>バージョン</span><span class="v">' + VERSION + '</span></div><div class="rw"><span>データ保存場所</span><span class="v">この端末のみ</span></div></div><div style="height:20px"></div>';
  }
  async function exportData() {
    const payload = Object.assign({ app: 'nagi-techo', exportedAt: new Date().toISOString() }, S);
    const name = 'nagi-techo-' + ymd(new Date()) + '.json';
    const json = JSON.stringify(payload, null, 1);
    const file = new File([json], name, { type: 'application/json' });
    let done = false;
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: name }); done = true; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    if (!done) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(file); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }
    S.settings.lastBackup = ymd(new Date());
    save(); toast('書き出しました'); if (ui.tab === 'set') render();
  }
  function importData(file) {
    if (!file) return;
    const fr = new FileReader();
    fr.onload = async () => {
      let obj;
      try { obj = JSON.parse(String(fr.result)); } catch (e) { toast('読み込めませんでした(JSONではありません)'); return; }
      if (!obj || !(Array.isArray(obj.moods) || obj.cells || obj.days)) { toast('なぎ手帳のデータではないようです'); return; }
      const nd = normalize(obj);
      const ok = await ask('現在のデータは、読み込むデータに置き換わります。\n(気分 ' + nd.moods.length + '件 / 活動のある日 ' + Object.keys(nd.cells).length + '日)', '置き換える', true);
      closeSheet();
      if (!ok) return;
      S = nd; save(); applyTheme(); toast('読み込みました'); render(true);
    };
    fr.readAsText(file);
  }

  /* ========== PDF (A4横・白黒・2週間) ========== */
  function drawSheet(startDs) {
    const K = 250 / 25.4, W = Math.round(297 * K), H = Math.round(210 * K);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const mm = (v) => v * K;
    const FONT = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans CJK JP","Noto Sans JP","Yu Gothic",Meiryo,sans-serif';
    const font = (size, w) => { c.font = (w || '400') + ' ' + mm(size) + 'px ' + FONT; };
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    const line = (x1, y1, x2, y2, col, w) => { c.strokeStyle = col; c.lineWidth = mm(w); c.beginPath(); c.moveTo(mm(x1), mm(y1)); c.lineTo(mm(x2), mm(y2)); c.stroke(); };
    const text = (s, x, y, size, o) => {
      o = o || {};
      font(size, o.w); c.fillStyle = o.col || '#111'; c.textAlign = o.al || 'left'; c.textBaseline = 'middle';
      c.fillText(s, mm(x), mm(y));
    };
    const X = { date: 8, mood: 26, sleep: 37, steps: 49, grid: 62, cm: 241, end: 289 }, GW = X.cm - X.grid;
    const start = parse(startDs), end = addDays(start, 13);
    text('なぎ手帳  活動記録表', 8, 12.5, 5, { w: '600' });
    text(md(start) + ' (日) – ' + md(end) + ' (土)', X.end, 12.5, 3.2, { al: 'right', col: '#444' });
    // ヘッダー
    const hy = 17, hh = 6;
    line(8, hy, X.end, hy, '#777', 0.25); line(8, hy + hh, X.end, hy + hh, '#777', 0.25);
    text('日付', X.date + 9, hy + 3, 2.6, { al: 'center', col: '#333' });
    text('気分', X.mood + 5.5, hy + 3, 2.6, { al: 'center', col: '#333' });
    text('睡眠', X.sleep + 6, hy + 3, 2.6, { al: 'center', col: '#333' });
    text('歩数', X.steps + 6.5, hy + 3, 2.6, { al: 'center', col: '#333' });
    for (let h = 0; h < 24; h += 3) text(String(h), X.grid + (GW * h) / 24, hy + 3, 2.4, { al: 'center', col: '#444' });
    text('メモ', X.cm + 1.5, hy + 3, 2.6, { col: '#333' });
    const y0 = hy + hh, rh = 12.2;
    const pat = (x, y, w, h, cat) => {
      const px = mm(x), py = mm(y), pw = mm(w), ph = mm(h);
      c.save();
      if (cat === 's') { c.fillStyle = '#d4d4d4'; c.fillRect(px, py, pw, ph); }
      else if (cat === 'm') { c.fillStyle = '#111'; c.fillRect(px, py, pw, ph); }
      else if (cat === 'a') { c.fillStyle = '#8a8a8a'; c.fillRect(px, py, pw, ph); }
      else {
        c.fillStyle = '#fff'; c.fillRect(px, py, pw, ph);
        c.beginPath(); c.rect(px, py, pw, ph); c.clip();
        const sp = mm(1.1);
        if (cat === 'e') {
          c.strokeStyle = '#111'; c.lineWidth = mm(0.2); c.beginPath();
          for (let k = -ph; k < pw + ph; k += sp) { c.moveTo(px + k, py + ph); c.lineTo(px + k + ph, py); }
          c.stroke();
        } else {
          c.fillStyle = '#111';
          for (let xx = px + sp / 2; xx < px + pw; xx += sp) for (let yy = py + sp / 2; yy < py + ph; yy += sp) { c.beginPath(); c.arc(xx, yy, mm(0.17), 0, 7); c.fill(); }
        }
      }
      c.restore();
      c.strokeStyle = '#111'; c.lineWidth = mm(0.25); c.strokeRect(px, py, pw, ph);
    };
    for (let r = 0; r < 14; r++) {
      const d = addDays(start, r), ds = ymd(d), y = y0 + r * rh, cy = y + rh / 2;
      // 罫線(時間)
      for (let i = 0; i <= 48; i++) line(X.grid + (GW * i) / 48, y, X.grid + (GW * i) / 48, y + rh, i % 2 === 0 ? '#999' : '#ddd', 0.15);
      line(X.cm, y, X.cm, y + rh, '#777', 0.25);
      line(8, y + rh, X.end, y + rh, '#777', 0.2);
      // 日付
      text(md(d), X.date + 9, cy - 2, 3.2, { al: 'center', w: '600' });
      text('(' + WD[d.getDay()] + ')', X.date + 9, cy + 2.4, 2.6, { al: 'center', col: '#444' });
      // 数値
      const ma = moodAvg(ds), sl = sleepInfo(ds).h, st = (S.days[ds] || {}).steps;
      text(ma === null ? '–' : num1(ma), X.mood + 5.5, cy, 3.1, { al: 'center' });
      text(sl === null ? '–' : num1(sl) + 'h', X.sleep + 6, cy, 3.1, { al: 'center' });
      text(typeof st === 'number' ? st.toLocaleString('en-US') : '–', X.steps + 6.5, cy, 3.1, { al: 'center' });
      // ブロック
      const cs = cellsOf(ds);
      let s = 0;
      while (s < 48) {
        if (cs[s] === '.') { s++; continue; }
        let e = s + 1;
        while (e < 48 && cs[e] === cs[s]) e++;
        pat(X.grid + (GW * s) / 48, y + 1, (GW * (e - s)) / 48, rh - 2, cs[s]);
        s = e;
      }
      // コメント
      const cmt = (S.days[ds] || {}).comment;
      if (cmt) {
        font(2.7);
        const maxw = mm(X.end - X.cm - 3), lines = [];
        let cur = '';
        [...cmt].forEach((ch) => { if (c.measureText(cur + ch).width > maxw) { lines.push(cur); cur = ch; } else cur += ch; });
        lines.push(cur);
        const lh = 3.4, top = cy - ((lines.length - 1) * lh) / 2;
        lines.slice(0, 3).forEach((ln, i) => text(ln, X.cm + 1.5, top + i * lh, 2.7));
      }
    }
    line(8, y0, 8, y0 + 14 * rh, '#777', 0.25); line(X.end, y0, X.end, y0 + 14 * rh, '#777', 0.25);
    line(X.grid, y0, X.grid, y0 + 14 * rh, '#777', 0.25); line(X.cm, y0, X.cm, y0 + 14 * rh, '#777', 0.25);
    // 凡例
    const ly = y0 + 14 * rh + 5;
    let lx = X.grid;
    order().forEach((k) => {
      pat(lx, ly - 1.8, 5, 3.6, k);
      text(CNAME[k], lx + 6.2, ly, 2.7);
      lx += 22;
    });
    text('1マス = 30分', X.end, ly, 2.5, { al: 'right', col: '#666' });
    return cv;
  }
  function makePdf(jpeg, wpx, hpx) {
    const enc = new TextEncoder(), parts = [], offs = [];
    let len = 0;
    const push = (b) => { if (typeof b === 'string') b = enc.encode(b); parts.push(b); len += b.length; };
    push('%PDF-1.4\n');
    offs[1] = len; push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    offs[2] = len; push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
    offs[3] = len; push('3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Im0 4 0 R >> /ProcSet [/PDF /ImageC] >> /Contents 5 0 R >>\nendobj\n');
    offs[4] = len; push('4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + wpx + ' /Height ' + hpx + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpeg.length + ' >>\nstream\n');
    push(jpeg); push('\nendstream\nendobj\n');
    const content = 'q 841.89 0 0 595.28 0 0 cm /Im0 Do Q';
    offs[5] = len; push('5 0 obj\n<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream\nendobj\n');
    const xr = len;
    let x = 'xref\n0 6\n0000000000 65535 f \n';
    for (let i = 1; i <= 5; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
    push(x + 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF\n');
    return new Blob(parts, { type: 'application/pdf' });
  }
  function pdfSheet(preview) {
    const s = parse(pdfStart), e = addDays(s, 13);
    openSheet('<h3>PDF出力</h3><div class="pdfrange">' + s.getFullYear() + '/' + md(s) + ' (日) – ' + md(e) + ' (土)</div>' +
      '<div class="pdfnav"><button data-a="pdfstep" data-d="-14">‹ 2週間前</button><button data-a="pdfstep" data-d="-7">‹ 1週間前</button><button data-a="pdfstep" data-d="7">1週間後 ›</button></div>' +
      (preview ? '<img class="pdfprev" src="' + preview + '" alt="PDFのプレビュー"><div class="db"><button class="big" data-a="pdfsave">PDFを保存・共有</button><button class="ghost" data-a="pdfmake">作り直す</button><button class="ghost" data-a="ovclose">閉じる</button></div>' :
        '<div class="pdfhelp">日曜始まりの2週間分を、A4横・白黒で1枚にまとめます。</div><div class="db"><button class="big" data-a="pdfmake">PDFを作成する</button><button class="ghost" data-a="ovclose">閉じる</button></div>'));
  }
  async function pdfMake() {
    toast('作成しています…');
    await new Promise((r) => setTimeout(r, 30));
    const cv = drawSheet(pdfStart);
    const blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.93));
    const bytes = new Uint8Array(await blob.arrayBuffer());
    pdfBlob = makePdf(bytes, cv.width, cv.height);
    const prev = document.createElement('canvas'); prev.width = 900; prev.height = Math.round(900 * cv.height / cv.width);
    prev.getContext('2d').drawImage(cv, 0, 0, prev.width, prev.height);
    pdfSheet(prev.toDataURL('image/jpeg', 0.8));
  }
  async function pdfSave() {
    if (!pdfBlob) return;
    const name = 'nagi-techo-' + pdfStart + '.pdf';
    const file = new File([pdfBlob], name, { type: 'application/pdf' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: name }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* ========== イベント ========== */
  document.addEventListener('click', async (ev) => {
    if (ev.target.classList && ev.target.classList.contains('ov')) { if (askRes) { askRes(false); askRes = null; } closeSheet(); return; }
    const el = ev.target.closest('[data-a]');
    if (!el) return;
    const a = el.dataset.a;
    switch (a) {
      case 'tab': ui.tab = el.dataset.t; ui.sel = null; render(true); break;
      case 'pick': ui.inVal = Number(el.dataset.n); render(); break;
      case 'rec': recordMood(); break;
      case 'editMood': { const m = S.moods.find((x) => x.id === el.dataset.id); if (m) { edit = { id: m.id, v: m.v, memo: m.memo, t: m.t }; editSheet(); } break; }
      case 'epick': edit.v = Number(el.dataset.n); editSheet(); break;
      case 'esave': {
        const m = S.moods.find((x) => x.id === edit.id);
        if (m) { m.v = edit.v; m.memo = edit.memo.trim(); if (edit.t) m.t = edit.t.slice(0, 16); save(); }
        closeSheet(); toast('保存しました'); render(); break;
      }
      case 'edel': {
        const ok = await ask('この記録を削除します。よろしいですか?', '削除する', true);
        if (ok) { S.moods = S.moods.filter((x) => x.id !== edit.id); save(); closeSheet(); toast('削除しました'); render(); } else editSheet();
        break;
      }
      case 'ovclose': closeSheet(); break;
      case 'askok': { const r = askRes; askRes = null; if (r) r(true); break; }
      case 'askno': { const r = askRes; askRes = null; if (r) r(false); break; }
      case 'actmode': ui.act = el.dataset.m; ui.sel = null; render(true); break;
      case 'wkprev': ui.weekStart = addDays(ui.weekStart, -7); render(true); break;
      case 'wknext': ui.weekStart = addDays(ui.weekStart, 7); render(true); break;
      case 'openday': ui.day = el.dataset.d; ui.act = 'day'; ui.sel = null; render(true); break;
      case 'daybk': ui.weekStart = sow(parse(ui.day)); ui.act = 'week'; ui.sel = null; render(true); break;
      case 'dayprev': ui.day = ymd(addDays(parse(ui.day), -1)); ui.sel = null; render(true); break;
      case 'daynext': ui.day = ymd(addDays(parse(ui.day), 1)); ui.sel = null; render(true); break;
      case 'cell': tapCell(Number(el.dataset.i)); break;
      case 'selcancel': ui.sel = null; render(); break;
      case 'selcat': ui.sel.cat = el.dataset.k; render(); break;
      case 'sstep': {
        const sel = ui.sel, d = Number(el.dataset.d);
        if (el.dataset.w === 's') sel.s = Math.max(0, Math.min(sel.e - 1, sel.s + d));
        else sel.e = Math.min(48, Math.max(sel.s + 1, sel.e + d));
        sel.anchor = null; render(); break;
      }
      case 'selapply': {
        const sel = ui.sel;
        if (sel.orig) paint(ui.day, sel.orig.s, sel.orig.e, '.');
        paint(ui.day, sel.s, sel.e, sel.cat);
        ui.lastCat = sel.cat; ui.sel = null; toast(sel.orig ? '変更しました' : '追加しました'); render(); break;
      }
      case 'seldel': {
        const sel = ui.sel;
        if (sel.orig) paint(ui.day, sel.orig.s, sel.orig.e, '.'); else paint(ui.day, sel.s, sel.e, '.');
        ui.sel = null; toast('削除しました'); render(); break;
      }
      case 'sleepedit': {
        const sl = sleepInfo(ui.day);
        openSheet('<h3>睡眠時間</h3><p class="cm" style="font-size:13px;color:var(--sub)">「睡眠」マスの合計(その日の正午〜翌正午)から自動で計算されます。必要なときだけ手動で上書きできます。</p>' +
          '<div class="frow"><span>時間</span><input type="number" id="sOv" min="0" max="24" step="0.5" inputmode="decimal" value="' + (sl.h === null ? '' : sl.h) + '" placeholder="例: 6.5"></div>' +
          '<div class="db"><button class="big" data-a="sleepsave">この値にする</button>' + (sl.manual ? '<button class="ghost" data-a="sleepauto">自動計算に戻す</button>' : '') + '<button class="ghost" data-a="ovclose">キャンセル</button></div>');
        break;
      }
      case 'sleepsave': {
        const v = parseFloat($('#sOv').value);
        if (isNaN(v) || v < 0 || v > 24) { toast('0〜24の数字を入力してください'); break; }
        setDay(ui.day, { sleepOverride: Math.round(v * 2) / 2 }); closeSheet(); render(); break;
      }
      case 'sleepauto': setDay(ui.day, { sleepOverride: null }); closeSheet(); render(); break;
      case 'sumper': ui.sumMode = el.dataset.m; render(true); break;
      case 'sumprev': case 'sumnext': {
        const dir = a === 'sumprev' ? -1 : 1, an = ui.sumAnchor;
        ui.sumAnchor = ui.sumMode === 'week' ? addDays(an, 7 * dir) : new Date(an.getFullYear(), an.getMonth() + dir, 1);
        render(true); break;
      }
      case 'pdf': pdfStart = ymd(addDays(ui.weekStart, -7)); pdfBlob = null; pdfSheet(); break;
      case 'pdfstep': pdfStart = ymd(addDays(parse(pdfStart), Number(el.dataset.d))); pdfBlob = null; pdfSheet(); break;
      case 'pdfmake': pdfMake(); break;
      case 'pdfsave': pdfSave(); break;
      case 'catmove': {
        const o = order().slice(), i = o.indexOf(el.dataset.k), j = i + Number(el.dataset.d);
        if (i < 0 || j < 0 || j >= o.length) break;
        const t = o[i]; o[i] = o[j]; o[j] = t;
        S.settings.catOrder = o; save(); render();
        break;
      }
      case 'theme': S.settings.theme = el.dataset.v; save(); applyTheme(); render(); break;
      case 'export': exportData(); break;
      case 'import': $('#fileIn').value = ''; $('#fileIn').click(); break;
      case 'wipe': {
        const ok = await ask('すべての記録を削除します。この操作は元に戻せません。\n先にバックアップを書き出しておくことをおすすめします。', '削除する', true);
        if (!ok) break;
        const ok2 = await ask('本当にすべてのデータを削除しますか?', 'すべて削除', true);
        closeSheet();
        if (ok2) { S = defaults(); save(); applyTheme(); toast('削除しました'); render(true); }
        break;
      }
    }
  });
  document.addEventListener('input', (ev) => {
    const t = ev.target;
    if (t.id === 'inMemo') { ui.inMemo = t.value; $('#inCnt').textContent = [...t.value].length + ' / 140'; }
    else if (t.id === 'eMemo') { edit.memo = t.value; $('#eCnt').textContent = [...t.value].length + ' / 140'; }
    else if (t.id === 'dCm') { $('#dCnt').textContent = [...t.value].length + '/25'; }
  });
  document.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.id === 'inT') { ui.inT = t.value || null; $('#pillT').textContent = fmtPill(t.value || nowStr()); }
    else if (t.id === 'eT') { edit.t = t.value || edit.t; }
    else if (t.id === 'dSteps') {
      const v = t.value === '' ? null : Math.max(0, Math.round(Number(t.value)));
      setDay(ui.day, { steps: v === null || isNaN(v) ? null : v });
    } else if (t.id === 'dCm') {
      setDay(ui.day, { comment: [...t.value].slice(0, 25).join('') });
    } else if (t.id === 'fileIn') importData(t.files && t.files[0]);
  });
  // 活動表の週・1日表示で、横にスワイプして前後へ移動する
  let sw = null;
  document.addEventListener('touchstart', (ev) => {
    sw = null;
    if (ev.touches.length !== 1 || ui.tab !== 'act' || (ui.act !== 'week' && ui.act !== 'day')) return;
    if ($('#sheetRoot').innerHTML !== '' || ev.target.closest('input, textarea, select')) return;
    if (!ev.target.closest('#view')) return;
    sw = { x: ev.touches[0].clientX, y: ev.touches[0].clientY, t: Date.now() };
  }, { passive: true });
  document.addEventListener('touchend', (ev) => {
    const g = sw; sw = null;
    if (!g || !ev.changedTouches.length || ui.tab !== 'act' || $('#sheetRoot').innerHTML !== '') return;
    const dx = ev.changedTouches[0].clientX - g.x, dy = ev.changedTouches[0].clientY - g.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6 || Date.now() - g.t > 900) return;
    const n = dx < 0 ? 1 : -1;
    if (ui.act === 'day') ui.day = ymd(addDays(parse(ui.day), n));
    else if (ui.act === 'week') ui.weekStart = addDays(ui.weekStart, 7 * n);
    else return;
    ui.sel = null; render(true);
  }, { passive: true });
  document.addEventListener('touchcancel', () => { sw = null; }, { passive: true });
  setInterval(() => {
    if (ui.tab === 'input' && !ui.inT) {
      const p = $('#pillT'), inp = $('#inT');
      if (p) p.textContent = fmtPill(nowStr());
      if (inp && document.activeElement !== inp) inp.value = nowStr();
    }
  }, 20000);
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(() => applyTheme());
  }

  /* ========== 起動 ========== */
  applyTheme();
  render(true);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
  }
})();
