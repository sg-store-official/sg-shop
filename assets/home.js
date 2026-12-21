/* SG STORE — home page */
(function () {
  var S = window.SG;
  var shop = window.SG_SHOP;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function minPrice(game) {
    return game.packages.reduce(function (m, p) { return p.price < m ? p.price : m; }, Infinity);
  }

  /* ---------- banners ---------- */
  function renderBanners() {
    var box = document.getElementById('banners');
    var ev = S.bonusEvent();

    if (ev) {
      var b = el('div', 'banner amber');
      b.innerHTML =
        '<div class="glow"></div>' +
        '<div><div class="kicker">عرض لفترة محدودة</div>' +
        '<h2>حدث هدايا الشراء شغال دلوقتي</h2>' +
        '<p>اشحن شدات ببجي UC وخد زيادة شدات (+) مع الباقة، بتتستلم من داخل اللعبة.</p></div>' +
        '<div><div class="countdown" id="cd"><div><b id="cdD">00</b><small>يوم</small></div>' +
        '<div><b id="cdH">00</b><small>ساعة</small></div>' +
        '<div><b id="cdM">00</b><small>دقيقة</small></div></div></div>';
      box.appendChild(b);
    } else {
      var b2 = el('div', 'banner blue');
      b2.innerHTML = '<div class="glow"></div><div><div class="kicker">شحن فوري بالـ ID</div>' +
        '<h2>اشحن شدات ببجي بأقوى سعر</h2><p>الشحن بيتم بالـ ID، والشدات بتوصل على حسابك.</p></div>' +
        '<a class="go" href="game.html?g=pubg">اشحن ببجي UC</a>';
      box.appendChild(b2);
    }

    var b3 = el('div', 'banner blue');
    b3.innerHTML = '<div class="glow"></div><div><div class="kicker">فيفا وأقل سعر</div>' +
      '<h2>FC Points تبدأ من 25 ج.م</h2><p>فيفا وبيس وفري فاير كمان — بالـ ID وعلى طول.</p></div>' +
      '<a class="go" href="game.html?g=fifa">شوف باقات فيفا</a>';
    box.appendChild(b3);

    var b4 = el('div', 'banner green');
    b4.innerHTML = '<div class="glow"></div><div><div class="kicker">معاك شعبية؟</div>' +
      '<h2>بيع شعبية أو جحفلة واستلم كاش أو UC</h2><p>ليفل فوق 45. حدد الكمية وطريقة الاستلام.</p></div>' +
      '<a class="go" href="sell.html">بيع دلوقتي</a>';
    box.appendChild(b4);
  }

  function tickCountdown() {
    var ev = S.bonusEvent();
    if (!ev) return;
    var left = ev.end - Date.now();
    if (left <= 0) return;
    var d = Math.floor(left / 86400000);
    var h = Math.floor(left % 86400000 / 3600000);
    var m = Math.floor(left % 3600000 / 60000);
    var set = function (id, v) { var e = document.getElementById(id); if (e) e.textContent = String(v).padStart(2, '0'); };
    set('cdD', d); set('cdH', h); set('cdM', m);
  }

  /* ---------- game tiles ---------- */
  function artStyle(accent) {
    return 'background: linear-gradient(145deg, ' + accent + '38, #0E1220 68%);';
  }

  var TILE_ORDER = ['pubg', 'growth', 'sell', 'freefire', 'fifa', 'pes'];

  function renderTiles() {
    var box = document.getElementById('gameTiles');
    TILE_ORDER.forEach(function (id) {
      var a = document.createElement('a');
      a.className = 'tile';

      if (id === 'sell') {
        a.href = 'sell.html';
        a.innerHTML =
          '<div class="tile-art">' +
          '<span class="ribbon green">بيع شعبية</span>' +
          '<img class="tile-img" src="assets/art/sell.webp" alt="بيع شعبية وجحفلة" width="256" height="256" loading="lazy" decoding="async" /></div>' +
          '<div class="tile-body"><div class="tile-name">بيع شعبية</div>' +
          '<div class="tile-sub">كاش أو UC</div>' +
          '<div class="tile-from">بيع الآن</div></div>';
        box.appendChild(a);
        return;
      }

      var g = S.gameById(id);
      if (!g) return;
      a.href = 'game.html?g=' + g.id;
      a.innerHTML =
        '<div class="tile-art" style="' + artStyle(g.accent) + '">' +
        (g.badge ? '<span class="ribbon ' + (g.badge.indexOf('طلب') > -1 ? 'hot' : 'green') + '">' + g.badge + '</span>' : '') +
        '<img class="tile-img" src="' + (g.art || '') + '" alt="' + g.name + '" width="256" height="256" loading="lazy" decoding="async" /></div>' +
        '<div class="tile-body"><div class="tile-name">' + g.name + '</div>' +
        '<div class="tile-sub">' + g.en + '</div>' +
        '<div class="tile-from">من ' + S.money(minPrice(g)) + '</div></div>';
      box.appendChild(a);
    });
  }

  /* ---------- deals ---------- */
  var FEATURED = [
    { g: 'pubg', id: 'uc-1' },
    { g: 'fifa', id: 'fc-1' },
    { g: 'freefire', id: 'ff-1' },
    { g: 'pes', id: 'pes-1' },
    { g: 'pubg', id: 'uc-4' }
  ];

  function renderDeals() {
    var box = document.getElementById('deals');
    FEATURED.forEach(function (f) {
      var game = S.gameById(f.g);
      if (!game) return;
      var pkg = null;
      for (var i = 0; i < game.packages.length; i++) if (game.packages[i].id === f.id) pkg = game.packages[i];
      if (!pkg) return;
      var bonus = S.bonusFor(pkg.id);
      var name = pkg.amount + ' ' + game.unit;
      var a = document.createElement('a');
      a.className = 'deal';
      a.href = 'game.html?g=' + game.id + '&p=' + pkg.id;
      a.innerHTML =
        '<div class="deal-art"><img class="deal-img" src="' + (game.art || '') + '" alt="' + game.name + '" width="256" height="256" loading="lazy" decoding="async" /></div>' +
        '<div class="deal-body"><div class="deal-name">' + name + '</div>' +
        '<div class="tile-sub">' + game.name + '</div>' +
        '<div class="deal-price">' + S.money(pkg.price) + '</div>' +
        (bonus ? '<div class="deal-bonus">+' + bonus + ' زيادة</div>' : '') + '</div>';
      box.appendChild(a);
    });
  }

  /* ---------- extra rows ---------- */
  function renderExtras() {
    var box = document.getElementById('extraRows');
    var growth = S.gameById('growth');
    if (growth) {
      var a = document.createElement('a');
      a.className = 'row';
      a.href = 'game.html?g=growth';
      a.innerHTML = '<span class="ic"><img class="row-img" src="' + (growth.art || '') + '" alt="حزم الازدهار والكريستال" width="256" height="256" loading="lazy" decoding="async" /></span><div class="grow"><b>حزم الازدهار والكريستال</b>' +
        '<div class="tile-sub">حزم ID وكريستال ببجي</div></div>' +
        '<span class="val">من ' + S.money(minPrice(growth)) + '</span>';
      box.appendChild(a);
    }
    var b = document.createElement('a');
    b.className = 'row';
    b.href = 'sell.html';
    b.innerHTML = '<span class="ic"><img class="row-img" src="assets/art/sell.webp" alt="بيع شعبية وجحفلة" width="256" height="256" loading="lazy" decoding="async" /></span><div class="grow"><b>بيع شعبية وجحفلة</b>' +
      '<div class="tile-sub">ليفل فوق 45 — كاش أو شدات UC</div></div><span class="val">بيع الآن</span>';
    box.appendChild(b);
  }

  renderBanners();
  renderTiles();
  renderDeals();
  tickCountdown();
  setInterval(tickCountdown, 30000);
})();
