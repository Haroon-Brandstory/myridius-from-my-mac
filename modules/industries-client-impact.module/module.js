(function(){
  var root = document.querySelector('[data-impact]');
  if (!root) return;

  var keywords = ['intelligence','real time','agile','rapid','accelerated','effectiveness','reduced','automation'];
  root.querySelectorAll('.impact__metric').forEach(function(el) {
    var html = el.innerHTML;
    keywords.forEach(function(kw) {
      var re = new RegExp('(' + kw + ')', 'gi');
      html = html.replace(re, '<span style="color:#52E081">$1</span>');
    });
    el.innerHTML = html;
  });

  var items = root.querySelectorAll('[data-impact-item]');
  var bgs = root.querySelectorAll('[data-impact-bg]');
  var nums = root.querySelectorAll('[data-impact-go]');
  var pauseBtn = root.querySelector('[data-impact-pause]');
  var moreLink = root.querySelector('[data-impact-more]');
  var moreText = root.querySelector('[data-impact-more-text]');
  var moreDefault = moreLink ? (moreLink.getAttribute('data-impact-more-default') || '') : '';
  var body = root.querySelector('.impact__body');
  var current = 0;

  // Show the "Know more" button only when the active slide has a link, and use
  // the slide's own button text when provided (falling back to the default).
  function updateMore(idx) {
    if (!moreLink) return;
    var item = items[idx];
    var href = item ? (item.getAttribute('data-impact-link') || '').trim() : '';
    if (moreText) {
      var label = item ? (item.getAttribute('data-impact-link-text') || '').trim() : '';
      moreText.textContent = label || moreDefault;
    }
    if (href && href !== '#') {
      moreLink.setAttribute('href', href);
      moreLink.classList.add('is-shown');
    } else {
      moreLink.classList.remove('is-shown');
      moreLink.setAttribute('href', '#');
    }
  }
  var isPaused = false;
  var timer = null;
  var INTERVAL = 15000;

  function goTo(idx) {
    current = idx;
    items.forEach(function(el, i) {
      el.classList.remove('is-open');
      if (i === idx) {
        el.classList.remove('is-active');
        void el.offsetWidth;
        el.classList.add('is-active');
      } else {
        el.classList.remove('is-active');
      }
    });
    bgs.forEach(function(el, i) {
      el.classList.toggle('is-active', i === idx);
    });
    nums.forEach(function(el, i) {
      el.classList.toggle('is-active', i === idx);
      el.setAttribute('aria-selected', i === idx ? 'true' : 'false');
    });
    updateMore(idx);
  }

  // Tap/click on the paragraph area toggles the hidden content for active slide
  if (body) {
    body.addEventListener('click', function (e) {
      var target = e.target;
      if (!target) return;
      // Only toggle when clicking description/details area (not nav buttons/links)
      var content = target.closest && target.closest('.impact__content');
      if (!content) return;
      if (target.closest('a, button')) return;

      var activeItem = body.querySelector('[data-impact-item].is-active');
      if (!activeItem) return;
      activeItem.classList.toggle('is-open');
    });
  }

  function next() {
    goTo((current + 1) % items.length);
  }

  function startAutoplay() {
    stopAutoplay();
    if (!isPaused) {
      timer = setInterval(next, INTERVAL);
    }
  }

  function stopAutoplay() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  nums.forEach(function(btn) {
    btn.addEventListener('click', function() {
      var idx = parseInt(this.getAttribute('data-impact-go'), 10);
      goTo(idx);
      startAutoplay();
    });
  });

  if (pauseBtn) {
    pauseBtn.addEventListener('click', function() {
      isPaused = !isPaused;
      this.classList.toggle('is-paused', isPaused);
      if (isPaused) {
        stopAutoplay();
      } else {
        startAutoplay();
      }
    });
  }

  updateMore(current);
  startAutoplay();

  var srEls = root.querySelectorAll('[data-sr]');
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function(entries) {
      entries.forEach(function(e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-sr-shown');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    srEls.forEach(function(el) { el.classList.add('is-sr-hidden'); obs.observe(el); });
  }
})();
