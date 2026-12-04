/**
 * Lake Simcoe Movers website forms.
 *
 * Emails every moving-quote, supply-quote and contact request from www.lakesimcoemovers.com
 * to the Google account that deployed this script (Darren's own Gmail). It never emails
 * customers. Press Reply on the notification to answer the customer directly.
 *
 * Deployed as a web app: Execute as "Me", access "Anyone". The site's src/js/site.js holds
 * the web app address in FORM_ENDPOINT.
 */
const FORM_NAMES = {
  'quote': 'Moving quote request',
  'supplies': 'Supply quote request',
  'contact-form': 'Website message',
};

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const title = FORM_NAMES[data.form];
    const name = clean_(data.name, 100);
    const email = clean_(data.email, 200);
    if (!title || !name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply_({ ok: false });
    const summary = clean_(data.summary, 6000) || title;
    const date = data.form === 'quote' && data.date ? ', ' + clean_(data.date, 20) : '';
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      replyTo: email,
      name: 'Lake Simcoe Movers website',
      subject: title + ': ' + name + date,
      body: summary + '\n\nSent from the form on www.lakesimcoemovers.com. Press Reply to answer ' + name + '.',
    });
    return reply_({ ok: true });
  } catch (err) {
    console.error(err);
    return reply_({ ok: false });
  }
}

function doGet() {
  return reply_({ ok: true, note: 'Lake Simcoe Movers website forms are running.' });
}

function clean_(value, max) {
  return String(value == null ? '' : value).replace(/\r/g, '').trim().slice(0, max);
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * If the form emails ever stop: open this script, pick "authorize" next to Run, press Run, and
 * tick every box on Google's permission screen (send email as you, see your email address).
 */
function authorize() {
  ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL);
  console.log('All set: the website forms can email you.');
}
