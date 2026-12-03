/* Private RSVP spreadsheet, public append-only submission endpoint. */
var RSVP_HEADERS = ['Thời gian', 'Tên khách', 'Bạn của', 'Tham dự', 'Người đi cùng', 'Tổng khách tham dự', 'Lời nhắn', 'Mã phản hồi'];
var RSVP_CHANNEL = 'huy-anh-rsvp';

// Run this ONCE from the Apps Script editor and authorize your Google account.
// Re-running it reuses the existing spreadsheet; it does not create a duplicate.
function setupRsvp() {
  var properties = PropertiesService.getScriptProperties();
  var id = properties.getProperty('RSVP_SHEET_ID');
  var book = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create('RSVP — Quốc Huy & Đinh Ánh');
  book.setSpreadsheetTimeZone('Asia/Ho_Chi_Minh');
  properties.setProperty('RSVP_SHEET_ID', book.getId());
  if (!properties.getProperty('RSVP_ALLOWED_ORIGINS')) properties.setProperty('RSVP_ALLOWED_ORIGINS', 'https://phamquochuy12.github.io');
  var sheet = book.getSheetByName('RSVP');
  if (!sheet) {
    sheet = !id && book.getSheets().length === 1 ? book.getSheets()[0].setName('RSVP') : book.insertSheet('RSVP');
  }
  prepareRsvpSheet_(sheet);
  Logger.log('RSVP spreadsheet: ' + book.getUrl());
  Logger.log('Allowed website origins: ' + properties.getProperty('RSVP_ALLOWED_ORIGINS'));
  return book.getUrl();
}

function prepareRsvpSheet_(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(RSVP_HEADERS);
    sheet.getRange(1, 1, 1, RSVP_HEADERS.length).setBackground('#4e542a').setFontColor('#ffffff').setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 165);
    sheet.setColumnWidth(2, 220);
    sheet.setColumnWidth(7, 320);
    sheet.hideColumns(8);
  }
  var headers = sheet.getRange(1, 1, 1, RSVP_HEADERS.length).getValues()[0];
  if (JSON.stringify(headers) !== JSON.stringify(RSVP_HEADERS)) throw new Error('RSVP sheet headers were changed. Restore the original headers.');
}

// Public GET exposes no guest data or spreadsheet identifiers.
function doGet() {
  return HtmlService.createHtmlOutput('Dịch vụ xác nhận tham dự đã sẵn sàng.');
}

function doPost(event) {
  var p = event && event.parameter || {};
  var properties = PropertiesService.getScriptProperties();
  var origins = (properties.getProperty('RSVP_ALLOWED_ORIGINS') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  if (origins.indexOf(p.parentOrigin) === -1 || !validRsvpId_(p.nonce) || !validRsvpId_(p.requestId)) return HtmlService.createHtmlOutput('Không thể gửi xác nhận từ địa chỉ này.');
  var response = { channel: RSVP_CHANNEL, nonce: p.nonce, requestId: p.requestId, ok: false };
  var lock;
  try {
    var data = validateRsvp_(p);
    lock = LockService.getScriptLock();
    if (!lock.tryLock(10000)) throw new Error('BUSY');
    var id = properties.getProperty('RSVP_SHEET_ID');
    if (!id) throw new Error('Run setupRsvp before deploying.');
    var sheet = SpreadsheetApp.openById(id).getSheetByName('RSVP');
    if (!sheet) throw new Error('RSVP sheet is missing.');
    prepareRsvpSheet_(sheet);
    var last = sheet.getLastRow();
    var duplicate = last > 1 && Boolean(sheet.getRange(2, 8, last - 1, 1).createTextFinder(p.requestId).matchEntireCell(true).findNext());
    if (!duplicate) {
      var row = [new Date(), sheetText_(data.name), data.side === 'bride' ? 'Cô dâu' : data.side === 'groom' ? 'Chú rể' : 'Chưa chọn', data.attendance === 'yes' ? 'Có' : 'Không', data.guests, data.attendance === 'yes' ? data.guests + 1 : 0, sheetText_(data.message), p.requestId];
      sheet.appendRow(row);
      sheet.getRange(sheet.getLastRow(), 1).setNumberFormat('dd/MM/yyyy HH:mm:ss');
      SpreadsheetApp.flush();
    }
    response.ok = true;
    response.duplicate = duplicate;
  } catch (error) {
    response.message = error.name === 'RSVPValidationError' ? error.message : 'Chưa thể lưu xác nhận. Bạn vui lòng thử lại sau ít phút nhé.';
    if (error.name !== 'RSVPValidationError') console.error(error);
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
  return rsvpReceipt_(response, p.parentOrigin);
}

function validateRsvp_(p) {
  var name = String(p.name || '').trim();
  var message = String(p.message || '').trim();
  var guests = String(p.guests === undefined ? '' : p.guests);
  var side = String(p.side || '');
  var attendance = String(p.attendance || '');
  if (String(p.website || '').trim()) invalidRsvp_('Chưa thể gửi xác nhận. Bạn vui lòng thử lại nhé.');
  if (!name || name.length > 100) invalidRsvp_('Bạn vui lòng nhập tên, tối đa 100 ký tự.');
  if (['', 'bride', 'groom'].indexOf(side) === -1) invalidRsvp_('Bạn vui lòng chọn cô dâu hoặc chú rể.');
  if (['yes', 'no'].indexOf(attendance) === -1) invalidRsvp_('Bạn vui lòng chọn có tham dự hay không.');
  if (!/^\d{1,2}$/.test(guests) || Number(guests) > 20) invalidRsvp_('Số người đi cùng cần từ 0 đến 20.');
  if (message.length > 1000) invalidRsvp_('Lời nhắn tối đa 1000 ký tự.');
  return { name: name, side: side, attendance: attendance, guests: Number(guests), message: message };
}

function invalidRsvp_(message) {
  var error = new Error(message);
  error.name = 'RSVPValidationError';
  throw error;
}

function validRsvpId_(value) { return typeof value === 'string' && /^[a-zA-Z0-9_-]{16,80}$/.test(value); }
function sheetText_(value) { return /^\s*[=+@-]/.test(value) ? "'" + value : value; }

function rsvpReceipt_(response, origin) {
  var json = JSON.stringify(response).replace(/</g, '\\u003c');
  var destination = JSON.stringify(origin).replace(/</g, '\\u003c');
  return HtmlService.createHtmlOutput('<!doctype html><meta charset="utf-8"><script>window.top.postMessage(' + json + ',' + destination + ');</script>')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
