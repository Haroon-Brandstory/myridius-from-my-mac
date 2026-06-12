(function () {
  "use strict";

  function initHorizontalTabs(root) {
    if (!root || root.dataset.hsTabsInit === "true") {
      return;
    }
    root.dataset.hsTabsInit = "true";

    var nav = root.querySelector("[data-tabs-nav]");
    var navWrap = root.querySelector("[data-tabs-nav-wrap]");
    var tabs = root.querySelectorAll("[data-tab-index]");
    var panels = root.querySelectorAll("[data-tab-panel]");

    if (!nav || !tabs.length || !panels.length) {
      return;
    }

    var defaultIndex = parseInt(root.getAttribute("data-default-index"), 10);
    if (isNaN(defaultIndex) || defaultIndex < 0 || defaultIndex >= tabs.length) {
      defaultIndex = 0;
    }

    function updateScrollHint() {
      if (!navWrap || !nav) {
        return;
      }
      var scrollable = nav.scrollWidth > nav.clientWidth + 2;
      navWrap.classList.toggle("is-scrollable", scrollable);
    }

    function activate(index) {
      if (index < 0 || index >= tabs.length) {
        return;
      }

      tabs.forEach(function (tab, i) {
        var isActive = i === index;
        tab.classList.toggle("is-active", isActive);
        tab.setAttribute("aria-selected", isActive ? "true" : "false");
        tab.setAttribute("tabindex", isActive ? "0" : "-1");
      });

      panels.forEach(function (panel, i) {
        var isActive = i === index;
        panel.classList.toggle("is-active", isActive);
        if (isActive) {
          panel.removeAttribute("hidden");
        } else {
          panel.setAttribute("hidden", "");
        }
      });

      var activeTab = tabs[index];
      if (activeTab && nav.scrollWidth > nav.clientWidth) {
        var tabLeft = activeTab.offsetLeft;
        var tabWidth = activeTab.offsetWidth;
        var navWidth = nav.clientWidth;
        var scrollLeft = tabLeft - navWidth / 2 + tabWidth / 2;
        nav.scrollTo({ left: scrollLeft, behavior: "smooth" });
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var index = parseInt(tab.getAttribute("data-tab-index"), 10);
        activate(index);
      });

      tab.addEventListener("keydown", function (event) {
        var current = parseInt(tab.getAttribute("data-tab-index"), 10);
        var next = current;

        switch (event.key) {
          case "ArrowRight":
            next = (current + 1) % tabs.length;
            break;
          case "ArrowLeft":
            next = (current - 1 + tabs.length) % tabs.length;
            break;
          case "Home":
            next = 0;
            break;
          case "End":
            next = tabs.length - 1;
            break;
          default:
            return;
        }

        event.preventDefault();
        activate(next);
        tabs[next].focus();
      });
    });

    activate(defaultIndex);
    updateScrollHint();

    window.addEventListener("resize", updateScrollHint);
    if (typeof ResizeObserver !== "undefined") {
      var ro = new ResizeObserver(updateScrollHint);
      ro.observe(nav);
    }
  }

  function initAll() {
    document.querySelectorAll("[data-hs-horizontal-tabs]").forEach(initHorizontalTabs);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }

  if (window.MutationObserver) {
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) {
            return;
          }
          if (node.matches && node.matches("[data-hs-horizontal-tabs]")) {
            initHorizontalTabs(node);
          }
          if (node.querySelectorAll) {
            node.querySelectorAll("[data-hs-horizontal-tabs]").forEach(initHorizontalTabs);
          }
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();
