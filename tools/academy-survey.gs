/**
 * INSIA Academy pulse survey → Google Sheet receiver (Google Apps Script).
 *
 * Setup (about 5 minutes, once):
 *  1. Create a Google Sheet, e.g. "INSIA Academy – Pulse Survey".
 *  2. In the Sheet: Extensions → Apps Script. Delete the sample code, paste this whole file, save.
 *  3. Deploy → New deployment → type "Web app".
 *       Execute as: Me.   Who has access: Anyone.
 *     Authorise when asked (it only needs access to this Sheet).
 *  4. Copy the Web app URL (ends in /exec) and paste it into ENDPOINT at the top of
 *     assets/js/survey.js, then publish the site. The "Preview" note on the survey disappears.
 *
 * Each response becomes one row in the "Responses" tab. Multi-choice answers are comma-separated.
 * If you add a question in survey.js, add its id to HEADERS below and create a new deployment version.
 */
const SHEET_NAME = "Responses";
const HEADERS = [
  "submitted", "name", "email", "phone", "institution", "university", "stage", "dept",
  "python", "math", "ml", "frameworks", "papers", "gpu",
  "cohorts", "goals", "topics", "track", "idea",
  "format", "days", "time", "start", "hours", "fee", "pull", "heard", "likely", "comments", "consent",
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    if (p.website) return ok_();                          // honeypot field filled → bot, ignore
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) {
      sh.appendRow(HEADERS.concat(["received"]));
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, HEADERS.length + 1).setFontWeight("bold");
    }
    const clean = v => String(v == null ? "" : v).slice(0, 2000).replace(/^[=+\-@]/, "'$&");  // stop formula injection
    sh.appendRow(HEADERS.map(h => clean(p[h])).concat([new Date()]));
    return ok_();
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return ok_(); }
function ok_() { return ContentService.createTextOutput("ok"); }
