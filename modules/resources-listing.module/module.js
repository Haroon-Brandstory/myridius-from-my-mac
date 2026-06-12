(function () {
  'use strict';

  function buildQuery(section, overrides) {
    var params = new URLSearchParams(window.location.search);

    var filterForm = section.querySelector('[data-res-filters]');
    if (filterForm) {
      ['topic', 'industry', 'resource_type'].forEach(function (name) {
        var el = filterForm.querySelector('[name="' + name + '"]');
        if (!el) return;
        var val = el.value ? el.value.trim() : '';
        if (val) params.set(name, val);
        else params.delete(name);
      });

      var perHidden = filterForm.querySelector('input[name="per_page"]');
      if (perHidden && perHidden.value) {
        params.set('per_page', perHidden.value);
      }
    }

    if (overrides) {
      Object.keys(overrides).forEach(function (key) {
        var v = overrides[key];
        if (v === null || v === undefined || v === '') params.delete(key);
        else params.set(key, String(v));
      });
    }

    var qs = params.toString();
    return qs ? window.location.pathname + '?' + qs : window.location.pathname;
  }

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function splitValues(raw) {
    if (!raw) return [];
    return String(raw)
      .split('||')
      .map(function (s) {
        return s.trim();
      })
      .filter(Boolean);
  }

  function parseDataset(section) {
    return Array.prototype.slice.call(section.querySelectorAll('[data-res-item]')).map(function (node) {
      var title = node.getAttribute('data-title') || '';
      var type = node.getAttribute('data-type') || '';
      var imgSrc = node.getAttribute('data-img-src') || '';
      var imgAlt = node.getAttribute('data-img-alt') || '';
      var href = node.getAttribute('data-href') || '#';
      var topics = splitValues(node.getAttribute('data-topics'));
      var industries = splitValues(node.getAttribute('data-industries'));
      return {
        title: title,
        type: type,
        imgSrc: imgSrc,
        imgAlt: imgAlt || title,
        href: href,
        hasLink: href && href !== '#',
        topics: topics,
        industries: industries,
        typeLower: type.toLowerCase(),
        topicsLower: topics.map(function (v) { return v.toLowerCase(); }),
        industriesLower: industries.map(function (v) { return v.toLowerCase(); })
      };
    });
  }

  function buildCardMarkup(item) {
    var tagOpen = item.hasLink
      ? '<a class="res-list__card' + (item.imgSrc ? ' res-list__card--has-bg' : '') + '" href="' + escapeHtml(item.href) + '" data-res-card data-res-sr>'
      : '<article class="res-list__card res-list__card--no-link' + (item.imgSrc ? ' res-list__card--has-bg' : '') + '" data-res-card data-res-sr>';
    var media = item.imgSrc
      ? '<img class="res-list__card-media" src="' + escapeHtml(item.imgSrc) + '" alt="' + escapeHtml(item.imgAlt) + '" loading="lazy" decoding="async" aria-hidden="true">'
      : '<span class="res-list__card-media res-list__card-media--placeholder" aria-hidden="true"></span>';
    var type = item.type ? '<span class="res-list__card-category">' + escapeHtml(item.type) + '</span>' : '';
    var arrow = item.hasLink
      ? '<span class="res-list__card-arrow" aria-hidden="true"><span class="res-list__card-arrow-btn"><svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M5 12h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span>'
      : '';
    var closeTag = item.hasLink ? '</a>' : '</article>';
    return (
      tagOpen +
      media +
      '<div class="res-list__card-overlay" aria-hidden="true"></div>' +
      type +
      arrow +
      '<h3 class="res-list__card-title">' + escapeHtml(item.title) + '</h3>' +
      closeTag
    );
  }

  function renderPageNumbers(container, page, totalPages) {
    if (!container) return;
    var windowSize = 4;
    var start = page - 1;
    if (start < 1) start = 1;
    if (start + windowSize - 1 > totalPages) start = totalPages - windowSize + 1;
    if (start < 1) start = 1;

    var html = '';
    for (var p = start; p < start + windowSize && p <= totalPages; p += 1) {
      html +=
        '<a class="res-list__page-num' + (p === page ? ' is-active' : '') + '"' +
        ' href="#" data-res-page-link data-res-page="' + p + '" role="listitem"' +
        (p === page ? ' aria-current="page"' : '') + '>' + p + '</a>';
    }
    container.innerHTML = html;
  }

  function setButtonState(node, enabled, page) {
    if (!node) return;
    if (node.tagName === 'A') {
      node.setAttribute('data-res-page', String(page || ''));
      node.setAttribute('href', '#');
      node.classList.toggle('res-list__page-btn--disabled', !enabled);
      if (enabled) node.removeAttribute('aria-disabled');
      else node.setAttribute('aria-disabled', 'true');
      return;
    }
    node.classList.toggle('res-list__page-btn--disabled', !enabled);
    if (enabled) node.removeAttribute('aria-disabled');
    else node.setAttribute('aria-disabled', 'true');
  }

  function updateUrl(section, state) {
    var nextUrl = buildQuery(section, {
      topic: state.topic || null,
      industry: state.industry || null,
      resource_type: state.resourceType || null,
      page: String(state.page),
      per_page: String(state.perPage)
    });
    window.history.replaceState({}, '', nextUrl);
  }

  function init(section) {
    if (!section || section.getAttribute('data-res-list-inited') === 'true') return;
    section.setAttribute('data-res-list-inited', 'true');

    var rows = parseDataset(section);
    var filterForm = section.querySelector('[data-res-filters]');
    var perForm = section.querySelector('[data-res-per-form]');
    var grid = section.querySelector('[data-res-grid]');
    var empty = section.querySelector('[data-res-empty]');
    var pageNums = section.querySelector('[data-res-page-nums]');
    var prevBtn = section.querySelector('[data-res-prev]');
    var nextBtn = section.querySelector('[data-res-next]');
    var count = section.querySelector('[data-res-count]');
    var perHidden = filterForm ? filterForm.querySelector('input[name="per_page"]') : null;
    var pageHidden = filterForm ? filterForm.querySelector('input[name="page"]') : null;
    var perSelect = perForm ? perForm.querySelector('[data-res-per-page]') : null;

    var topicSelect = filterForm ? filterForm.querySelector('[name="topic"]') : null;
    var industrySelect = filterForm ? filterForm.querySelector('[name="industry"]') : null;
    var typeSelect = filterForm ? filterForm.querySelector('[name="resource_type"]') : null;

    var state = {
      topic: topicSelect ? topicSelect.value.trim() : '',
      industry: industrySelect ? industrySelect.value.trim() : '',
      resourceType: typeSelect ? typeSelect.value.trim() : '',
      page: pageHidden && pageHidden.value ? Math.max(parseInt(pageHidden.value, 10) || 1, 1) : 1,
      perPage: perSelect && perSelect.value ? Math.max(parseInt(perSelect.value, 10) || 9, 1) : 9
    };

    function applyState() {
      var topicNeedle = state.topic.toLowerCase();
      var industryNeedle = state.industry.toLowerCase();
      var typeNeedle = state.resourceType.toLowerCase();

      var filtered = rows.filter(function (item) {
        if (topicNeedle && item.topicsLower.indexOf(topicNeedle) === -1) return false;
        if (industryNeedle && item.industriesLower.indexOf(industryNeedle) === -1) return false;
        if (typeNeedle && item.typeLower.indexOf(typeNeedle) === -1) return false;
        return true;
      });

      var total = filtered.length;
      var totalPages = Math.max(Math.ceil(total / state.perPage), 1);
      if (state.page > totalPages) state.page = totalPages;

      var offset = (state.page - 1) * state.perPage;
      var pageItems = filtered.slice(offset, offset + state.perPage);

      if (grid) {
        grid.innerHTML = pageItems.map(buildCardMarkup).join('');
      }

      if (empty) {
        empty.hidden = pageItems.length > 0;
      }

      if (count) {
        var start = total ? offset + 1 : 0;
        var end = total ? offset + pageItems.length : 0;
        count.textContent = start + '-' + end + ' of ' + total + ' items';
      }

      setButtonState(prevBtn, state.page > 1, state.page - 1);
      setButtonState(nextBtn, state.page < totalPages, state.page + 1);
      renderPageNumbers(pageNums, state.page, totalPages);

      if (topicSelect) topicSelect.value = state.topic;
      if (industrySelect) industrySelect.value = state.industry;
      if (typeSelect) typeSelect.value = state.resourceType;
      if (perSelect) perSelect.value = String(state.perPage);
      if (perHidden) perHidden.value = String(state.perPage);
      if (pageHidden) pageHidden.value = String(state.page);

      updateUrl(section, state);

      var cards = section.querySelectorAll('[data-res-card]');
      cards.forEach(function (card, i) {
        card.style.setProperty('--res-stagger', String(i % 9));
      });
    }

    if (filterForm) {
      filterForm.addEventListener('submit', function (e) {
        e.preventDefault();
        state.page = 1;
        applyState();
      });

      [topicSelect, industrySelect, typeSelect].forEach(function (sel) {
        if (!sel) return;
        sel.addEventListener('change', function () {
          state.topic = topicSelect ? topicSelect.value.trim() : '';
          state.industry = industrySelect ? industrySelect.value.trim() : '';
          state.resourceType = typeSelect ? typeSelect.value.trim() : '';
          state.page = 1;
          applyState();
        });
      });
    }

    if (perForm) {
      perForm.addEventListener('submit', function (e) {
        e.preventDefault();
        state.perPage = perSelect ? Math.max(parseInt(perSelect.value, 10) || 9, 1) : state.perPage;
        state.page = 1;
        applyState();
      });
    }

    if (perSelect) {
      perSelect.addEventListener('change', function () {
        state.perPage = Math.max(parseInt(perSelect.value, 10) || 9, 1);
        state.page = 1;
        applyState();
      });
    }

    section.addEventListener('click', function (e) {
      var link = e.target.closest('[data-res-page-link]');
      if (!link || !section.contains(link)) return;
      var page = parseInt(link.getAttribute('data-res-page'), 10);
      if (!page || link.classList.contains('res-list__page-btn--disabled')) {
        e.preventDefault();
        return;
      }
      e.preventDefault();
      state.page = page;
      applyState();
    });

    var cards = section.querySelectorAll('[data-res-card]');
    cards.forEach(function (card, i) {
      card.style.setProperty('--res-stagger', String(i % 9));
    });

    var reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reduced && 'IntersectionObserver' in window) {
      section.classList.add('is-sr-pending');
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            section.classList.add('is-sr-ready');
            section.classList.remove('is-sr-pending');
            io.disconnect();
          });
        },
        { root: null, rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );
      io.observe(section);
    } else {
      section.classList.add('is-sr-ready');
    }

    applyState();
  }

  function boot() {
    document.querySelectorAll('[data-res-list]').forEach(init);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
