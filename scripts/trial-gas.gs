// Google Apps Script（info@pt-vision.com のアカウントで、台帳スプレッドシートに紐づけて作る）
// 役割: 体験予約を台帳に記録し、メールで通知する。
// 設定は、同じプロジェクトの Config.gs に置く（合言葉と個人のアドレスを含むので Git に入れない）:
//   const CONFIG = { SECRET: "…", NOTIFY_TO: "info@pt-vision.com", NOTIFY_BCC: "…" };
// SECRET は Cloudflare の TRIAL_WEBHOOK_SECRET と同じ値。
// 最初に一度、エディタで setup を実行して権限を許可する。
// デプロイ: 種類「ウェブアプリ」／実行ユーザー「自分」／アクセスできるユーザー「全員」

var HEADER = ["受付日時", "お名前", "電話番号", "年齢", "性別", "備考"];

function sheet_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
}

function setup() {
  var sheet = sheet_();
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADER);
  sheet.setFrozenRows(1);
  MailApp.sendEmail(CONFIG.NOTIFY_TO, "【体験予約】通知の設定テスト", "このメールが届いていれば、体験予約の通知を送る準備ができています。");
}

function doPost(e) {
  const b = JSON.parse(e.postData.contents);
  if (!b.secret || b.secret !== CONFIG.SECRET) return reply({ ok: false });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = sheet_();
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADER);
    // 先頭の ' で、入力が数式として実行されるのを防ぐ（電話番号の先頭の0も残る）
    sheet.appendRow([new Date(), "'" + b.name, "'" + b.tel, "'" + b.age, "'" + b.gender, "'" + b.note]);
  } finally {
    lock.releaseLock();
  }

  MailApp.sendEmail({
    to: CONFIG.NOTIFY_TO,
    bcc: CONFIG.NOTIFY_BCC || "",
    subject: "【体験予約】" + b.name + " 様",
    body: "ホームページから体験予約が入りました。\n\nお名前: " + b.name + "\n電話番号: " + b.tel + "\n年齢: " + b.age +
      "\n性別: " + b.gender + "\n備考:\n" + (b.note || "なし") + "\n\nお電話で日時の確定をお願いします。",
  });
  return reply({ ok: true });
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
