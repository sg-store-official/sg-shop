/* SG STORE — product page (one game per URL: game.html?g=pubg&p=uc-1) */
(function () {
  var S = window.SG;
  var params = new URLSearchParams(location.search);
  var game = S.gameById(params.get('g') || 'pubg');
  if (!game) { location.replace('index.html'); return; }

  var state = { pkg: null, file: null, sent: false };
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- header ---------- */
  document.title = 'SG STORE | ' + game.name;
  $('prodArt').innerHTML = '<img class="prod-img" src="' + (game.art || '') + '" alt="' + game.name + '" width="256" height="256" decoding="async" />';
  $('prodArt').style.background = 'linear-gradient(145deg,' + game.accent + '38,#0E1220 70%)';
  $('prodTitle').textContent = game.name;
  $('prodMeta').textContent = game.en + ' • ' + game.tagline;
  $('idLabel').textContent = game.idLabel;
  if (game.id === 'growth') {
    $('idHelp').textContent = 'الـ ID مطلوب في كل الباقات — اكتب رقم الـ ID بتاعك في ببجي العالمية.';
    $('playerId').placeholder = 'مثال: 5123456789';
  }
  $('pkgCount').textContent = game.packages.length + ' باقة';

  /* ---------- bonus note ---------- */
  (function () {
    var note = $('bonusNote');
    var ev = S.bonusEvent();
    var hasBonus = game.packages.some(function (p) { return S.bonusFor(p.id) > 0; });
    if (hasBonus && ev) {
      note.textContent = 'الزيادة (+) بتتستلم من داخل اللعبة من حدث هدايا الشراء — الشدات الأساسية بتوصل على حسابك.';
    } else if (game.id === 'pubg') {
      note.textContent = 'الشحن بالـ ID فقط — الشدات الأساسية بتوصل على حسابك.';
    } else {
      note.textContent = '';
      note.classList.add('hidden');
    }
  })();

  /* ---------- bundles ---------- */
  function renderBundles() {
    var box = $('bundles');
    box.innerHTML = '';
    game.packages.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'bundle' + (p.vip ? ' vip' : '') + (game.id === 'growth' ? ' reward' : '');
      b.setAttribute('data-id', p.id);
      b.setAttribute('aria-pressed', 'false');

      if (game.id === 'growth') {
        b.innerHTML =
          '<span class="amt">' + S.plain(p.title) + '</span>' +
          '<span class="unit">' + S.plain(p.reward) + '</span>' +
          '<span class="pr">' + S.money(p.price) + '</span>' +
          (p.badge ? '<span class="tag">' + S.plain(p.badge) + '</span>' : '');
      } else {
        var bonus = S.bonusFor(p.id);
        b.innerHTML =
          '<span class="amt">' + p.amount + ' ' + game.unit + '</span>' +
          '<span class="pr">' + S.money(p.price) + '</span>' +
          (bonus ? '<span class="bonus">+' + bonus + ' زيادة</span>' : '') +
          (p.tag ? '<span class="tag">' + S.plain(p.tag) + '</span>' : '');
      }

      b.addEventListener('click', function () { selectPackage(p.id); });
      box.appendChild(b);
    });
  }

  function selectPackage(id) {
    state.pkg = null;
    for (var i = 0; i < game.packages.length; i++) if (game.packages[i].id === id) state.pkg = game.packages[i];
    var nodes = document.querySelectorAll('.bundle');
    for (var j = 0; j < nodes.length; j++) {
      var on = nodes[j].getAttribute('data-id') === id;
      nodes[j].classList.toggle('sel', on);
      nodes[j].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    $('pkgErr').classList.add('hidden');
    updateTotals();
  }

  function needsId() {
    if (!state.pkg) return true;
    if (game.id === 'growth') return !!state.pkg.requiresId;
    return true;
  }

  function updateTotals() {
    var price = state.pkg ? state.pkg.price : 0;
    $('totalText').textContent = state.pkg ? S.money(price) : '—';
    $('barBtn').textContent = state.pkg ? 'اطلب الآن' : 'اختار باقة';
    var code = S.ussd(price || 0);
    $('ussdCode').textContent = state.pkg ? code : '*9*7*' + S.PAYMENT_NUMBER + '*#';
    $('ussdCall').setAttribute('href', 'tel:' + encodeURIComponent(code));
    if (!needsId()) {
      $('idField').classList.add('hidden');
    } else {
      $('idField').classList.remove('hidden');
    }
  }

  /* ---------- screenshot ---------- */
  $('shotInput').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) {
      state.file = null;
      showErr('shotField', 'shotErr', 'الصورة أكبر من 10 ميجا. صوّرها تاني بجودة أقل.');
      return;
    }
    state.file = f;
    $('uploadBox').classList.add('has');
    $('uploadBox').classList.remove('invalid');
    $('upTitle').textContent = 'الصورة جاهزة ✓';
    $('upSub').textContent = f.name.length > 34 ? f.name.slice(0, 31) + '...' : f.name;
    $('shotErr').classList.add('hidden');
  });

  /* ---------- errors ---------- */
  function showErr(fieldId, errId, message) {
    var f = $(fieldId), e = $(errId);
    if (f) f.classList.add('invalid');
    if (e) { e.textContent = message; e.classList.remove('hidden'); }
  }
  function clearErr(fieldId, errId) {
    var f = $(fieldId), e = $(errId);
    if (f) f.classList.remove('invalid');
    if (e) { e.classList.add('hidden'); e.textContent = ''; }
  }
  $('playerId').addEventListener('input', function () { clearErr('idField', 'idErr'); });
  $('customerWa').addEventListener('input', function () { clearErr('idField', 'waErr'); });

  /* ---------- submit ---------- */
  function validate() {
    var first = null;
    if (!state.pkg) {
      $('pkgErr').classList.remove('hidden');
      first = $('stepPkg');
    }
    if (needsId()) {
      var id = S.checkPlayerId($('playerId').value);
      if (!id.ok) { showErr('idField', 'idErr', id.message); if (!first) first = $('stepId'); }
      else clearErr('idField', 'idErr');
    }
    var waRaw = $('customerWa').value.trim();
    if (waRaw) {
      var wa = S.checkPhone(waRaw);
      if (!wa.ok) { showErr('idField', 'waErr', wa.message); if (!first) first = $('stepId'); }
      else clearErr('idField', 'waErr');
    }
    if (!state.file) {
      $('uploadBox').classList.add('invalid');
      showErr('shotField', 'shotErr', 'صورة التحويل مطلوبة — من غيرها الطلب مش هيتبعت.');
      if (!first) first = $('stepPay');
    }
    return first;
  }

  function packageLabel(p) {
    if (game.id === 'growth') return p.title + ' — ' + p.reward;
    var bonus = S.bonusFor(p.id);
    return p.amount + ' ' + game.unit + (bonus ? ' + ' + bonus + ' بونص' : '');
  }

  function orderCaptionFields() {
    var p = state.pkg;
    return {
      type: 'طلب شحن',
      game: game.name + ' (' + game.en + ')',
      pkg: packageLabel(p),
      price: S.money(p.price),
      payment: 'فودافون كاش',
      playerId: needsId() ? S.normalizeDigits($('playerId').value) : '',
      customerName: '',
      contact: $('customerWa').value.trim() ? S.normalizeDigits($('customerWa').value) : '',
    };
  }

  function submit() {
    if (state.sent) return;
    var bad = validate();
    if (bad) {
      bad.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    state.sent = true;
    $('submitBtn').disabled = true;
    $('barBtn').disabled = true;
    $('submitBtn').textContent = '⏳ جاري إرسال الطلب...';

    var fields = orderCaptionFields();
    var summary = [
      ['اللعبة', game.name],
      ['الباقة', fields.pkg],
      ['الإجمالي', fields.price],
      ['الدفع', 'فودافون كاش'],
      ['الـ ID', fields.playerId || 'مش مطلوب'],
    ];

    S.sendOrder({
      type: fields.type, game: fields.game, pkg: fields.pkg, price: fields.price,
      payment: fields.payment, playerId: fields.playerId, contact: fields.contact,
      customerName: '', file: state.file,
    }, function (st) { renderDone(st, summary, fields); });
  }

  function renderDone(stateName, summary, fields) {
    var ok = stateName !== 'fail';
    var box = $('doneBox');
    var rows = summary.map(function (r) {
      return '<div><span>' + r[0] + '</span><span>' + r[1] + '</span></div>';
    }).join('');

    var tgLink = 'https://t.me/' + S.TELEGRAM_HANDLE.replace('@', '');
    var orderText = 'السلام عليكم SG STORE 👋\nده طلب شحن:\n• اللعبة: ' + fields.game + '\n• الباقة: ' + fields.pkg +
      '\n• الإجمالي: ' + fields.price + '\n• الـ ID: ' + (fields.playerId || '-') + '\n• هبعت صورة التحويل 📸';

    box.innerHTML =
      '<div class="done' + (ok ? '' : ' warn') + '">' +
      '<h3 class="done-h">' + S.icon(ok ? 'check' : 'warn', 20, ok ? '#22C55E' : '#FFB020') +
      '<span>' + (ok ? 'طلبك وصل' : 'الطلب اتبعت من غير الصورة') + '</span></h3>' +
      '<p>' + (ok
        ? 'الطلب اتبعت على تيليجرام مع صورة التحويل. بنشحن أول ما نتأكد إن التحويل وصل.'
        : 'الطلب وصلنا بس صورة التحويل مقدرتش تترفع. ابعتها على تيليجرام ' + S.TELEGRAM_HANDLE + ' في نفس المحادثة.') + '</p>' +
      '<div class="sum">' + rows + '</div>' +
      '<div class="acts">' +
      '<a class="btn ghost" style="display:flex;align-items:center;justify-content:center" href="' + tgLink + '" target="_blank" rel="noopener">افتح تيليجرام</a>' +
      '<button type="button" id="copyOrderBtn" class="btn" style="background:rgba(255,255,255,.08);color:#fff;box-shadow:none">نسخ الطلب</button>' +
      '<a class="btn" style="background:rgba(255,255,255,.08);color:#fff;box-shadow:none" href="index.html">ارجع للمتجر</a>' +
      '</div></div>';

    var copyBtn = document.getElementById('copyOrderBtn');
    if (copyBtn) copyBtn.addEventListener('click', function () { S.copy(orderText, 'تم نسخ الطلب ✅'); });

    if (stateName === 'sending') {
      $('submitBtn').textContent = '⏳ جاري إرسال الصورة...';
      return;
    }
    $('submitBtn').textContent = 'تم إرسال الطلب ✓';
    $('stickyBar').classList.add('hidden');
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  $('submitBtn').addEventListener('click', submit);
  $('barBtn').addEventListener('click', function () {
    if (!state.pkg) {
      $('stepPkg').scrollIntoView({ behavior: 'smooth', block: 'center' });
      $('pkgErr').classList.remove('hidden');
      return;
    }
    submit();
  });

  renderBundles();
  updateTotals();

  var pre = params.get('p');
  if (pre) {
    for (var i = 0; i < game.packages.length; i++) {
      if (game.packages[i].id === pre) { selectPackage(pre); break; }
    }
  }
})();
