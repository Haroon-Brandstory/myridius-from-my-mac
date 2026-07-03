(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  function normalize(value) {
    return String(value || '').trim().toLowerCase();
  }

  function getRoot() {
    return document.querySelector('[data-job-listing-root]');
  }

  function getSearchInput() {
    return document.querySelector('[data-job-listing-search]');
  }

  function getSelectedValues(root, name) {
    var values = [];
    root.querySelectorAll('.job-listing-filter__desktop [data-job-listing-filter-input][name="' + name + '"]:checked').forEach(function (el) {
      values.push(normalize(el.value));
    });
    return values;
  }

  function matchesAny(selected, value) {
    if (!selected.length) return true;
    return selected.indexOf(normalize(value)) !== -1;
  }

  function getSearchQuery() {
    var input = getSearchInput();
    return input ? normalize(input.value) : '';
  }

  function countActiveFilters(root) {
    var query = getSearchQuery();
    var departments = getSelectedValues(root, 'department');
    var locations = getSelectedValues(root, 'location');
    var jobTypes = getSelectedValues(root, 'job_type');
    var experiences = getSelectedValues(root, 'experience');
    return (query ? 1 : 0) + departments.length + locations.length + jobTypes.length + experiences.length;
  }

  function updateClearButtons(root, hasFilters) {
    root.querySelectorAll('[data-job-listing-clear]').forEach(function (btn) {
      btn.hidden = !hasFilters;
    });
  }

  function updateMobileBadge(root, hasFilters) {
    var badge = root.querySelector('[data-job-listing-mobile-badge]');
    if (!badge) return;
    var count = countActiveFilters(root);
    if (!hasFilters || count === 0) {
      badge.hidden = true;
      badge.textContent = '';
      return;
    }
    badge.textContent = String(count);
    badge.hidden = false;
  }

  function applyFilters(root) {
    var cards = root.querySelectorAll('[data-job-listing-card]');
    var countEl = root.querySelector('[data-job-listing-count]');
    var emptyFiltered = root.querySelector('[data-job-listing-empty]');
    var cardsWrap = root.querySelector('[data-job-listing-cards]');
    var sortSelect = root.querySelector('[data-job-listing-sort]');

    if (!cards.length) return;

    var query = getSearchQuery();
    var departments = getSelectedValues(root, 'department');
    var locations = getSelectedValues(root, 'location');
    var jobTypes = getSelectedValues(root, 'job_type');
    var experiences = getSelectedValues(root, 'experience');
    var hasFilters = !!(query || departments.length || locations.length || jobTypes.length || experiences.length);

    var visible = [];
    cards.forEach(function (card) {
      var title = card.getAttribute('data-title') || '';
      var slug = card.getAttribute('data-slug') || '';
      var searchBlob = card.getAttribute('data-search') || '';
      var department = card.getAttribute('data-department') || '';
      var location = card.getAttribute('data-location') || '';
      var jobType = card.getAttribute('data-job-type') || '';
      var experience = card.getAttribute('data-experience') || '';

      var matchesSearch = !query ||
        normalize(searchBlob).indexOf(query) !== -1 ||
        normalize(title).indexOf(query) !== -1 ||
        normalize(slug).indexOf(query) !== -1;
      var show = matchesSearch &&
        matchesAny(departments, department) &&
        matchesAny(locations, location) &&
        matchesAny(jobTypes, jobType) &&
        matchesAny(experiences, experience);

      card.hidden = !show;
      if (show) visible.push(card);
    });

    if (sortSelect && visible.length > 1) {
      var sortMode = sortSelect.value;
      visible.sort(function (a, b) {
        var ai = parseInt(a.getAttribute('data-sort-index') || '0', 10);
        var bi = parseInt(b.getAttribute('data-sort-index') || '0', 10);
        return sortMode === 'oldest' ? bi - ai : ai - bi;
      });
      var parent = cardsWrap;
      visible.forEach(function (card) {
        parent.appendChild(card);
      });
    }

    if (countEl) countEl.textContent = String(visible.length);
    if (emptyFiltered) emptyFiltered.hidden = visible.length > 0 || !hasFilters;
    if (cardsWrap) cardsWrap.hidden = visible.length === 0 && hasFilters;

    updateClearButtons(root, hasFilters);
    updateMobileBadge(root, hasFilters);
  }

  function clearFilters(root) {
    root.querySelectorAll('.job-listing-filter__desktop [data-job-listing-filter-input]').forEach(function (el) {
      el.checked = false;
    });
    root.querySelectorAll('[data-job-listing-mobile-body] [data-job-listing-filter-input]').forEach(function (el) {
      el.checked = false;
    });
    var search = getSearchInput();
    if (search) search.value = '';
    var cardsWrap = root.querySelector('[data-job-listing-cards]');
    if (cardsWrap) cardsWrap.hidden = false;
    applyFilters(root);
  }

  function initAccordions(scope) {
    scope.querySelectorAll('[data-job-listing-accordion]').forEach(function (group) {
      var toggle = group.querySelector('[data-job-listing-accordion-toggle]');
      var panel = group.querySelector('[data-job-listing-accordion-panel]');
      if (!toggle || !panel) return;

      var isOpen = group.getAttribute('data-open') === 'true';
      panel.hidden = !isOpen;
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

      toggle.addEventListener('click', function () {
        isOpen = !isOpen;
        group.setAttribute('data-open', isOpen ? 'true' : 'false');
        panel.hidden = !isOpen;
        toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    });
  }

  function syncMobileFilters(root, mobileBody) {
    mobileBody.querySelectorAll('[data-job-listing-filter-input]').forEach(function (mobileInput) {
      var name = mobileInput.name;
      var value = mobileInput.value;
      var selector = '.job-listing-filter__desktop [data-job-listing-filter-input][name="' + name + '"]';
      var desktopInput = null;
      root.querySelectorAll(selector).forEach(function (el) {
        if (el.value === value) desktopInput = el;
      });
      if (desktopInput) {
        mobileInput.checked = desktopInput.checked;
      }
    });
  }

  function initMobileFilters(root) {
    var openBtn = root.querySelector('[data-job-listing-mobile-open]');
    var overlay = root.querySelector('[data-job-listing-mobile-overlay]');
    var mobileBody = root.querySelector('[data-job-listing-mobile-body]');
    var desktop = root.querySelector('.job-listing-filter__desktop');

    if (!openBtn || !overlay || !mobileBody || !desktop) return;

    function openPanel() {
      if (!mobileBody.childElementCount) {
        mobileBody.appendChild(desktop.cloneNode(true));
        mobileBody.querySelectorAll('[data-job-listing-filter-input]').forEach(function (input) {
          input.addEventListener('change', function () {
            var name = input.name;
            var value = input.value;
            var checked = input.checked;
            root.querySelectorAll('.job-listing-filter__desktop [data-job-listing-filter-input]').forEach(function (desktopInput) {
              if (desktopInput.name === name && desktopInput.value === value) {
                desktopInput.checked = checked;
              }
            });
            applyFilters(root);
          });
        });
        initAccordions(mobileBody);
      } else {
        syncMobileFilters(root, mobileBody);
      }
      overlay.hidden = false;
      document.body.style.overflow = 'hidden';
    }

    function closePanel() {
      overlay.hidden = true;
      document.body.style.overflow = '';
    }

    openBtn.addEventListener('click', openPanel);
    overlay.querySelectorAll('[data-job-listing-mobile-close]').forEach(function (btn) {
      btn.addEventListener('click', closePanel);
    });
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closePanel();
    });
  }

  function scrollToResults(root) {
    var grid = root.querySelector('[data-job-listing-grid]');
    if (!grid) return;
    grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  ready(function () {
    var root = getRoot();
    if (!root || !root.querySelector('[data-job-listing-grid]')) return;

    initAccordions(root);
    initMobileFilters(root);

    root.addEventListener('change', function (e) {
      if (e.target && e.target.matches('[data-job-listing-filter-input]')) {
        applyFilters(root);
      }
    });

    document.addEventListener('input', function (e) {
      if (e.target && e.target.matches('[data-job-listing-search]')) {
        applyFilters(root);
      }
    });

    document.addEventListener('submit', function (e) {
      if (e.target && e.target.matches('[data-job-listing-search-form]')) {
        e.preventDefault();
        applyFilters(root);
        scrollToResults(root);
      }
    });

    root.addEventListener('click', function (e) {
      if (e.target && e.target.closest('[data-job-listing-clear]')) {
        clearFilters(root);
      }
    });

    var sortSelect = root.querySelector('[data-job-listing-sort]');
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        applyFilters(root);
      });
    }

    applyFilters(root);
  });
})();
