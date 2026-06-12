(function () {
  // EVOQ Runtime — single-system animation controller.
  //
  // All visual animation is CSS-driven (keyframes + transitions) so behaviour is
  // identical across Chrome / Safari / iOS / iPadOS. JavaScript is intentionally
  // limited to:
  //   1. an in-view trigger (adds the .evoq-runtime--inview class once),
  //   2. positioning the ring icons around the circle on tablet/mobile,
  //   3. tap / hover / focus interactions.
  // There is NO Web Animations API (element.animate) usage — mixing WAAPI with
  // CSS keyframes on the same element was the root cause of the Safari/iOS
  // freezing, flicker and partial-render bugs.

  var RING_ANGLES = [0, 72, 144, 216, 288];
  var DESKTOP_QUERY = "(min-width: 1280px)";

  function isDesktop() {
    return window.matchMedia(DESKTOP_QUERY).matches;
  }

  // Position the 5 ring icons evenly around the circle. Desktop uses the
  // absolutely-positioned pills instead, so this is a no-op there.
  function layoutRingIcons(section) {
    if (isDesktop()) return;

    var svg = section.querySelector(".evoq-runtime__ringSvg");
    var ringSize = 0;
    if (svg) {
      var rect = svg.getBoundingClientRect();
      ringSize = rect && rect.width ? rect.width : 0;
    }
    if (!ringSize) {
      ringSize = window.matchMedia("(min-width: 768px)").matches ? 420 : 280;
    }
    var radius = ringSize / 2;

    var nodes = section.querySelectorAll("[data-ring-icon]");
    for (var i = 0; i < nodes.length; i += 1) {
      var idx = parseInt(nodes[i].getAttribute("data-ring-icon") || "0", 10) || 0;
      var angle = RING_ANGLES[idx] || 0;
      var rad = (angle - 90) * (Math.PI / 180);
      var mx = Math.cos(rad) * radius;
      var my = Math.sin(rad) * radius;
      nodes[i].style.left = "calc(50% + " + mx + "px)";
      nodes[i].style.top = "calc(50% + " + my + "px)";
    }
  }

  function addInView(section) {
    if (!section || section.classList.contains("evoq-runtime--inview")) return;
    layoutRingIcons(section);
    // CSS keyframes/transitions start as soon as this class lands.
    section.classList.add("evoq-runtime--inview");
  }

  function useSideCardTapToggle() {
    return (
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(max-width: 1279px)").matches
    );
  }

  function bindSideCardToggle(section) {
    if (!useSideCardTapToggle()) return;

    var cards = section.querySelectorAll(".evoq-runtime__sideCard");
    if (!cards.length) return;

    for (var i = 0; i < cards.length; i += 1) {
      (function (card) {
        if (!card.hasAttribute("tabindex")) {
          card.setAttribute("tabindex", "0");
        }
        if (!card.hasAttribute("aria-expanded")) {
          card.setAttribute("aria-expanded", "false");
        }

        function setExpanded(target, on) {
          target.classList.toggle("is-expanded", on);
          target.setAttribute("aria-expanded", on ? "true" : "false");
        }

        card.addEventListener("click", function () {
          var wasExpanded = card.classList.contains("is-expanded");
          for (var j = 0; j < cards.length; j += 1) {
            setExpanded(cards[j], false);
          }
          if (!wasExpanded) {
            setExpanded(card, true);
          }
        });
      })(cards[i]);
    }
  }

  function bindRuntimeElements(section) {
    var els = section.querySelectorAll("[data-runtime-element]");
    if (!els || !els.length) return;

    function clearActive() {
      for (var i = 0; i < els.length; i += 1) {
        els[i].classList.remove("is-active");
      }
    }

    function setActive(el) {
      clearActive();
      if (el) el.classList.add("is-active");
    }

    for (var i = 0; i < els.length; i += 1) {
      (function (el) {
        el.addEventListener("mouseenter", function () {
          setActive(el);
        });
        el.addEventListener("mouseleave", function () {
          clearActive();
        });
        el.addEventListener("focus", function () {
          setActive(el);
        });
        el.addEventListener("blur", function () {
          el.classList.remove("is-active");
        });
        el.addEventListener("click", function () {
          if (el.classList.contains("is-active")) {
            el.classList.remove("is-active");
          } else {
            setActive(el);
          }
        });
      })(els[i]);
    }
  }

  function bindMobileGrid(section) {
    var cards = section.querySelectorAll("[data-mobile-idx]");
    if (!cards.length) return;

    function clearActive() {
      for (var i = 0; i < cards.length; i += 1) {
        cards[i].classList.remove("is-active");
      }
    }

    // Cards that share the same (collapsed) row, detected by offsetTop. This
    // adapts automatically to the mobile grid ([0,1] [2,3] [4]) and the tablet
    // grid ([0,1] [2] [3,4]) without hard-coding indexes. Read while collapsed
    // so row-mates share an offsetTop before any card expands.
    function rowMates(target) {
      var top = target.offsetTop;
      var mates = [];
      for (var i = 0; i < cards.length; i += 1) {
        if (Math.abs(cards[i].offsetTop - top) <= 2) {
          mates.push(cards[i]);
        }
      }
      return mates;
    }

    for (var i = 0; i < cards.length; i += 1) {
      (function (card) {
        card.addEventListener("click", function () {
          var was = card.classList.contains("is-active");
          clearActive();
          if (!was) {
            var mates = rowMates(card);
            for (var k = 0; k < mates.length; k += 1) {
              mates[k].classList.add("is-active");
            }
          }
        });
      })(cards[i]);
    }
  }

  function observeSection(section) {
    if (!section || section.getAttribute("data-evoq-runtime-observed")) return;
    section.setAttribute("data-evoq-runtime-observed", "1");

    bindSideCardToggle(section);
    bindRuntimeElements(section);
    bindMobileGrid(section);

    // Re-layout ring icons on resize/orientation change. rAF-debounced and
    // read-only (no layout thrashing of the SVG lines, which are static).
    var resizeScheduled = false;
    function onResize() {
      if (resizeScheduled) return;
      resizeScheduled = true;
      window.requestAnimationFrame(function () {
        resizeScheduled = false;
        layoutRingIcons(section);
      });
    }
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onResize, { passive: true });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      addInView(section);
      return;
    }

    if (!("IntersectionObserver" in window)) {
      window.requestAnimationFrame(function () {
        addInView(section);
      });
      return;
    }

    var activated = false;

    function onIntersect(entry) {
      if (activated || !entry.isIntersecting) return;
      activated = true;
      window.requestAnimationFrame(function () {
        addInView(section);
      });
      io.disconnect();
    }

    var io = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i += 1) {
          onIntersect(entries[i]);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0 }
    );

    io.observe(section);

    // Safety net: if the section is already on-screen at load (short pages,
    // iOS Safari deferred IO), make sure it activates.
    window.requestAnimationFrame(function () {
      var rect = section.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight;
      if (rect.top < vh && rect.bottom > 0) {
        onIntersect({ isIntersecting: true });
      }
    });
  }

  function init() {
    var nodes = document.querySelectorAll(".evoq-runtime");
    for (var j = 0; j < nodes.length; j += 1) {
      observeSection(nodes[j]);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
