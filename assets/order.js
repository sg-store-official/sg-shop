/* SG STORE — shared order logic for the second site.
   Orders go to the Telegram bot: sendPhoto with the order as the caption,
   sendMessage as the fallback. WhatsApp is for inquiries only. */
window.SG = (function () {
  var PAYMENT_NUMBER = '01033511989';
  var WHATSAPP_NUMBER = '201507807760';      // wa.me
  var WHATSAPP_LOCAL = '01507807760';        // shown to customers
  var TELEGRAM_HANDLE = '@SG_STORE_1';
  var TELEGRAM = {
    enabled: true,
    token: '9115185997:AAEr4j93EGtxN2IBUqiPpQVvHY0Mc4Y5JuE',
    chatId: '2023869368',
  };
  var INQUIRY_TEXT = 'السلام عليكم، عايز أستفسر عن باقات الشحن والشحن بالـ ID.';


  /* inline SVG icons — no emoji font needed, so they look the same on every phone */
  var ICON_PATHS = {
    parachute: '<path d="M2.6 10.6a9.4 9.4 0 0 1 18.8 0z" fill="currentColor" opacity=".92"/>' +
      '<path d="M6 10.6 12 17.6 18 10.6" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M12 10.6v7" stroke="currentColor" stroke-width="1.5"/>' +
      '<rect x="9.4" y="17.6" width="5.2" height="3.6" rx="1.1" fill="currentColor"/>',
    flame: '<path d="M12 2.4c.3 3 2.2 3.9 3.6 6.2A6.6 6.6 0 0 1 16.9 12a4.9 4.9 0 0 1-9.8 0c0-1.6.6-2.6 1.4-3.7.7 1 1.4 1.4 2 1.6-.6-2.5-.1-5 1.5-7.5z" fill="currentColor" opacity=".95"/>' +
      '<path d="M12 20.4a3 3 0 0 0 3-3c0-1.7-1.6-2.6-3-4.6-1.4 2-3 2.9-3 4.6a3 3 0 0 0 3 3z" fill="#fff" opacity=".28"/>',
    ball: '<circle cx="12" cy="12" r="9.1" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
      '<path d="M12 8.1 15.7 10.8 14.3 15.2h-4.6L8.3 10.8z" fill="currentColor"/>' +
      '<path d="M12 8.1V3.6M15.7 10.8l4-1.5M14.3 15.2l2.4 3.7M9.7 15.2l-2.4 3.7M8.3 10.8l-4-1.5" fill="none" stroke="currentColor" stroke-width="1.5"/>',
    trophy: '<path d="M8 3.6h8v4.6a4 4 0 0 1-8 0z" fill="currentColor"/>' +
      '<path d="M8 5H5.6a2.4 2.4 0 0 0 2.4 2.4M16 5h2.4A2.4 2.4 0 0 1 16 7.4" fill="none" stroke="currentColor" stroke-width="1.6"/>' +
      '<path d="M12 12.2v3.6" stroke="currentColor" stroke-width="1.8"/>' +
      '<path d="M10 15.8h4l.7 4.4H9.3z" fill="currentColor"/>',
    gem: '<path d="M6.2 3.4h11.6l3.2 5.2L12 20.6 3 8.6z" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
      '<path d="M3 8.6h18M9.2 3.4 6.2 8.6 12 20.6l5.8-12-3-5.2" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".75"/>',
    coins: '<ellipse cx="12" cy="6.6" rx="6.9" ry="3.1" fill="currentColor" opacity=".95"/>' +
      '<path d="M5.1 6.6v4.6c0 1.7 3.1 3.1 6.9 3.1s6.9-1.4 6.9-3.1V6.6" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
      '<path d="M5.1 11.4v4.6c0 1.7 3.1 3.1 6.9 3.1s6.9-1.4 6.9-3.1v-4.6" fill="none" stroke="currentColor" stroke-width="1.7"/>',
    camera: '<path d="M4 8.4h2.6l1.4-2.2h8l1.4 2.2H20a1.6 1.6 0 0 1 1.6 1.6v7.6A1.6 1.6 0 0 1 20 19.2H4a1.6 1.6 0 0 1-1.6-1.6v-7.6A1.6 1.6 0 0 1 4 8.4z" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
      '<circle cx="12" cy="13.6" r="3.2" fill="none" stroke="currentColor" stroke-width="1.7"/>',
    phone: '<path d="M6.6 3.4h3l1.4 3.6-2 1.4a11 11 0 0 0 5.2 5.2l1.4-2 3.6 1.4v3a2 2 0 0 1-2.2 2A16.4 16.4 0 0 1 4.6 5.6a2 2 0 0 1 2-2.2z" fill="currentColor"/>',
    check: '<circle cx="12" cy="12" r="9.4" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
      '<path d="m7.8 12.3 2.9 2.9 5.6-6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
    warn: '<path d="M12 3.6 21.4 20H2.6z" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
      '<path d="M12 9.2v5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="12" cy="17" r="1.2" fill="currentColor"/>',
    shield: '<path d="M12 2.8 20 6v6.2c0 4.4-3.2 7.4-8 9-4.8-1.6-8-4.6-8-9V6z" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
      '<path d="m8.6 11.8 2.4 2.4 4.4-4.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    bolt: '<path d="M13.4 2.6 5.6 13.4h5l-1.4 8 8.4-11.2h-5.2z" fill="currentColor"/>',
    card: '<rect x="2.6" y="5.4" width="18.8" height="13.2" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
      '<path d="M2.6 10h18.8" stroke="currentColor" stroke-width="1.7"/>'
  };

  function icon(name, size, color) {
    var p = ICON_PATHS[name];
    if (!p) return '';
    return '<svg viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) + '" ' +
      'aria-hidden="true" style="display:block;color:' + (color || 'currentColor') + '">' + p + '</svg>';
  }

  // his package tags carry decorative emoji; drop them so every phone shows the same label
  function plain(text) {
    return String(text == null ? '' : text)
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{2190}-\u{21FF}]/gu, '')
      .replace(/\s+/g, ' ')
      .replace(/[\s+•|,،–—-]+$/, '')
      .trim();
  }

  function money(n) {
    return Number(n).toLocaleString('en-US') + ' ج.م';
  }

  function normalizeDigits(value) {
    return String(value == null ? '' : value)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 1632); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 1776); })
      .replace(/[\s\-_.,]/g, '');
  }

  // digits: 8-12 numbers, the same rule the main site uses.
  function checkPlayerId(raw) {
    var digits = normalizeDigits(raw);
    if (!digits) return { ok: false, message: 'اكتب رقم الـ ID بتاعك في اللعبة الأول.' };
    if (!/^[0-9]+$/.test(digits)) return { ok: false, message: 'الـ ID لازم أرقام إنجليزي بس (0-9). اكتبه تاني من غير حروف أو مسافات.' };
    if (digits.length < 8 || digits.length > 12) return { ok: false, message: 'رقم الـ ID بيتكون من 8 لـ 12 رقم. اتأكد من الـ ID اللي جوه اللعبة.' };
    return { ok: true, value: digits };
  }

  function checkPhone(raw) {
    // يقبل أي رقم دولي: + اختيارية، مسافات وشرطات، من 7 لـ 15 رقم.
    var cleaned = normalizeDigits(String(raw == null ? '' : raw)).replace(/[\s\-().\u2010-\u2015]/g, '');
    if (!cleaned) return { ok: false, message: 'اكتب رقم الواتساب بتاعك الأول.' };
    if (!/^\+?[0-9]+$/.test(cleaned)) return { ok: false, message: 'رقم الواتساب لازم أرقام بس (ممكن يبدأ بـ +). اكتبه تاني من غير حروف.' };
    var digits = cleaned.replace(/[^0-9]/g, '');
    if (digits.length < 7 || digits.length > 15) return { ok: false, message: 'رقم الواتساب لازم من 7 لـ 15 رقم — اكتبه بالكود الدولي، مثال: +213672943644.' };
    return { ok: true, value: cleaned };
  }

  function nowText() {
    try {
      return new Date().toLocaleString('ar-EG-u-nu-latn', {
        timeZone: 'Africa/Cairo', day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true,
      });
    } catch (e) { return new Date().toISOString(); }
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function line(label, value) {
    var v = String(value == null ? '' : value).trim();
    return v ? label + ': ' + esc(v) : null;
  }

  function buildCaption(o) {
    return [
      '🛒 <b>طلب جديد - SG STORE</b>',
      line('المصدر', 'الموقع الجديد (/shop)'),
      line('النوع', o.type),
      line('اللعبة', o.game),
      line('الباقة', o.pkg),
      line('السعر', o.price),
      line('طريقة الدفع', o.payment),
      line('ID اللاعب', o.playerId),
      line('اسم العميل', o.customerName),
      line('واتساب العميل', o.contact),
      line('الوقت', nowText()),
    ].filter(Boolean).join('\n');
  }

  function sendText(base, text) {
    var body = new URLSearchParams();
    body.set('chat_id', TELEGRAM.chatId);
    body.set('text', text);
    body.set('parse_mode', 'HTML');
    body.set('disable_web_page_preview', 'true');
    return fetch(base + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: body.toString(),
      keepalive: true,
    }).catch(function () {});
  }

  // Sends the order. onState('sending'|'ok'|'fail') tells the page how the photo went.
  function sendOrder(o, onState) {
    var report = function (s) { try { if (onState) onState(s); } catch (e) {} };
    var cfg = TELEGRAM;
    if (!cfg || cfg.enabled !== true || !cfg.token || !cfg.chatId) { report('fail'); return; }
    var text = buildCaption(o);
    var base = 'https://api.telegram.org/bot' + cfg.token;
    var file = o.file || null;

    if (file) {
      report('sending');
      var fd = new FormData();
      fd.set('chat_id', cfg.chatId);
      fd.set('caption', text);
      fd.set('parse_mode', 'HTML');
      fd.set('photo', file, file.name || 'receipt.jpg');
      fetch(base + '/sendPhoto', { method: 'POST', body: fd })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && j.ok) { report('ok'); return; }
          sendText(base, text);
          report('fail');
        })
        .catch(function () {
          sendText(base, text);
          report('fail');
        });
      return;
    }
    sendText(base, text);
    report('ok');
  }

  function toast(message) {
    var box = document.getElementById('toast');
    if (!box) return;
    box.innerHTML = '';
    var d = document.createElement('div');
    d.textContent = message;
    box.appendChild(d);
    box.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { box.classList.add('hidden'); }, 3200);
  }

  function copy(text, okMessage) {
    var done = function () { toast(okMessage); };
    try {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(function () { fallback(); });
      } else { fallback(); }
    } catch (e) { fallback(); }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.top = '-9999px';
        document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); document.body.removeChild(ta);
        done();
      } catch (e) { toast('تعذر النسخ التلقائي، انسخ الرقم بإيدك.'); }
    }
  }

  function waInquiry() {
    window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(INQUIRY_TEXT), '_blank', 'noopener');
  }

  function closeInquiry() {
    var el = document.getElementById('inqSheet');
    if (el) el.classList.add('hidden');
  }

  function openInquiry() {
    var el = document.getElementById('inqSheet');
    if (!el) {
      el = document.createElement('div');
      el.id = 'inqSheet';
      el.className = 'inq-sheet';
      el.innerHTML =
        '<div class="inq-card" role="dialog" aria-modal="true" aria-label="استفسار">' +
          '<div class="inq-head"><b>استفسار سريع</b>' +
          '<button type="button" class="inq-x" aria-label="إغلاق">✕</button></div>' +
          '<a class="inq-row wa" href="https://wa.me/' + WHATSAPP_NUMBER + '" target="_blank" rel="noopener">' +
            '<span>واتساب</span><span class="ltr num">' + WHATSAPP_LOCAL + '</span></a>' +
          '<a class="inq-row tg" href="https://t.me/' + TELEGRAM_HANDLE.replace('@', '') + '" target="_blank" rel="noopener">' +
            '<span>تيليجرام</span><span class="ltr">' + TELEGRAM_HANDLE + '</span></a>' +
          '<p class="inq-note">الاستفسار للأسئلة بس — الطلب بيتم من زرار اطلب الآن.</p>' +
        '</div>';
      document.body.appendChild(el);
      el.addEventListener('click', function (e) { if (e.target === el) closeInquiry(); });
      el.querySelector('.inq-x').addEventListener('click', closeInquiry);
    }
    el.classList.remove('hidden');
  }

  function ussd(amount) {
    return '*9*7*' + PAYMENT_NUMBER + '*' + String(amount).replace(/[^0-9]/g, '') + '#';
  }

  // bonus helpers — everything reads window.SG_SHOP.bonusEvent, set in catalog.js
  function bonusEvent() {
    var ev = (window.SG_SHOP && window.SG_SHOP.bonusEvent) || {};
    if (!ev.enabled || !ev.endsAt) return null;
    var end = new Date(ev.endsAt).getTime();
    if (!(end > Date.now())) return null;
    return { end: end, byPackage: ev.bonusByPackage || {} };
  }

  function bonusFor(packageId) {
    var ev = bonusEvent();
    if (!ev) return 0;
    return Number(ev.byPackage[packageId] || 0);
  }

  function gameById(id) {
    var games = (window.SG_SHOP && window.SG_SHOP.games) || [];
    for (var i = 0; i < games.length; i++) if (games[i].id === id) return games[i];
    return null;
  }

  return {
    PAYMENT_NUMBER: PAYMENT_NUMBER,
    WHATSAPP_NUMBER: WHATSAPP_NUMBER,
    WHATSAPP_LOCAL: WHATSAPP_LOCAL,
    TELEGRAM_HANDLE: TELEGRAM_HANDLE,
    icon: icon,
    plain: plain,
    ICONS: { pubg: 'parachute', freefire: 'flame', fifa: 'ball', pes: 'trophy', growth: 'gem', sell: 'coins' },
    money: money,
    normalizeDigits: normalizeDigits,
    checkPlayerId: checkPlayerId,
    checkPhone: checkPhone,
    sendOrder: sendOrder,
    toast: toast,
    copy: copy,
    waInquiry: waInquiry,
    openInquiry: openInquiry,
    closeInquiry: closeInquiry,
    ussd: ussd,
    bonusEvent: bonusEvent,
    bonusFor: bonusFor,
    gameById: gameById,
  };
})();

/* The shop installs as its own app: this worker only ever controls /sg-shop/. */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    try {
      navigator.serviceWorker.register('sw.js?v=19', { scope: './' }).then(function (reg) {
        try { reg.update(); } catch (e) {}
      }).catch(function () {});
    } catch (e) {}
    // A new build takes over on the next load instead of waiting for the old tab to close.
    var reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (reloading) return;
      try { if (sessionStorage.getItem('sgSwReloaded') === '1') return; } catch (e) {}
      reloading = true;
      try { sessionStorage.setItem('sgSwReloaded', '1'); } catch (e) {}
      location.reload();
    });
    setTimeout(function () { try { sessionStorage.removeItem('sgSwReloaded'); } catch (e) {} }, 4000);
  });
}
