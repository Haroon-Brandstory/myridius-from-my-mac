(function () {
  'use strict';

  function initWhy(section) {
    var reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var intro = section.querySelector('[data-home-why-intro]');
    if (intro && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in-view');
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '-100px', threshold: 0.08 }
      );
      io.observe(intro);
    } else if (intro) {
      intro.classList.add('is-in-view');
    }

    var stack = section.querySelector('[data-why-stack]');
    var stackArea = section.querySelector('[data-why-stack-area]');
    if (!stack) return;

    var cards = Array.prototype.slice.call(stack.querySelectorAll('[data-why-card]'));
    var bgLayers = Array.prototype.slice.call(section.querySelectorAll('[data-why-bg-layer]'));
    var pointPanels = Array.prototype.slice.call(
      section.querySelectorAll('[data-why-points-panel]')
    );
    var total = cards.length;
    var activeIndex = 0;
    var isAnimating = false;

    function setActive(index) {
      if (index < 0 || index >= total) return;
      activeIndex = index;

      cards.forEach(function (card) {
        var idx = parseInt(card.getAttribute('data-index'), 10);
        var pos = (idx - activeIndex + total) % total;
        card.setAttribute('data-position', String(pos));
      });

      bgLayers.forEach(function (layer, i) {
        layer.classList.toggle('is-active', i === activeIndex);
      });

      pointPanels.forEach(function (panel, i) {
        panel.classList.toggle('is-active', i === activeIndex);
      });
    }

    function advance() {
      if (total < 2 || isAnimating) return;
      isAnimating = true;
      setActive((activeIndex + 1) % total);
      window.setTimeout(function () {
        isAnimating = false;
      }, 560);
    }

    if (stackArea) {
      stackArea.addEventListener('click', function (e) {
        var card = e.target.closest('[data-why-card]');
        if (card) {
          var idx = parseInt(card.getAttribute('data-index'), 10);
          if (parseInt(card.getAttribute('data-position'), 10) === 0) {
            if (idx === activeIndex) {
              advance();
            } else {
              if (!isAnimating) {
                isAnimating = true;
                setActive(idx);
                window.setTimeout(function () {
                  isAnimating = false;
                }, 560);
              }
            }
            return;
          }
        }
        advance();
      });
    }

    setActive(0);
  }

  function onReady() {
    document.querySelectorAll('[data-home-why]').forEach(initWhy);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();
