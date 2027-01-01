/**
 * Google Apps Script backend for the website's contact form.
 * It appends each message to a Google Sheet (and can optionally e-mail you).
 *
 * SETUP
 *  1. Open the Google Sheet that should collect messages.
 *     Row 1 must contain these headers (any order): Timestamp | Name | Email | Message
 *  2. Extensions → Apps Script. Replace everything with this file and Save.
 *  3. Deploy → New deployment → type "Web app"
 *       Execute as:     Me
 *       Who has access: Anyone          ← must be "Anyone", or the site gets 403
 *     Click Deploy and authorise when Google asks.
 *  4. Copy the Web app URL (ends in /exec) into `contactEndpoint` in src/data/site.ts.
 *
 * Changed this script later? Deploy → Manage deployments → edit (pencil) →
 * Version: "New version" → Deploy. The URL stays the same.
 */

const SHEET_NAME = ''; // '' = first sheet in the spreadsheet
const NOTIFY_EMAIL = 'mahim1066@gmail.com'; // gets an e-mail per message; '' to turn off

function doPost(e) {
  const p = (e && e.parameter) || {};

  // Spam trap: the hidden "website" field is only ever filled by bots.
  if (p.website) return json({ result: 'success' });

  const lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = SHEET_NAME ? book.getSheetByName(SHEET_NAME) : book.getSheets()[0];
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const now = new Date();
    const row = headers.map(function (h) {
      const key = String(h).trim();
      if (/^(timestamp|date)$/i.test(key)) return now;
      return String(p[key] || '').slice(0, 5000);
    });
    sheet.appendRow(row);

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        replyTo: p.Email || NOTIFY_EMAIL,
        subject: 'Website message from ' + (p.Name || 'a visitor'),
        body: (p.Message || '') + '\n\n— ' + (p.Name || '') + ' <' + (p.Email || '') + '>',
      });
    }
    return json({ result: 'success' });
  } catch (err) {
    return json({ result: 'error', error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Run once from the editor: asks for the e-mail permission and sends a test message. */
function testEmail() {
  MailApp.sendEmail(NOTIFY_EMAIL, 'Website contact form test', 'E-mail notifications are working.');
}

/** Lets you open the /exec URL in a browser to check the deployment is public. */
function doGet() {
  return json({ result: 'ok', message: 'Contact endpoint is live. Send a POST to submit.' });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
