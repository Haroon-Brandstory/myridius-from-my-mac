(function () {
  'use strict';

  var ANIM_MS = 520;
  var DETAIL_BREAKPOINT = 768;

  function parsePanels(section) {
    var el = section.querySelector('[data-vibes-panels]');
    if (!el || !el.textContent) return [];
    try {
      var data = JSON.parse(el.textContent);
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function hasDetailPanel() {
    return window.matchMedia('(min-width: ' + DETAIL_BREAKPOINT + 'px)').matches;
  }

  function loadCardImage(img) {
    if (!img || img.src || !img.getAttribute('data-src')) return;
    img.src = img.getAttribute('data-src');
    img.removeAttribute('data-src');
  }

  function syncCardImages(cards) {
    cards.forEach(function (card) {
      var pos = parseInt(card.getAttribute('data-position'), 10);
      var img = card.querySelector('.careers-vibes__card-img');
      if (!img) return;
      if (pos <= 3) {
        loadCardImage(img);
      }
    });
  }

  function initVibes(section) {
    var stack = section.querySelector('[data-vibes-stack]');
    if (!stack) return;

    var panels = parsePanels(section);
    var cards = Array.prototype.slice.call(stack.querySelectorAll('[data-vibes-card]'));
    var detail = section.querySelector('[data-vibes-detail]');
    var detailImgs = Array.prototype.slice.call(
      section.querySelectorAll('[data-vibes-detail-img]')
    );
    var detailTitle = section.querySelector('[data-vibes-detail-title]');
    var detailText = section.querySelector('[data-vibes-detail-text]');
    var total = cards.length;
    var activeIndex = 0;
    var isAnimating = false;

    section.classList.add('is-in-view');

    function setPositions() {
      cards.forEach(function (card) {
        var idx = parseInt(card.getAttribute('data-index'), 10);
        var pos = (idx - activeIndex + total) % total;
        card.setAttribute('data-position', String(pos));
        card.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
      });
      syncCardImages(cards);
    }

    function updateDetail(index) {
      if (!hasDetailPanel() || !detail) return;
      var panel = panels[index];
      if (!panel) return;

      detailImgs.forEach(function (img) {
        var imgIndex = parseInt(img.getAttribute('data-panel-index'), 10);
        img.classList.toggle('careers-vibes__detail-img--hidden', imgIndex !== index);
      });

      if (detailTitle) {
        detailTitle.textContent = panel.title || '';
      }
      if (detailText) {
        detailText.textContent = panel.body || '';
      }
    }

    function selectActive(index) {
      if (total < 1 || isAnimating) return;
      if (index === activeIndex) return;

      isAnimating = true;
      stack.classList.add('is-animating');
      activeIndex = index;
      setPositions();
      updateDetail(activeIndex);

      window.setTimeout(function () {
        isAnimating = false;
        stack.classList.remove('is-animating');
      }, ANIM_MS);
    }

    function advance() {
      if (total < 2 || isAnimating) return;
      selectActive((activeIndex + 1) % total);
    }

    stack.addEventListener('click', function (e) {
      var card = e.target.closest('[data-vibes-card]');
      if (!card) return;
      if (parseInt(card.getAttribute('data-position'), 10) !== 0) return;
      advance();
    });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            section.classList.toggle('is-in-view', entry.isIntersecting);
            if (entry.isIntersecting) {
              setPositions();
              updateDetail(activeIndex);
            }
          });
        },
        { rootMargin: '120px 0px', threshold: 0.05 }
      );
      io.observe(section);
    }

    setPositions();
    updateDetail(activeIndex);
  }

  function onReady() {
    document.querySelectorAll('[data-careers-vibes]').forEach(initVibes);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();
