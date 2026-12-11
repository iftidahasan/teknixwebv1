/* ==========================================================================
   TekNix InfoSys Ltd. — progressive enhancement
   Wave 2: theme, navigation, hero tabs, scroll state, topic routing
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var themeToggle = document.getElementById("theme-toggle");
  var themeMeta = document.getElementById("theme-color");
  var menuToggle = document.getElementById("menu-toggle");
  var mobileMenu = document.getElementById("mobile-menu");
  var header = document.querySelector(".site-header");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function setTheme(theme, persist) {
    var next = theme === "dark" ? "dark" : "light";
    root.dataset.theme = next;

    if (persist) {
      try {
        localStorage.setItem("teknix-theme", next);
      } catch (error) {
        /* Storage can be unavailable in private or embedded contexts. */
      }
    }

    if (themeMeta) {
      themeMeta.setAttribute("content", next === "dark" ? "#070b13" : "#f6f7fb");
    }

    if (themeToggle) {
      var isDark = next === "dark";
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
      themeToggle.setAttribute("title", isDark ? "Switch to light theme" : "Switch to dark theme");
    }
  }

  function syncThemeState() {
    if (themeToggle) {
      var isDark = root.dataset.theme === "dark";
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
      themeToggle.setAttribute("title", isDark ? "Switch to light theme" : "Switch to dark theme");
    }
    if (themeMeta) {
      themeMeta.setAttribute("content", root.dataset.theme === "dark" ? "#070b13" : "#f6f7fb");
    }
  }

  syncThemeState();

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      setTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
    });
  }

  /* Accessible mobile navigation disclosure */

  function openMenu() {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.hidden = false;
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close navigation menu");
  }

  function closeMenu(restoreFocus) {
    if (!mobileMenu || !menuToggle) return;
    var wasOpen = !mobileMenu.hidden;
    mobileMenu.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    if (wasOpen && restoreFocus) {
      menuToggle.focus();
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      if (mobileMenu.hidden) openMenu();
      else closeMenu(true);
    });

    mobileMenu.addEventListener("click", function (event) {
      if (event.target.closest("a, button")) {
        closeMenu(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !mobileMenu.hidden) {
        closeMenu(true);
      }
    });

    document.addEventListener("click", function (event) {
      if (
        !mobileMenu.hidden &&
        !mobileMenu.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu(false);
      }
    });

    var desktop = window.matchMedia("(min-width: 920px)");
    var handleDesktopChange = function (event) {
      if (event.matches) closeMenu(false);
    };
    if (typeof desktop.addEventListener === "function") {
      desktop.addEventListener("change", handleDesktopChange);
    } else if (typeof desktop.addListener === "function") {
      desktop.addListener(handleDesktopChange);
    }
  }

  /* Accessible hero tabs */

  var tablist = document.getElementById("preview-tabs");

  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));

    function activateTab(tab, moveFocus) {
      tabs.forEach(function (candidate) {
        var isActive = candidate === tab;
        candidate.setAttribute("aria-selected", String(isActive));
        candidate.tabIndex = isActive ? 0 : -1;

        var panel = document.getElementById(candidate.getAttribute("aria-controls"));
        if (panel) panel.hidden = !isActive;
      });

      if (moveFocus) tab.focus();
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        activateTab(tab, false);
      });

      tab.addEventListener("keydown", function (event) {
        var nextIndex = null;

        if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = tabs.length - 1;

        if (nextIndex !== null) {
          event.preventDefault();
          activateTab(tabs[nextIndex], true);
        }
      });
    });
  }

  /* Header scroll state */

  if (header) {
    var updateHeaderState = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    updateHeaderState();
    window.addEventListener("scroll", updateHeaderState, { passive: true });
  }

  /* Desktop scrollspy */

  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".desktop-nav .nav-link"));
  var observedSections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      return id && id.charAt(0) === "#" ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && observedSections.length) {
    var setCurrentSection = function (id) {
      navLinks.forEach(function (link) {
        if (link.getAttribute("href") === "#" + id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    };

    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setCurrentSection(entry.target.id);
        });
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );

    observedSections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* CTA topic pre-selection. The contact form is added in wave 7; until then,
     anchors keep their normal navigation behaviour. */

  function selectInquiryTopic(topic) {
    var contact = document.getElementById("contact");
    var form = document.getElementById("inquiry-form");

    if (!contact || !form) return false;

    var select = document.getElementById("inq-topic");
    var badge = document.getElementById("form-selected-badge");
    var matched = false;

    if (select) {
      Array.prototype.forEach.call(select.options, function (option) {
        if (!matched && option.value === topic) {
          select.value = option.value;
          matched = true;
        }
      });

      if (!matched) {
        var fallback = select.querySelector('option[value="Something else"]');
        if (fallback) select.value = fallback.value;
      }

      if (badge) {
        var selected = select.options[select.selectedIndex];
        badge.textContent = selected ? selected.textContent.trim() : topic;
        badge.hidden = false;
      }
    }

    var behavior = reduceMotion.matches ? "auto" : "smooth";
    contact.scrollIntoView({ behavior: behavior, block: "start" });

    var focusDelay = reduceMotion.matches ? 0 : 450;
    window.setTimeout(function () {
      var nameField = document.getElementById("inq-name");
      if (nameField) nameField.focus({ preventScroll: true });
    }, focusDelay);

    return true;
  }

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-topic]");
    if (!trigger) return;

    if (selectInquiryTopic(trigger.getAttribute("data-topic") || "Custom software project")) {
      event.preventDefault();
    }
  });

  /* Expose a tiny API for later waves and inline-free event wiring. */
  window.TekNix = window.TekNix || {};
  window.TekNix.selectInquiryTopic = selectInquiryTopic;
  window.TekNix.setTheme = setTheme;
})();
