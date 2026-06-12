(function () {
  var root = document.currentScript && document.currentScript.closest(".hs_cos_wrapper_type_module");
  var scope = root || document;
  if (!scope.querySelectorAll) return;

  var sections = scope.querySelectorAll("[data-evt-services]");
  if (!sections.length) return;

  function init(section) {
    if (!section || section.getAttribute("data-evt-services-inited") === "true") return;
    section.setAttribute("data-evt-services-inited", "true");

    var cards = section.querySelectorAll(".evt-services__card");
    var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (!canHover) {
      cards.forEach(function (card) {
        card.addEventListener("click", function () {
          var wasActive = card.classList.contains("is-active");
          cards.forEach(function (c) {
            c.classList.remove("is-active");
          });
          if (!wasActive) {
            card.classList.add("is-active");
          }
        });
      });
    }

    var srEls = section.querySelectorAll(".evt-services__header [data-sr]");
    if (srEls.length && "IntersectionObserver" in window) {
      srEls.forEach(function (el) {
        el.classList.add("is-sr-hidden");
      });

      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.remove("is-sr-hidden");
            entry.target.classList.add("is-sr-shown");
            io.unobserve(entry.target);
          });
        },
        { threshold: 0.14 }
      );

      srEls.forEach(function (el) {
        io.observe(el);
      });
    }
  }

  sections.forEach(init);
})();
