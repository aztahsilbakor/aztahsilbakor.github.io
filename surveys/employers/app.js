(() => {
  const $ = (s) => document.querySelector(s);
  const KEY = 'svy_' + SURVEY.id;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { toast('Память телефона заполнена — скачайте JSON в настройках'); } },
  };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let device = store.get('device', null);
  if (!device) { device = uuid().slice(0, 8); store.set('device', device); }
  let records = store.get('records', []);
  let started = store.get('started', null) || new Date().toISOString();
  const url = () => (store.get('url', '') || SCRIPT_URL || '').trim();

  $('#title').firstChild.textContent = SURVEY.title;
  $('#sub').textContent = SURVEY.subtitle;
  document.title = SURVEY.title;

  // ---------- form ----------
  const all = SURVEY.sections.flatMap((s) => s.questions);
  function qHtml(q) {
    const req = q.required ? ' <span class="req">*</span>' : '';
    const hint = q.hint ? `<p class="hint">${esc(q.hint)}</p>` : '';
    const name = `name="${q.id}"`;
    if (q.type === 'note') return `<div class="q" data-id="${q.id}"><p class="note">${esc(q.label)}</p></div>`;
    let body = '';
    if (q.type === 'text') body = q.long ? `<textarea id="f_${q.id}" ${name}></textarea>` : `<input id="f_${q.id}" type="text" ${name}>`;
    if (q.type === 'number') body = `<input id="f_${q.id}" type="number" inputmode="numeric" ${name} min="${q.min ?? ''}" max="${q.max ?? ''}">`;
    if (q.type === 'one' || q.type === 'many') {
      const t = q.type === 'one' ? 'radio' : 'checkbox';
      body = `<div class="opts" role="${t === 'radio' ? 'radiogroup' : 'group'}">` + q.options.map(([v, l]) =>
        `<label class="opt"><input type="${t}" ${name} value="${esc(v)}">${esc(l)}</label>`).join('') + '</div>';
    }
    if (q.type === 'scale') body = '<div class="scale" role="radiogroup">' + [1, 2, 3, 4, 5].map((n) =>
      `<label><input type="radio" ${name} value="${n}"><b>${n}</b>${esc(q.labels[n - 1])}</label>`).join('') + '</div>';
    const lab = q.type === 'text' || q.type === 'number' ? `<label for="f_${q.id}">${esc(q.label)}${req}</label>` : `<span class="lb">${esc(q.label)}${req}</span>`;
    return `<div class="q" data-id="${q.id}">${lab}${hint}${body}<p class="err"></p></div>`;
  }
  $('#form').innerHTML = SURVEY.sections.map((s, i) =>
    `<section class="sec" data-s="${i}"><h2>${esc(s.title)}</h2>${s.questions.map(qHtml).join('')}</section>`).join('');

  function answers() {
    const a = {};
    for (const q of all) {
      if (q.type === 'note') continue;
      const els = document.getElementsByName(q.id);
      if (q.type === 'many') a[q.id] = [...els].filter((e) => e.checked).map((e) => e.value);
      else if (q.type === 'one' || q.type === 'scale') a[q.id] = ([...els].find((e) => e.checked) || {}).value || '';
      else a[q.id] = els[0].value.trim();
    }
    return a;
  }
  function visible(a) {
    const vis = new Set();
    SURVEY.sections.forEach((s, i) => {
      const sOk = !s.show || s.show(a);
      $(`.sec[data-s="${i}"]`).hidden = !sOk;
      for (const q of s.questions) {
        const ok = sOk && (!q.show || q.show(a));
        $(`.q[data-id="${q.id}"]`).hidden = !ok;
        if (ok) vis.add(q.id);
      }
    });
    return vis;
  }
  function fill(a) {
    for (const q of all) {
      const v = a[q.id]; if (v == null || q.type === 'note') continue;
      const els = document.getElementsByName(q.id);
      if (q.type === 'many') els.forEach((e) => { e.checked = v.includes(e.value); });
      else if (q.type === 'one' || q.type === 'scale') els.forEach((e) => { e.checked = e.value === v; });
      else els[0].value = v;
    }
  }
  function reset() {
    const keep = {};
    all.filter((q) => q.remember).forEach((q) => { keep[q.id] = store.get('mem_' + q.id, ''); });
    $('#form').querySelectorAll('input,textarea').forEach((e) => { if (e.type === 'radio' || e.type === 'checkbox') e.checked = false; else e.value = ''; });
    fill(keep);
    started = new Date().toISOString(); store.set('started', started); store.set('draft', null);
    $('#form').querySelectorAll('.bad').forEach((e) => e.classList.remove('bad'));
    visible(answers());
  }
  const draft = store.get('draft', null);
  if (draft) fill(draft); else reset();
  visible(answers());
  $('#form').addEventListener('input', (e) => {
    const q = e.target.closest('.q'); if (q) q.classList.remove('bad');
    const a = answers(); visible(a); store.set('draft', a); store.set('started', started);
  });

  function validate(a, vis) {
    let first = null;
    for (const q of all) {
      if (!vis.has(q.id) || q.type === 'note') continue;
      const box = $(`.q[data-id="${q.id}"]`), v = a[q.id];
      let msg = '';
      const empty = Array.isArray(v) ? !v.length : v === '';
      if (q.required && empty) msg = 'Ответьте на этот вопрос';
      else if (!empty && q.type === 'number') {
        const n = Number(v);
        if (!Number.isFinite(n)) msg = 'Нужно число';
        else if (q.min != null && n < q.min) msg = `Не меньше ${q.min}`;
        else if (q.max != null && n > q.max) msg = `Не больше ${q.max}`;
      }
      if (!msg && !empty && q.check) { const r = q.check(v, a); if (r !== true) msg = r; }
      box.classList.toggle('bad', !!msg); box.querySelector('.err').textContent = msg;
      if (msg && !first) first = box;
    }
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return !first;
  }

  $('#saveBtn').addEventListener('click', () => {
    const a = answers(), vis = visible(a);
    if (!validate(a, vis)) { toast('Проверьте отмеченные вопросы'); return; }
    const rec = { _uuid: uuid(), _form: SURVEY.id, _version: SURVEY.version, _device: device, _started: started, _saved: new Date().toISOString() };
    for (const q of all) {
      if (q.type === 'note') continue;
      const v = vis.has(q.id) ? a[q.id] : '';
      rec[q.id] = Array.isArray(v) ? v.join(' ') : v;
    }
    all.filter((q) => q.remember).forEach((q) => store.set('mem_' + q.id, a[q.id]));
    records.push({ data: rec, sent: 0 });
    store.set('records', records);
    reset(); window.scrollTo({ top: 0, behavior: 'smooth' });
    toast('Анкета сохранена в телефоне');
    status(); sync(false);
  });

  // ---------- sending ----------
  let busy = false;
  function status() {
    const pend = records.filter((r) => !r.sent).length;
    $('#syncBtn').textContent = `Отправить (${pend})`;
    $('#net').textContent = navigator.onLine ? 'В сети' : 'Нет сети';
    $('#net').classList.toggle('on', navigator.onLine);
    $('#stAll').textContent = records.length; $('#stPend').textContent = pend; $('#stSent').textContent = records.length - pend;
  }
  async function post(list) {
    const body = JSON.stringify(list.map((r) => r.data));
    try {
      const res = await fetch(url(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, redirect: 'follow' });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || 'ошибка таблицы');
      const ok = new Set(j.ids || []);
      list.forEach((r) => { if (ok.has(r.data._uuid)) r.sent = Date.now(); });
      return true;
    } catch (e) {
      if (!(e instanceof TypeError)) throw e;
      // Ответ не прочитать (браузер закрыл его) — отправляем вслепую; таблица сама отбросит повторы.
      await fetch(url(), { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body });
      list.forEach((r) => { r.sent = Date.now(); r.blind = 1; });
      return true;
    }
  }
  async function sync(manual, list) {
    if (busy) return;
    list = list || records.filter((r) => !r.sent);
    if (!list.length) { if (manual) toast('Все анкеты уже отправлены'); return; }
    if (!url()) { if (manual) { toast('Сначала укажите адрес таблицы в настройках'); openSet(); } return; }
    if (!navigator.onLine) { if (manual) toast('Нет интернета. Анкеты в телефоне, отправятся позже.'); return; }
    busy = true; $('#syncBtn').textContent = 'Отправка…';
    try {
      for (let i = 0; i < list.length; i += 50) await post(list.slice(i, i + 50));
      store.set('records', records);
      if (manual || list.length) toast(`Отправлено анкет: ${list.length}`);
    } catch (e) {
      if (manual) toast('Не удалось отправить: ' + e.message);
    }
    busy = false; status();
  }
  $('#syncBtn').addEventListener('click', () => sync(true));
  addEventListener('online', () => { status(); sync(false); });
  addEventListener('offline', status);
  setInterval(() => sync(false), 60000);

  // ---------- settings ----------
  const dlg = $('#dlg');
  function openSet() { $('#url').value = url(); $('#testRes').textContent = ''; status(); dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''); }
  $('#setBtn').addEventListener('click', openSet);
  $('#closeDlg').addEventListener('click', () => dlg.close());
  $('#saveUrl').addEventListener('click', () => {
    const v = $('#url').value.trim();
    if (v && !/^https:\/\/script\.google(usercontent)?\.com\//.test(v)) { $('#testRes').textContent = 'Адрес должен начинаться с https://script.google.com/'; return; }
    store.set('url', v); $('#testRes').textContent = v ? 'Адрес сохранён.' : 'Адрес очищен.'; sync(false);
  });
  $('#testUrl').addEventListener('click', async () => {
    const v = $('#url').value.trim() || url();
    if (!v) { $('#testRes').textContent = 'Адрес не указан.'; return; }
    $('#testRes').textContent = 'Проверяю…';
    try { const j = await (await fetch(v)).json(); $('#testRes').textContent = j.ok ? 'Связь с таблицей есть ✓' : 'Таблица ответила с ошибкой.'; }
    catch (e) { $('#testRes').textContent = navigator.onLine ? 'Не удалось связаться. Проверьте адрес и доступ «Все».' : 'Нет интернета.'; }
  });
  $('#resend').addEventListener('click', () => { records.forEach((r) => { r.sent = 0; }); store.set('records', records); status(); sync(true); });

  function download(name, text, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
    document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  const stamp = () => new Date().toISOString().slice(0, 10);
  $('#expJson').addEventListener('click', () => download(`${SURVEY.id}_${device}_${stamp()}.json`, JSON.stringify(records.map((r) => r.data), null, 1), 'application/json'));
  $('#expCsv').addEventListener('click', () => {
    const rows = records.map((r) => r.data);
    const cols = [...new Set(rows.flatMap(Object.keys))];
    const cell = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    download(`${SURVEY.id}_${device}_${stamp()}.csv`, '﻿' + [cols.map(cell).join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n'), 'text/csv');
  });

  let tt;
  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3200); }

  status(); sync(false);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
