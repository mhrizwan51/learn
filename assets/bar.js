/* bar.js — the site menu: drop-downs, the phone menu button, and the Sign in link on every page. */
(function () {
  var bar = document.querySelector('.rzbar'); if (!bar) return;
  var nav = bar.querySelector('nav');
  function close(x) {
    bar.querySelectorAll('.dd.open').forEach(function (d) { if (d !== x) { d.classList.remove('open'); d.firstChild.setAttribute('aria-expanded', 'false'); } });
  }
  bar.querySelectorAll('.dd>button').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation(); var d = b.parentNode; close(d);
      b.setAttribute('aria-expanded', d.classList.toggle('open'));
    });
  });
  var HIFZ = 'https://learn.rizwanzubair.net/hifz/', home = nav.querySelector('a');
  if (home && location.pathname.indexOf('/hifz') !== 0) {      // Quran Hifz: beside Home in the menu, and beside the Menu button on a phone
    ['rzhifz', 'rzhifz ph'].forEach(function (c, i) {
      var a = document.createElement('a'); a.href = HIFZ; a.className = c; a.textContent = 'Quran Hifz';
      if (i) bar.insertBefore(a, nav); else home.insertAdjacentElement('afterend', a);
    });
  }
  var m = document.createElement('button');
  m.type = 'button'; m.className = 'rzmenu'; m.setAttribute('aria-expanded', 'false'); m.innerHTML = '<i></i>Menu';
  bar.insertBefore(m, nav); bar.classList.add('js');
  function menu(on) { bar.classList.toggle('open', on); m.setAttribute('aria-expanded', on); }
  m.addEventListener('click', function (e) { e.stopPropagation(); close(); menu(!bar.classList.contains('open')); });
  document.addEventListener('click', function (e) { if (!bar.contains(e.target)) { close(); menu(false); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); menu(false); } });
  document.addEventListener('DOMContentLoaded', function () {
    if (document.querySelector('script[src*="account.js"]')) return;
    var s = document.createElement('script'); s.src = '/assets/account.js'; document.body.appendChild(s);
  });
})();
