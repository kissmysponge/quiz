/**
 * NYE Quiz answer sheet: Google Apps Script backend.
 *
 * Setup (once):
 * 1. Open the "NYE Quiz 2026 – Answers" Google Sheet. Extensions > Apps Script. Delete what's there and paste this whole file.
 * 2. Run the "setup" function once (pick it in the toolbar, press Run, allow the permissions).
 *    The Sheet's tabs are already made, so this mainly asks Google for permission.
 * 3. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone. Deploy.
 * 4. Copy the Web app URL into quiz/config.js (scriptUrl).
 *
 * On the night: use the "NYE Quiz" menu in the Sheet to lock answers at the end, and to mark them.
 */

var ANSWERS = 'Answers';
var CONTROL = 'Control';
var KEY = 'Answer key';
var SCORES = 'Scores';

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var c = ss.getSheetByName(CONTROL) || ss.insertSheet(CONTROL);
  if (c.getRange('A1').getValue() === '') {
    c.getRange('A1:B1').setValues([['Answers locked', false]]);
    c.getRange('B1').insertCheckboxes();
  }
  c.getRange('A3').setValue('Tick B1 (or use the NYE Quiz menu) to lock everyone\'s answers.');
  var a = ss.getSheetByName(ANSWERS) || ss.insertSheet(ANSWERS);
  if (a.getLastRow() === 0) a.appendRow(['Team', 'PIN', 'Last saved']);
  // Keep answers as plain text, so "1989" or "3/4" are never turned into numbers or dates.
  a.getRange(1, 1, a.getMaxRows(), a.getMaxColumns()).setNumberFormat('@');
  a.getRange('C:C').setNumberFormat('dd/mm hh:mm:ss');
  a.setFrozenRows(1);
  var k = ss.getSheetByName(KEY) || ss.insertSheet(KEY);
  if (k.getLastRow() === 0) {
    k.appendRow(['Answer box', 'Correct answer (separate alternatives with / )']);
    k.getRange('A2').setValue('e.g. r1q1');
    k.setFrozenRows(1);
  }
  var s1 = ss.getSheetByName('Sheet1');
  if (s1 && ss.getSheets().length > 1 && s1.getLastRow() === 0) ss.deleteSheet(s1);
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('NYE Quiz')
    .addItem('Lock answers', 'lockAnswers')
    .addItem('Unlock answers', 'unlockAnswers')
    .addSeparator()
    .addItem('Fill answer key boxes', 'fillKeyBoxes')
    .addItem('Mark answers', 'markAnswers')
    .addSeparator()
    .addItem('Send "starting soon" emails now', 'sendStartReminders')
    .addItem('Schedule "starting soon" emails for 5:45pm on 31 Dec', 'scheduleStartReminders')
    .addToUi();
}

// ---------- Team registration and "starting soon" emails ----------
var REGS = 'Registrations';
var QUIZ_URL = 'http://quiz.mrsspongescreations.com';

function regsSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var r = ss.getSheetByName(REGS);
  if (!r) {
    r = ss.insertSheet(REGS);
    r.appendRow(['Team', 'Name', 'Email', 'Registered', 'Reminder sent']);
    r.setFrozenRows(1);
    r.getRange(1, 1, r.getMaxRows(), 3).setNumberFormat('@');
  }
  return r;
}

function register_(body) {
  var team = safe_(body.team).slice(0, 60), name = safe_(body.name).slice(0, 60);
  var email = norm_(body.email).toLowerCase().slice(0, 120);
  if (!team || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json_({ ok: false, error: 'details' });
  var r = regsSheet_(), last = r.getLastRow();
  if (last > 1) {
    var emails = r.getRange(2, 3, last - 1, 1).getValues();
    for (var i = 0; i < emails.length; i++) {
      if (String(emails[i][0]).toLowerCase() === email) {
        r.getRange(i + 2, 1, 1, 2).setValues([[team, name]]);
        return json_({ ok: true, updated: true });
      }
    }
  }
  r.appendRow([team, name, email, new Date(), '']);
  return json_({ ok: true });
}

function sendStartReminders() {
  var r = regsSheet_(), last = r.getLastRow();
  if (last < 2) return;
  var rows = r.getRange(2, 1, last - 1, 5).getValues(), sent = 0;
  for (var i = 0; i < rows.length; i++) {
    if (rows[i][4] || !rows[i][2]) continue;
    var hi = rows[i][1] ? 'Hi ' + rows[i][1] + ',' : 'Hi,';
    MailApp.sendEmail({
      to: rows[i][2],
      name: "Mrs Sponge's NYE Quiz",
      subject: "Mrs Sponge's NYE Quiz starts at 6pm!",
      body: hi + '\n\nThe quiz goes live at 6pm. Your answer sheet is here:\n' + QUIZ_URL +
        '\n\nUse your team name "' + rows[i][0] + '" and pick a 4-digit PIN when you join.' +
        '\n\nEvery penny raised buys groceries for Dunfermline Food Bank: ko-fi.com/mrssponge' +
        '\n\nSee you there!\nMr & Mrs Sponge'
    });
    r.getRange(i + 2, 5).setValue(new Date());
    sent++;
  }
  try { SpreadsheetApp.getActiveSpreadsheet().toast(sent + ' reminder email(s) sent.'); } catch (e) {}
}

function scheduleStartReminders() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'sendStartReminders') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('sendStartReminders').timeBased().at(new Date('2026-12-31T17:45:00Z')).create();
  try { SpreadsheetApp.getActiveSpreadsheet().toast('Reminder emails scheduled for 5:45pm on 31 December.'); } catch (e) {}
}

function lockAnswers() { setLocked_(true); }
function unlockAnswers() { setLocked_(false); }
function setLocked_(v) {
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONTROL).getRange('B1').setValue(v);
}
function isLocked_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONTROL).getRange('B1').getValue() === true;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function norm_(s) {
  return String(s == null ? '' : s).trim().replace(/\s+/g, ' ');
}
function teamKey_(t) { return norm_(t).toLowerCase(); }
// Stops an answer like "=SUM(...)" being treated as a formula.
function safe_(s) { s = norm_(s).slice(0, 200); return /^[=+\-@]/.test(s) ? "'" + s : s; }

function findTeamRow_(sheet, team) {
  var last = sheet.getLastRow();
  if (last < 2) return -1;
  var names = sheet.getRange(2, 1, last - 1, 1).getValues();
  var k = teamKey_(team);
  for (var i = 0; i < names.length; i++) if (teamKey_(names[i][0]) === k) return i + 2;
  return -1;
}
function headers_(sheet) {
  return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
}

// GET ?action=status  |  GET ?action=load&team=..&pin=..
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action === 'load') {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ANSWERS);
    var row = findTeamRow_(sheet, p.team);
    if (row < 0) return json_({ ok: true, found: false, locked: isLocked_() });
    var h = headers_(sheet), vals = sheet.getRange(row, 1, 1, h.length).getValues()[0];
    if (String(vals[1]) !== String(p.pin)) return json_({ ok: false, error: 'pin' });
    var answers = {};
    for (var i = 3; i < h.length; i++) if (vals[i] !== '') answers[h[i]] = vals[i];
    return json_({ ok: true, found: true, team: vals[0], answers: answers, locked: isLocked_() });
  }
  if (p.action === 'total') return json_({ ok: true, total: total_() });
  if (p.action === 'status') return json_({ ok: true, locked: isLocked_(), poll: pollCounts_() });
  var regs = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(REGS);
  return json_({ ok: true, locked: isLocked_(), registered: regs ? Math.max(0, regs.getLastRow() - 1) : 0 });
}

// POST body (text/plain JSON): {team, pin, answers: {r1q1: "...", ...}}
// ---------- "When's the next quiz?" poll ----------
var POLL = 'Poll';
function pollSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(POLL);
  if (!sh) { sh = ss.insertSheet(POLL); sh.appendRow(['Voter', 'Choice', 'Time']); sh.setFrozenRows(1); }
  return sh;
}
function vote_(body) {
  var voter = String(body.voter || '').replace(/[^a-z0-9]/gi, '').slice(0, 40), choice = safe_(body.choice).slice(0, 80);
  if (!voter || !choice) return json_({ ok: false });
  var sh = pollSheet_(), last = sh.getLastRow(), row = -1;
  if (last > 1) {
    var ids = sh.getRange(2, 1, last - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === voter) { row = i + 2; break; }
  }
  if (row > 0) sh.getRange(row, 2, 1, 2).setValues([[choice, new Date()]]);
  else sh.appendRow([voter, choice, new Date()]);
  return json_({ ok: true, poll: pollCounts_() });
}
function pollCounts_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(POLL), out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().forEach(function (r) { out[r[0]] = (out[r[0]] || 0) + 1; });
  return out;
}

// ---------- Ko-fi donations ----------
// Ko-fi > Settings > API > Webhook URL = this web app's URL. Paste Ko-fi's verification token below.
var KOFI_TOKEN = '';
var DONATIONS = 'Donations';

function kofi_(raw) {
  var d = JSON.parse(raw);
  if (KOFI_TOKEN && d.verification_token !== KOFI_TOKEN) return json_({ ok: false });
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(DONATIONS);
  if (!sh) { sh = ss.insertSheet(DONATIONS); sh.appendRow(['Time', 'From', 'Amount', 'Type', 'Message', 'Ko-fi ID']); sh.setFrozenRows(1); }
  var id = String(d.kofi_transaction_id || d.message_id || '');
  if (id && sh.getLastRow() > 1) {
    var ids = sh.getRange(2, 6, sh.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]); });
    if (ids.indexOf(id) >= 0) return json_({ ok: true, duplicate: true });
  }
  sh.appendRow([new Date(), safe_(d.from_name || ''), Number(d.amount) || 0, safe_(d.type || ''), safe_(d.is_public === false ? '' : (d.message || '')), id]);
  return json_({ ok: true });
}

// Total raised = Ko-fi donations + anything typed into Control!B3 (other donations).
function total_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), t = Number(ss.getSheetByName(CONTROL).getRange('B3').getValue()) || 0;
  var sh = ss.getSheetByName(DONATIONS);
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 3, sh.getLastRow() - 1, 1).getValues().forEach(function (r) { t += Number(r[0]) || 0; });
  return Math.round(t * 100) / 100;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (e.parameter && e.parameter.data) return kofi_(e.parameter.data);
    var body = JSON.parse(e.postData.contents);
    if (body.action === 'register') return register_(body);
    if (body.action === 'vote') return vote_(body);
    if (isLocked_()) return json_({ ok: false, error: 'locked', locked: true });
    var team = norm_(body.team).slice(0, 60), pin = String(body.pin || '').replace(/\D/g, '').slice(0, 6);
    if (!team || pin.length < 4) return json_({ ok: false, error: 'team' });
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ANSWERS);
    var row = findTeamRow_(sheet, team);
    if (row > 0 && String(sheet.getRange(row, 2).getValue()) !== pin) return json_({ ok: false, error: 'pin' });
    if (row < 0) { sheet.appendRow([safe_(team), pin, new Date()]); row = sheet.getLastRow(); }
    var answers = body.answers || {};
    var h = headers_(sheet);
    var added = [];
    Object.keys(answers).forEach(function (k) {
      if (!/^r\d+q\d+[a-z]?$/.test(k)) return;
      if (h.indexOf(k) < 0) { h.push(k); added.push(k); }
    });
    if (sheet.getMaxColumns() < h.length) {
      var start = sheet.getMaxColumns();
      sheet.insertColumnsAfter(start, h.length - start + 20);
      sheet.getRange(1, start + 1, sheet.getMaxRows(), sheet.getMaxColumns() - start).setNumberFormat('@');
    }
    if (added.length) sheet.getRange(1, h.length - added.length + 1, 1, added.length).setValues([added]);
    var current = sheet.getRange(row, 1, 1, h.length).getValues()[0];
    for (var i = 3; i < h.length; i++) {
      if (Object.prototype.hasOwnProperty.call(answers, h[i])) current[i] = safe_(answers[h[i]]);
    }
    current[2] = new Date();
    sheet.getRange(row, 1, 1, h.length).setValues([current]);
    return json_({ ok: true, saved: new Date().toISOString(), locked: false });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Copies every answer box name from the Answers sheet into the Answer key sheet, so you only type the answers.
function fillKeyBoxes() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var h = headers_(ss.getSheetByName(ANSWERS)).slice(3);
  var k = ss.getSheetByName(KEY);
  var have = k.getLastRow() > 1 ? k.getRange(2, 1, k.getLastRow() - 1, 1).getValues().map(function (r) { return r[0]; }) : [];
  h.sort(sortBox_).forEach(function (b) { if (have.indexOf(b) < 0) k.appendRow([b, '']); });
}
function sortBox_(a, b) {
  var pa = a.match(/r(\d+)q(\d+)([a-z]?)/), pb = b.match(/r(\d+)q(\d+)([a-z]?)/);
  return (pa[1] - pb[1]) || (pa[2] - pb[2]) || (pa[3] < pb[3] ? -1 : pa[3] > pb[3] ? 1 : 0);
}
function simplify_(s) {
  return norm_(s).toLowerCase().replace(/[’']/g, '').replace(/&/g, 'and').replace(/[^a-z0-9 ]/g, ' ')
    .replace(/^(the|a|an) /, '').replace(/\s+/g, ' ').trim();
}

// Marks every team against the Answer key (ignores case, punctuation and a leading "The").
// Writes a Scores sheet: one column per round plus a total, and a Check sheet listing answers marked wrong.
function markAnswers() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var a = ss.getSheetByName(ANSWERS), k = ss.getSheetByName(KEY);
  var h = headers_(a), last = a.getLastRow();
  if (last < 2) return;
  var rows = a.getRange(2, 1, last - 1, h.length).getValues();
  var key = {};
  if (k.getLastRow() > 1) k.getRange(2, 1, k.getLastRow() - 1, 2).getValues().forEach(function (r) {
    if (r[0] && r[1] !== '') key[r[0]] = String(r[1]).split('/').map(simplify_).filter(String);
  });
  var maxRound = 0;
  h.forEach(function (b) { var m = /^r(\d+)/.exec(b); if (m) maxRound = Math.max(maxRound, +m[1]); });
  var out = [['Team'].concat(Array.apply(null, Array(maxRound)).map(function (_, i) { return 'Round ' + (i + 1); })).concat(['Total'])];
  var check = [['Team', 'Answer box', 'Their answer', 'Accepted answers']];
  rows.forEach(function (r) {
    var per = Array.apply(null, Array(maxRound)).map(function () { return 0; });
    for (var i = 3; i < h.length; i++) {
      var box = h[i], given = simplify_(r[i]), ok = key[box];
      if (!ok) continue;
      var rn = +/^r(\d+)/.exec(box)[1];
      if (given && ok.indexOf(given) >= 0) per[rn - 1] += 1;
      else if (given) check.push([r[0], box, r[i], ok.join(' / ')]);
    }
    out.push([r[0]].concat(per).concat([per.reduce(function (x, y) { return x + y; }, 0)]));
  });
  var s = ss.getSheetByName(SCORES) || ss.insertSheet(SCORES);
  s.clear(); s.getRange(1, 1, out.length, out[0].length).setValues(out); s.setFrozenRows(1);
  var c = ss.getSheetByName('Check') || ss.insertSheet('Check');
  c.clear(); c.getRange(1, 1, check.length, 4).setValues(check); c.setFrozenRows(1);
}
