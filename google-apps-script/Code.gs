/**
 * مساعد الموزع — Google Apps Script (يُوضع في حساب Gmail الخاص بالتطبيق فقط)
 *
 * المهام:
 * 1) فحص كل رسالة محولة جديدة من نطاقات الشركات (xylem.com, weg.net, أو أي نطاق جديد)
 *    كل 15 دقيقة، قراءة نصها ومرفقاتها (PDF / Excel / صور)، وإرسالها إلى التطبيق لتحليلها.
 * 2) وسم الرسالة بـ "تمت_المعالجة" حتى لا تُكرر.
 * 3) تشغيل فحص يومي/أسبوعي لخلاصة أخبار WEG الرسمية (https://wegpress.net/feed/) وموقع Xylem.
 *
 * لا يطلب هذا السكربت أي صلاحية على Gmail الموزع الشخصي إطلاقاً.
 */

// === ضع رابط التطبيق المنشور ورمز التأمين هنا ===
const APP_BASE_URL = 'https://ais-pre-6dezjl6n57ep3xi2uyr6pa-183867679198.europe-west1.run.app';
const INGEST_SECRET = 'CHANGE_ME_TO_MATCH_SERVER_INGEST_SECRET'; // اختياري إن لم تضبطه على الخادم
const PROCESSED_LABEL = 'تمت_المعالجة';

// الشركات والنطاقات المراقبة (أضف أي شركة جديدة هنا بنفس الصيغة)
const TRACKED_COMPANIES = [
  { name: 'Lowara', domain: 'xylem.com' },
  { name: 'WEG', domain: 'weg.net' },
];

function getOrCreateLabel(name) {
  let label = GmailApp.getUserLabelByName(name);
  if (!label) {
    label = GmailApp.createLabel(name);
  }
  return label;
}

/**
 * شغّلها عبر مشغّل زمني (Trigger) كل 15 دقيقة
 */
function checkForwardedEmails() {
  const label = getOrCreateLabel(PROCESSED_LABEL);
  const threads = GmailApp.search('-label:' + PROCESSED_LABEL + ' in:inbox', 0, 15);

  for (let i = 0; i < threads.length; i++) {
    const thread = threads[i];
    const messages = thread.getMessages();

    for (let j = 0; j < messages.length; j++) {
      const msg = messages[j];
      const from = msg.getFrom() || '';
      const subject = msg.getSubject() || '';
      const bodyText = (msg.getPlainBody() || '').slice(0, 22000);

      // التحقق من وجود نطاق إحدى الشركات في عنوان المرسل أو نص الرسالة المحولة
      const combined = (from + '\n' + bodyText.slice(0, 1500)).toLowerCase();
      const matched = TRACKED_COMPANIES.find(function (c) {
        return combined.indexOf(c.domain.toLowerCase()) !== -1;
      });
      if (!matched) {
        continue;
      }

      // قراءة المرفقات (حتى 5 مرفقات بحجم مناسب)
      const rawAtts = msg.getAttachments({ includeInlineImages: false }).slice(0, 5);
      const attachments = [];
      for (let k = 0; k < rawAtts.length; k++) {
        const att = rawAtts[k];
        if (att.getSize() > 8 * 1024 * 1024) continue; // تخطي الملفات الضخمة جداً
        attachments.push({
          fileName: att.getName(),
          mimeType: att.getContentType() || 'application/octet-stream',
          dataBase64: Utilities.base64Encode(att.getBytes()),
        });
      }

      const payload = {
        from: from,
        subject: subject,
        bodyText: bodyText,
        companies: TRACKED_COMPANIES,
        attachments: attachments,
      };

      try {
        const resp = UrlFetchApp.fetch(APP_BASE_URL + '/api/ingest/email', {
          method: 'post',
          contentType: 'application/json',
          headers: { 'x-ingest-token': INGEST_SECRET },
          payload: JSON.stringify(payload),
          muteHttpExceptions: true,
        });
        if (resp.getResponseCode() >= 200 && resp.getResponseCode() < 300) {
          Logger.log('Analyzed OK: ' + subject);
        } else {
          Logger.log('Ingest HTTP ' + resp.getResponseCode() + ': ' + resp.getContentText());
        }
      } catch (err) {
        Logger.log('Ingest error: ' + err);
      }
    }

    thread.addLabel(label);
  }
}

/**
 * شغّلها عبر مشغّل زمني (Trigger) يومياً أو أسبوعياً لفحص أخبار 2026+
 */
function checkManufacturerNewsWeekly() {
  try {
    const resp = UrlFetchApp.fetch(APP_BASE_URL + '/api/news/fetch-live', {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({ existingUrls: [], limit: 4 }),
      muteHttpExceptions: true,
    });
    Logger.log('News check HTTP ' + resp.getResponseCode());
  } catch (err) {
    Logger.log('News check error: ' + err);
  }
}
