(function () {
  var root = document.currentScript && document.currentScript.closest(".hs_cos_wrapper_type_module");
  var scope = root || document;
  if (!scope.querySelectorAll) return;

  var sections = scope.querySelectorAll(".careers-why");
  if (!sections.length) return;

  function init(section) {
    if (!section || section.getAttribute("data-careers-why-inited") === "true") return;
    section.setAttribute("data-careers-why-inited", "true");

    var track = section.querySelector("[data-careers-why-track]");
    var cards = section.querySelectorAll("[data-careers-why-card]");
    var btnPrev = section.querySelector("[data-careers-why-prev]");
    var btnNext = section.querySelector("[data-careers-why-next]");
    var curEl = section.querySelector("[data-careers-why-cur]");
    var totalEl = section.querySelector("[data-careers-why-total]");

    var active = 0;

    function setCounter() {
      if (curEl) curEl.textContent = String(active + 1);
      if (totalEl) totalEl.textContent = String(cards.length || 0);
      if (btnPrev) btnPrev.disabled = active <= 0;
      if (btnNext) btnNext.disabled = active >= cards.length - 1;
    }

    function isSliderMode() {
      return track && getComputedStyle(track).overflowX === "auto";
    }

    function setActive(idx, opts) {
      if (!cards.length) return;
      active = Math.max(0, Math.min(idx, cards.length - 1));
      cards.forEach(function (c, i) {
        var isActive = i === active;
        c.classList.toggle("is-active", isActive);
        if (!isActive) c.classList.remove("is-open");
        c.setAttribute("aria-expanded", isActive ? "true" : "false");
      });
      setCounter();

      if ((opts && opts.skipScroll) || !track || !isSliderMode()) return;

      var doScroll = function () {
        var el = cards[active];
        if (!el) return;
        var left = el.offsetLeft - track.offsetLeft;
        if (typeof track.scrollTo === "function") {
          try {
            track.scrollTo({
              left: left,
              behavior: opts && opts.instant ? "auto" : "smooth",
            });
            return;
          } catch (e) {}
        }
        track.scrollLeft = left;
      };

      if (typeof requestAnimationFrame === "function") requestAnimationFrame(doScroll);
      else setTimeout(doScroll, 0);
    }

    function getClosestIndexFromScroll() {
      if (!track || !cards.length) return 0;
      var x = track.scrollLeft;
      var bestIdx = 0;
      var bestDist = Infinity;
      cards.forEach(function (el, i) {
        var d = Math.abs(el.offsetLeft - track.offsetLeft - x);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      });
      return bestIdx;
    }

    function bindScrollSync() {
      if (!track) return;
      var raf = 0;
      var lastIdx = -1;
      function onScroll() {
        if (!isSliderMode()) return;
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          var idx = getClosestIndexFromScroll();
          if (idx === lastIdx || idx === active) return;
          lastIdx = idx;
          setActive(idx, { instant: true, skipScroll: true });
        });
      }
      track.addEventListener("scroll", onScroll, { passive: true });
    }

    function bindNav(btn, dir) {
      if (!btn) return;
      var lastFire = 0;
      var handler = function (e) {
        var now = Date.now();
        if (now - lastFire < 350) return;
        lastFire = now;
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        setActive(active + dir);
      };
      btn.addEventListener("pointerup", handler, true);
      btn.addEventListener("touchend", handler, { passive: false, capture: true });
      btn.addEventListener("click", handler, true);
    }

    if (cards.length) {
      setActive(0, { instant: true });
      bindNav(btnPrev, -1);
      bindNav(btnNext, 1);
      bindScrollSync();

      cards.forEach(function (card, idx) {
        function onActivate() {
          if (isSliderMode()) {
            if (idx === active) {
              card.classList.toggle("is-open");
            } else {
              setActive(idx);
              if (typeof requestAnimationFrame === "function") {
                requestAnimationFrame(function () {
                  card.classList.add("is-open");
                });
              } else {
                setTimeout(function () {
                  card.classList.add("is-open");
                }, 0);
              }
            }
          }
        }
        card.addEventListener("click", onActivate);
        card.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onActivate();
          }
        });
      });

      window.addEventListener("resize", function () {
        setActive(active, { instant: true, skipScroll: true });
        setCounter();
      });
    }
  }

  sections.forEach(init);
})();
