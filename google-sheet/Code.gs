/**
 * Elite Brands — Google Sheet lead logger
 * -------------------------------------------------------------
 * Every verified unlock on the website is appended as a row.
 *
 * Setup (5 minutes):
 *  1. Create a Google Sheet, e.g. "Elite Brands — Unlocks".
 *  2. Extensions → Apps Script. Delete the sample code and paste this whole file.
 *  3. Change SECRET below to a long random string.
 *  4. Deploy → New deployment → type "Web app".
 *       Execute as: Me      Who has access: Anyone
 *     Click Deploy, authorise, and copy the Web app URL.
 *  5. In Netlify → Site configuration → Environment variables add:
 *       LEAD_WEBHOOK_URL    = <the Web app URL>
 *       LEAD_WEBHOOK_SECRET = <the same SECRET as below>
 *     then redeploy the site.
 */
const SECRET = "change-me-to-a-long-random-string";
const SHEET_NAME = "Unlocks";
const HEADERS = ["Timestamp (IST)", "Full name", "Policy number", "Mobile", "Status", "Code issued"];

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || "{}");
    if (data.secret !== SECRET) return out({ ok: false, error: "unauthorised" });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
    }

    const ts = Utilities.formatDate(new Date(data.timestamp || Date.now()), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");
    // Leading apostrophe keeps numbers like mobiles/policy IDs as text (no scientific notation, no formula injection)
    const asText = (v) => "'" + String(v || "");
    sheet.appendRow([ts, asText(data.name), asText(data.policyNumber), asText(data.mobile), data.status || "", asText(data.code)]);

    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
