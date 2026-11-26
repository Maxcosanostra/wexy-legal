// Появление блоков, наклон телефона с голограммой талона, цвет верхней панели.
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Появление по прокрутке: содержимое влетает по очереди (--d в разметке).
  var items = document.querySelectorAll('.reveal:not(.hero .reveal)');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // При печати показать всё сразу.
  window.addEventListener('beforeprint', function () {
    items.forEach(function (el) { el.classList.add('in'); });
  });

  // «Скачать» в шапке: кнопки магазинов уже на виду — подсветить их.
  var stores = document.querySelector('.stores');
  document.querySelectorAll('a[href="#download"]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!stores) return;
      stores.classList.remove('ping'); void stores.offsetWidth; stores.classList.add('ping');
    });
  });

  // 2. Телефон наклоняется за курсором, по талону бежит голографический перелив.
  var stage = document.getElementById('hero');
  var phone = document.getElementById('phone');
  if (stage && phone && !reduce && matchMedia('(hover: hover)').matches) {
    var raf = 0;
    stage.addEventListener('pointermove', function (ev) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var r = stage.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width - 0.5;   // -0.5…0.5
        var y = (ev.clientY - r.top) / r.height - 0.5;
        phone.style.setProperty('--ry', (-10 + x * 18).toFixed(2) + 'deg');
        phone.style.setProperty('--rx', (4 - y * 12).toFixed(2) + 'deg');
        phone.style.setProperty('--holo', (x * 60).toFixed(1) + '%');
      });
    });
    stage.addEventListener('pointerleave', function () {
      phone.style.removeProperty('--ry');
      phone.style.removeProperty('--rx');
      phone.style.removeProperty('--holo');
    });
  } else if (phone && !reduce) {
    // Телефоны без курсора: перелив медленно ходит сам.
    var t0 = performance.now();
    (function loop(t) {
      var k = Math.sin((t - t0) / 2200);
      phone.style.setProperty('--holo', (k * 40).toFixed(1) + '%');
      requestAnimationFrame(loop);
    })(t0);
  }

  // Переключатель документов на узком экране: текущий — в центр полосы.
  var seg = document.querySelector('.seg');
  var cur = seg && seg.querySelector('[aria-current]');
  if (cur && seg.scrollWidth > seg.clientWidth) {
    seg.scrollLeft = cur.offsetLeft - (seg.clientWidth - cur.offsetWidth) / 2;
  }

  // 3. Панель над тёмным первым экраном — тёмная, ниже — в цвет страницы.
  var bar = document.getElementById('bar');
  var dark = document.querySelector('.hero, .doc-hero');
  if (bar && dark && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      bar.classList.toggle('on-dark', e[0].isIntersecting);
    }, { rootMargin: '-64px 0px 0px 0px', threshold: 0 }).observe(dark);
  }
})();
