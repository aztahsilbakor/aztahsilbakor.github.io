/**
 * Приём анкет в Google Таблицу.
 * Таблица → Расширения → Apps Script → вставить этот код → Развернуть → Новое развертывание →
 * тип «Веб-приложение», «Запуск от имени: я», «Доступ: Все» → скопировать адрес /exec.
 *
 * Каждая форма пишет в свой лист (по полю _form). Столбцы создаются сами.
 * Одна и та же анкета (по _uuid) дважды не записывается.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const data = JSON.parse(e.postData.contents);
    const list = Array.isArray(data) ? data : [data];
    const byForm = {};
    list.forEach(function (r) { (byForm[r._form || 'answers'] = byForm[r._form || 'answers'] || []).push(r); });
    let saved = 0;
    Object.keys(byForm).forEach(function (form) { saved += writeRows_(form, byForm[form]); });
    return json_({ ok: true, saved: saved, ids: list.map(function (r) { return r._uuid; }) });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json_({ ok: true, service: 'survey-inbox', time: new Date().toISOString() });
}

function writeRows_(form, recs) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(form) || ss.insertSheet(form);
  const lastCol = sh.getLastColumn();
  const headers = lastCol ? sh.getRange(1, 1, 1, lastCol).getValues()[0].map(String) : ['_received'];
  recs.forEach(function (r) { Object.keys(r).forEach(function (k) { if (headers.indexOf(k) < 0) headers.push(k); }); });
  sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sh.setFrozenRows(1);

  const idCol = headers.indexOf('_uuid') + 1;
  const n = sh.getLastRow() - 1;
  const seen = {};
  if (idCol && n > 0) sh.getRange(2, idCol, n, 1).getValues().forEach(function (v) { seen[v[0]] = 1; });

  const now = new Date();
  const rows = recs.filter(function (r) {
    if (seen[r._uuid]) return false;
    seen[r._uuid] = 1;
    return true;
  }).map(function (r) {
    return headers.map(function (h) { return h === '_received' ? now : (r[h] == null ? '' : r[h]); });
  });
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, headers.length).setValues(rows);
  return rows.length;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
