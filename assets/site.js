(function () {
  // Меню на телефоне
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
  }
  // При смене языка остаёмся в том же разделе
  var links = document.querySelectorAll('.lang a');
  for (var i = 0; i < links.length; i++) {
    links[i].addEventListener('click', function (e) {
      if (location.hash) { e.preventDefault(); location.href = this.getAttribute('href') + location.hash; }
    });
  }
})();
