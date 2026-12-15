// Настройки сайта: впишите сюда ссылку на анкету и контакт, когда они будут известны.
var SITE = {
  surveyUrl: '',   // например: 'https://example.tj/tracer'
  contact: ''      // например: 'tracer@example.tj'
};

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

  // Ссылка на анкету
  var link = document.getElementById('survey-link');
  var note = document.getElementById('survey-note');
  if (link && SITE.surveyUrl) {
    link.href = SITE.surveyUrl;
    link.target = '_blank';
    link.rel = 'noopener';
    link.removeAttribute('aria-disabled');
    if (note) note.textContent = 'Анкета откроется в новой вкладке.';
  } else if (link) {
    link.addEventListener('click', function (e) { e.preventDefault(); });
  }

  // Контакт
  var c = document.getElementById('contact');
  if (c && SITE.contact) {
    c.innerHTML = '';
    var a = document.createElement('a');
    a.href = 'mailto:' + SITE.contact;
    a.textContent = SITE.contact;
    c.appendChild(a);
  }
})();
