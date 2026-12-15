(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Меню на телефоне
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Список языков: закрыть по клику вне и по Esc; сохранить раздел при смене языка
  var dd = document.querySelector('.lang-dd');
  if (dd) {
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) dd.removeAttribute('open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') dd.removeAttribute('open'); });
    dd.querySelectorAll('.lang-menu a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (location.hash) { e.preventDefault(); location.href = a.getAttribute('href') + location.hash; }
      });
    });
  }

  // Список «Показать для»: колледжи / профлицеи / все
  var grp = document.getElementById('grp');
  if (grp) {
    grp.addEventListener('change', function () {
      var g = grp.value;
      document.querySelectorAll('[data-switch]').forEach(function (fig) {
        var sub = fig.querySelector('.fig-sub');
        if (sub && sub.dataset[g]) sub.textContent = sub.dataset[g];
        fig.querySelectorAll('.bar-row[data-all]').forEach(function (row) {
          var v = row.dataset[g];
          row.querySelector('.fill').style.setProperty('--v', v);
          row.querySelector('.val').textContent = v + '%';
          row.title = row.querySelector('.lbl').textContent + ': ' + v + '%';
        });
      });
    });
  }

  // Анимации при прокрутке
  var targets = document.querySelectorAll('.chap, .card, .figure, .stat, .link-card, .fact, .timeline li, .callout, .survey-box, .filter, .modules li, .faq details, .badge');
  targets.forEach(function (el) {
    el.classList.add('reveal');
    var sib = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.setProperty('--d', Math.min(sib, 6) * 0.08 + 's');
  });
  document.querySelectorAll('.figure').forEach(function (f) {
    f.querySelectorAll('.fill, .seg').forEach(function (b, i) { b.style.setProperty('--i', i); });
  });

  function countUp(el) {
    var txt = el.textContent.trim();
    if (reduce || !/^[\d\u00a0 ,.]+%?$/.test(txt)) return;
    var pctSign = /%$/.test(txt) ? '%' : '';
    var body = txt.replace('%', '');
    var dm = body.match(/^(\d+)([.,])(\d)$/);
    var tm = body.match(/^(\d{1,3})([\u00a0 ,])(\d{3})$/);
    var target, fmt;
    if (dm) {
      target = parseFloat(dm[1] + '.' + dm[3]);
      fmt = function (v) { return v.toFixed(1).replace('.', dm[2]) + pctSign; };
    } else if (tm) {
      target = parseInt(tm[1] + tm[3], 10);
      fmt = function (v) { var s = String(Math.round(v)); return (s.length > 3 ? s.slice(0, -3) + tm[2] + s.slice(-3) : s) + pctSign; };
    } else if (/^\d+$/.test(body)) {
      target = parseInt(body, 10);
      fmt = function (v) { return Math.round(v) + pctSign; };
    } else return;
    var start = null, dur = 1200;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step); else el.textContent = txt;
    }
    el.textContent = fmt(0);
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          en.target.querySelectorAll('.num').forEach(countUp);
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function (el) { io.observe(el); });
    document.querySelectorAll('.kpi .num').forEach(function (n) { setTimeout(function () { countUp(n); }, 700); });
  } else {
    targets.forEach(function (el) { el.classList.add('in'); });
  }

  // Полоса прогресса чтения и кнопка «наверх»
  var bar = document.createElement('div'); bar.className = 'progress'; document.body.appendChild(bar);
  var top = document.createElement('button'); top.className = 'to-top'; top.setAttribute('aria-label', '↑');
  top.innerHTML = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  document.body.appendChild(top);
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + '%';
    top.classList.toggle('show', scrollY > 800);
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();

// Подсветка текущего раздела в подменю страницы ТГТК
(function () {
  var links = document.querySelectorAll('.subnav a');
  if (!links.length || !('IntersectionObserver' in window)) return;
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        links.forEach(function (a) { a.classList.remove('active'); });
        var a = map[e.target.id];
        if (a) { a.classList.add('active'); var c = a.parentNode; c.scrollLeft = a.offsetLeft - c.clientWidth / 2 + a.offsetWidth / 2; }
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
})();

// Форма обратной связи: отправка через Web3Forms (адрес почты на сайте не показывается)
(function () {
  var f = document.getElementById('fb-form');
  if (!f) return;
  var st = f.querySelector('.fb-status'), btn = f.querySelector('button[type=submit]');
  var key = f.dataset.key;
  if (!key) { btn.disabled = true; st.textContent = f.dataset.off; return; }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = f.querySelector('textarea[name=message]');
    if (!msg.value.trim()) { msg.classList.add('invalid'); msg.focus(); return; }
    msg.classList.remove('invalid');
    if (f.querySelector('.hp').checked) return;
    var data = {};
    new FormData(f).forEach(function (v, k) { if (k !== 'botcheck') data[k] = v; });
    data.access_key = key;
    data.page = location.href;
    btn.disabled = true; st.className = 'fb-status'; st.textContent = f.dataset.sending;
    fetch('https://api.web3forms.com/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data)
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.success) { st.className = 'fb-status ok'; st.textContent = f.dataset.ok; f.reset(); }
      else { st.className = 'fb-status err'; st.textContent = f.dataset.err; }
    }).catch(function () { st.className = 'fb-status err'; st.textContent = f.dataset.err; })
      .then(function () { btn.disabled = false; });
  });
})();
