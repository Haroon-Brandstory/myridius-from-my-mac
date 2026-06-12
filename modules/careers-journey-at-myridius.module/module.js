(function () {
  var root =
    document.currentScript &&
    document.currentScript.closest(".hs_cos_wrapper_type_module");
  var scope = root || document;
  if (!scope.querySelectorAll) return;

  var sections = scope.querySelectorAll(".careers-journey");
  if (!sections.length) return;

  function isMobileTapMode() {
    return window.matchMedia("(max-width: 768px)").matches;
  }

  sections.forEach(function (section) {
    if (section.getAttribute("data-careers-journey-inited") === "true") return;
    section.setAttribute("data-careers-journey-inited", "true");

    var cards = section.querySelectorAll(".careers-journey__card");

    cards.forEach(function (card) {
      var href = card.getAttribute("data-href");

      function onActivate(e) {
        if (e && e.target.closest("a")) return;

        if (isMobileTapMode()) {
          if (e) {
            e.preventDefault();
            e.stopPropagation();
          }
          var isOpen = card.classList.contains("is-open");
          cards.forEach(function (c) {
            c.classList.remove("is-open");
            c.setAttribute("aria-expanded", "false");
          });
          if (!isOpen) {
            card.classList.add("is-open");
            card.setAttribute("aria-expanded", "true");
          }
          return;
        }

        if (href) {
          window.location.href = href;
        }
      }

      card.addEventListener("click", onActivate);
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          onActivate(e);
        }
      });
    });

    window.addEventListener("resize", function () {
      if (!isMobileTapMode()) {
        cards.forEach(function (card) {
          card.classList.remove("is-open");
          card.setAttribute("aria-expanded", "false");
        });
      }
    });
  });
})();
