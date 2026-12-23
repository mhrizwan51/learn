/* ts.js — tafsir sessions: tapping an ayah's time plays the video on this page from that point. */
(function () {
  var v = document.querySelector('.vid'); if (!v) return;
  document.querySelectorAll('.ts a, .tsc a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      var m = /[?&]t=(\d+)/.exec(a.href), id = /[?&]v=([\w-]+)/.exec(a.href); if (!m || !id || id[1] !== v.dataset.id) return;
      e.preventDefault();
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id[1] + '?autoplay=1&start=' + m[1];
      f.title = v.dataset.t; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
      v.innerHTML = ''; v.appendChild(f);
      document.querySelectorAll('.ts .on, .tsc .on').forEach(function (x) { x.classList.remove('on'); });
      a.parentNode.classList.add('on');
      v.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  });
})();
