/* SG STORE — sell popularity / jahfala page */
(function () {
  var S = window.SG;
  var shop = window.SG_SHOP;
  var $ = function (id) { return document.getElementById(id); };

  var cashItems = shop.sell.cash.concat(shop.sell.jahfala);   // payout in EGP
  var ucItems = shop.sell.uc;                                  // payout in UC
  var state = { item: null, qty: 1, method: 'cash', sent: false };

  function valueText(it) {
    if (it.customDisplay) return it.customDisplay + ' ' + it.unit;
    return it.unitValue + ' ' + it.unit;
  }

  function renderItems() {
    var box = $('items');
    box.innerHTML = '';
    addGroup('استلام كاش أو شدات', cashItems, 'cash');
    addGroup('اليواسي — استلام شدات UC', ucItems, 'uc');

    function addGroup(label, items, kind) {
      var h = document.createElement('div');
      h.className = 'group-label';
      h.textContent = label;
      box.appendChild(h);
      items.forEach(function (it) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'pick';
        b.setAttribute('data-id', it.id);
        b.innerHTML = '<div class="grow"><b>' + S.plain(it.title) + '</b><small>' + S.plain(it.subtitle) + '</small></div>' +
          '<span class="amt">' + valueText(it) + '</span>';
        b.addEventListener('click', function () {
          state.item = it;
          state.kind = kind;
          var all = box.querySelectorAll('.pick');
          for (var i = 0; i < all.length; i++) all[i].classList.toggle('sel', all[i] === b);
          $('itemErr').classList.add('hidden');
          $('qtyHint').textContent = it.qtyLabel || '';
          updateTotal();
        });
        box.appendChild(b);
        box.appendChild(spacer());
      });
    }
    function spacer() { var d = document.createElement('div'); d.style.height = '8px'; return d; }
  }

  function updateTotal() {
    if (!state.item) { $('totalText') && ($('totalText').textContent = '—'); return; }
    var total = state.item.unitValue * state.qty;
    var txt = state.item.customDisplay && state.qty === 1 ? state.item.customDisplay + ' ' + state.item.unit : total + ' ' + state.item.unit;
    $('qtyNum').textContent = state.qty;
    var btn = $('submitBtn');
    if (btn && !state.sent) btn.textContent = 'ابعت طلب البيع — ' + txt;
  }

  $('minus').addEventListener('click', function () { if (state.qty > 1) { state.qty--; updateTotal(); } });
  $('plus').addEventListener('click', function () { if (state.qty < 50) { state.qty++; updateTotal(); } });

  Array.prototype.forEach.call($('seg').querySelectorAll('button'), function (b) {
    b.addEventListener('click', function () {
      state.method = b.getAttribute('data-m');
      Array.prototype.forEach.call($('seg').querySelectorAll('button'), function (x) {
        x.classList.toggle('sel', x === b);
      });
      if (state.method === 'uc') {
        $('targetLabel').textContent = 'رقم الـ ID في ببجي العالمية';
        $('target').placeholder = 'مثال: 5123456789';
        $('targetHelp').textContent = 'هنبعت الشدات على الـ ID ده.';
      } else {
        $('targetLabel').textContent = 'رقم الكاش (فودافون كاش)';
        $('target').placeholder = '01xxxxxxxxx';
        $('targetHelp').textContent = 'رقم المحفظة اللي هنحوّل عليه.';
      }
      $('targetErr').classList.add('hidden');
    });
  });

  function submit() {
    if (state.sent) return;
    if (!state.item) {
      $('itemErr').classList.remove('hidden');
      $('items').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    var raw = $('target').value.trim();
    var check = state.method === 'uc' ? S.checkPlayerId(raw) : S.checkPhone(raw);
    if (!check.ok) {
      $('targetErr').textContent = check.message;
      $('targetErr').classList.remove('hidden');
      $('target').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    var total = state.item.unitValue * state.qty;
    var totalText = state.item.customDisplay && state.qty === 1
      ? state.item.customDisplay + ' ' + state.item.unit
      : total + ' ' + state.item.unit;

    state.sent = true;
    $('submitBtn').disabled = true;
    $('submitBtn').textContent = '⏳ جاري الإرسال...';

    S.sendOrder({
      type: 'بيع شعبية/جحفلة',
      game: state.item.badge,
      pkg: state.item.title + ' × ' + state.qty,
      price: totalText,
      payment: state.method === 'uc' ? 'استلام شدات UC' : 'استلام كاش',
      playerId: state.method === 'uc' ? check.value : '',
      contact: state.method === 'uc' ? '' : check.value,
      customerName: '',
      file: null,
    }, function (st) {
      if (st === 'sending') return;
      var box = $('doneBox');
      box.innerHTML = '<div class="done"><h3 class="done-h">' + S.icon('check', 20, '#22C55E') + '<span>وصلنا طلب البيع</span></h3>' +
        '<p>بنراجع الحساب والبند وبنكلمك على واتساب على الرقم اللي كتبته.</p>' +
        '<div class="sum"><div><span>البند</span><span>' + state.item.title + '</span></div>' +
        '<div><span>الكمية</span><span>' + state.qty + '</span></div>' +
        '<div><span>المقابل</span><span>' + totalText + '</span></div>' +
        '<div><span>الاستلام</span><span>' + (state.method === 'uc' ? 'شدات UC' : 'كاش') + '</span></div></div>' +
        '<div class="acts"><a class="btn" style="background:rgba(255,255,255,.08);color:#fff;box-shadow:none" href="index.html">ارجع للمتجر</a></div></div>';
      $('submitBtn').textContent = 'تم إرسال الطلب ✓';
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  $('submitBtn').addEventListener('click', submit);
  renderItems();
})();
