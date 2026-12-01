// Plain English / Engineer toggle. The initial lens is set inline in <head>.
(function () {
  var root = document.documentElement;
  var buttons = document.querySelectorAll('.seg button[data-set]');
  var theme = document.querySelector('meta[name="theme-color"]');

  function apply(lens) {
    root.dataset.lens = lens;
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.set === lens));
    });
    if (theme) theme.content = lens === 'tech' ? '#0E1116' : '#FFFFFF';
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      apply(b.dataset.set);
      try { localStorage.setItem('lens', b.dataset.set); } catch (e) {}
    });
  });

  apply(root.dataset.lens === 'tech' ? 'tech' : 'plain');
})();

// Highlight the section currently in view in the side menu.
(function () {
  var links = document.querySelectorAll('.toc a[href^="#"]');
  if (!links.length || !('IntersectionObserver' in window)) return;
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });

  function mark(id) {
    links.forEach(function (a) { a.removeAttribute('aria-current'); });
    if (byId[id]) byId[id].setAttribute('aria-current', 'true');
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) mark(e.target.id); });
  }, { rootMargin: '-30% 0px -60% 0px' });

  Object.keys(byId).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) observer.observe(el);
  });
  mark(Object.keys(byId)[0]);
})();

// Skills: show where a skill was used, on hover, keyboard focus or tap.
(function () {
  var chips = document.querySelectorAll('.skills li[data-used]');
  if (!chips.length) return;
  var open = null;
  var openedAt = 0;

  function hide() {
    if (!open) return;
    var li = open;
    open = null; // clear first: removing the card can fire focusout, which calls hide again
    li.classList.remove('on');
    var tip = li.querySelector('.skill-tip');
    if (tip) tip.remove();
  }

  function show(li) {
    if (open === li) return;
    hide();
    var tip = document.createElement('span');
    tip.className = 'skill-tip';
    tip.setAttribute('role', 'tooltip');
    var used = li.dataset.used;
    if (used === 'all') {
      tip.textContent = 'Used across all my roles and projects';
    } else {
      tip.appendChild(document.createTextNode('Used in '));
      used.split('|').forEach(function (pair, i) {
        var parts = pair.split(':');
        if (i) tip.appendChild(document.createTextNode(' · '));
        var a = document.createElement('a');
        a.href = '#' + parts[0];
        a.textContent = parts[1];
        tip.appendChild(a);
      });
    }
    li.appendChild(tip);
    li.classList.add('on');
    open = li;
    openedAt = Date.now();
    if (tip.getBoundingClientRect().right > document.documentElement.clientWidth - 12) tip.classList.add('flip');
  }

  chips.forEach(function (li) {
    // Hover only for a real mouse; touch uses the tap (click) below.
    li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') show(li); });
    li.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hide(); });
    li.addEventListener('focus', function () { show(li); });
    li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) hide(); });
    li.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      e.stopPropagation();
      // A tap or click also focuses (or hovers) the chip, which already opened it; don't close it again.
      if (open === li && Date.now() - openedAt > 400) hide(); else show(li);
    });
    li.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.skills li[data-used]')) hide(); });

  // Briefly highlight the role or project a skill link jumps to.
  document.addEventListener('click', function (e) {
    var a = e.target.closest('.skill-tip a');
    if (!a) return;
    var target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    hide();
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    try { history.replaceState(null, '', a.getAttribute('href')); } catch (err) {}
    target.classList.remove('flash');
    void target.offsetWidth;
    target.classList.add('flash');
  });
})();

// Contact: copy the email address, since a mailto link may open the wrong app or none.
(function () {
  var btn = document.querySelector('.copy[data-copy]');
  if (!btn) return;
  var label = btn.querySelector('.copy-label');
  var status = document.querySelector('.copied');
  var text = label.textContent;
  var timer;
  btn.addEventListener('click', function () {
    var value = btn.dataset.copy;
    var done = function () {
      btn.style.minWidth = btn.offsetWidth + 'px'; // keep the button from shrinking
      label.textContent = 'Copied';
      if (status) status.textContent = 'Email address copied';
      clearTimeout(timer);
      timer = setTimeout(function () { label.textContent = text; if (status) status.textContent = ''; }, 2000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(done, function () { location.href = 'mailto:' + value; });
    } else {
      location.href = 'mailto:' + value;
    }
  });
})();
