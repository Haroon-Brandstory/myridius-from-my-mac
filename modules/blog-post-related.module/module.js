(function () {
  'use strict';

  var MOBILE_QUERY = '(max-width: 768px)';

  function init(section) {
    if (!section || section.getAttribute('data-blog-related-inited') === 'true') return;
    section.setAttribute('data-blog-related-inited', 'true');

    var track = section.querySelector('[data-blog-related-track]');
    var slides = section.querySelectorAll('[data-blog-related-slide]');
    var controls = section.querySelector('[data-blog-related-controls]');
    var prevBtn = section.querySelector('[data-blog-related-prev]');
    var nextBtn = section.querySelector('[data-blog-related-next]');
    var currentEl = section.querySelector('[data-blog-related-current]');
    var totalEl = section.querySelector('[data-blog-related-total]');

    if (!track || !slides.length) return;

    var index = 0;
    var total = slides.length;
    var mql = window.matchMedia(MOBILE_QUERY);

    if (totalEl) totalEl.textContent = String(total);

    function isMobile() {
      return mql.matches;
    }

    function updateControlsVisibility() {
      if (!controls) return;
      var show = isMobile() && total > 1;
      controls.classList.toggle('is-visible', show);
      controls.hidden = !show;
    }

    function goTo(i, behavior) {
      if (!isMobile()) return;
      index = Math.max(0, Math.min(total - 1, i));
      var target = slides[index];
      track.scrollTo({
        left: target.offsetLeft - track.offsetLeft,
        behavior: behavior || 'smooth',
      });
      if (currentEl) currentEl.textContent = String(index + 1);
      if (prevBtn) prevBtn.disabled = index <= 0;
      if (nextBtn) nextBtn.disabled = index >= total - 1;
    }

    function syncFromScroll() {
      if (!isMobile()) return;
      var left = track.scrollLeft;
      var nearest = 0;
      var minDelta = Number.POSITIVE_INFINITY;
      slides.forEach(function (slide, i) {
        var delta = Math.abs(slide.offsetLeft - track.offsetLeft - left);
        if (delta < minDelta) {
          minDelta = delta;
          nearest = i;
        }
      });
      index = nearest;
      if (currentEl) currentEl.textContent = String(index + 1);
      if (prevBtn) prevBtn.disabled = index <= 0;
      if (nextBtn) nextBtn.disabled = index >= total - 1;
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goTo(index - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goTo(index + 1);
      });
    }

    track.addEventListener('scroll', function () {
      window.requestAnimationFrame(syncFromScroll);
    }, { passive: true });

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        updateControlsVisibility();
        if (isMobile()) {
          goTo(index, 'auto');
        }
      }, 120);
    });

    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', updateControlsVisibility);
    } else if (typeof mql.addListener === 'function') {
      mql.addListener(updateControlsVisibility);
    }

    updateControlsVisibility();
    goTo(0, 'auto');
  }

  function boot() {
    document.querySelectorAll('[data-blog-related]').forEach(init);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
