/**
 * Pasindu & Kaushalya – Wedding RSVP & Wishes → Google Sheets
 *
 * Paste this whole file into Extensions > Apps Script (Code.gs) of the spreadsheet,
 * then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * Sheets "RSVP" and "Wishes" (with headers) are created automatically.
 */

const SPREADSHEET_ID = '1DZIibhFryYFpKX1Jd_n7DgTwRFaarerVRmw-gopMw9o';

const SHEETS = {
  RSVP: {
    name: 'RSVP',
    headers: ['Timestamp', 'Guest Name', 'Attendance', 'Number of Guests', 'Dietary Notes', 'Invited As'],
    widths: [170, 220, 170, 140, 300, 220],
    row: (p) => [new Date(), p.name, p.attendance, Number(p.guests) || 0, p.dietaryNotes, p.invitedAs],
  },
  WISH: {
    name: 'Wishes',
    headers: ['Timestamp', 'Name', 'Message', 'Invited As'],
    widths: [170, 220, 500, 220],
    row: (p) => [new Date(), p.name, p.message, p.invitedAs],
  },
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const payload = parsePayload_(e);
    const config = SHEETS[String(payload.sheet || '').toUpperCase()];
    if (!config) {
      return jsonResponse_({ ok: false, error: 'Invalid sheet. Use RSVP or WISH.' });
    }

    const clean = {};
    Object.keys(payload).forEach((k) => (clean[k] = sanitize_(payload[k])));

    const sheet = getOrCreateSheet_(config);
    sheet.appendRow(config.row(clean));

    return jsonResponse_({ ok: true });
  } catch (error) {
    return jsonResponse_({ ok: false, error: String(error && error.message ? error.message : error) });
  } finally {
    try { lock.releaseLock(); } catch (_e) {}
  }
}

function doGet() {
  return jsonResponse_({ ok: true, message: 'Wedding form endpoint is running.' });
}

/** Run once from the editor (optional) to create both sheets up front. */
function setup() {
  Object.keys(SHEETS).forEach((key) => getOrCreateSheet_(SHEETS[key]));
}

function getOrCreateSheet_(config) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(config.name);
  if (!sheet) sheet = ss.insertSheet(config.name);

  const headerRange = sheet.getRange(1, 1, 1, config.headers.length);
  const current = headerRange.getValues()[0];
  const matches = config.headers.every((h, i) => current[i] === h);

  if (!matches) {
    if (sheet.getLastRow() > 0 && current.some((v) => v !== '')) {
      sheet.insertRowBefore(1); // keep any existing data, put headers on top
    }
    sheet.getRange(1, 1, 1, config.headers.length)
      .setValues([config.headers])
      .setFontWeight('bold')
      .setFontColor('#ffffff')
      .setBackground('#5c4033')
      .setHorizontalAlignment('center');
    sheet.setFrozenRows(1);
    config.widths.forEach((w, i) => sheet.setColumnWidth(i + 1, w));
    sheet.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }
  return sheet;
}

/** Prevent spreadsheet formula injection and trim long input. */
function sanitize_(value) {
  let s = String(value == null ? '' : value).trim().slice(0, 2000);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function parsePayload_(e) {
  const params = e && e.parameter ? e.parameter : {};
  if (Object.keys(params).length > 0) return params;

  const contents = e && e.postData && e.postData.contents ? e.postData.contents : '';
  if (!contents) return {};
  try {
    return JSON.parse(contents);
  } catch (_error) {
    return {};
  }
}

function jsonResponse_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
