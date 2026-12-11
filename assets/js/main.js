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
      var link = event.target.closest('a[href^="#"]');
      var action = event.target.closest("a, button");
      if (!action) return;

      closeMenu(false);
      if (!link) return;

      var target = document.querySelector(link.getAttribute("href"));
      if (!target) return;

      window.setTimeout(function () {
        var heading = target.matches("h1, h2, h3, h4") ? target : target.querySelector("h1, h2, h3, h4");
        var focusTarget = heading || target;
        if (!focusTarget.hasAttribute("tabindex")) focusTarget.setAttribute("tabindex", "-1");
        focusTarget.focus({ preventScroll: true });
      }, 0);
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

  /* Product catalogue and accessible detail dialog */

  var productCatalog = {
    texrp: {
      badge: "Enterprise operations SaaS",
      title: "TexRP",
      subtitle: "Multi-branch inventory, POS billing, purchasing, and financial visibility.",
      description:
        "TexRP brings day-to-day retail and business operations into one system: stock across warehouses, point-of-sale billing, supplier ledgers, staff permissions, and reporting that stays close to the underlying transactions.",
      features: [
        "Multi-branch and warehouse stock control",
        "POS billing, invoicing, and tax summaries",
        "Supplier purchase orders and due ledgers",
        "Role-based permissions and audit trail",
        "Profit, expense, and operational reporting",
        "Integration options for online storefronts"
      ],
      licensing:
        "Available through Starter, Business, and Enterprise engagement options. Final scope, deployment model, and commercial details are confirmed after discovery.",
      ctaTopic: "TexRP demo",
      ctaLabel: "Request a TexRP demo"
    },
    rentex: {
      badge: "Rental and asset SaaS",
      title: "RenTEX",
      subtitle: "Booking lifecycles, asset availability, and recurring billing in one place.",
      description:
        "RenTEX is built for rental, fleet, and property operations that need to see availability clearly and keep agreements, deposits, maintenance, and invoices connected to the same asset record.",
      features: [
        "Real-time availability and booking calendar",
        "Digital agreements and deposit tracking",
        "Recurring billing and overdue reminders",
        "Check-out and check-in inspection records",
        "Maintenance schedules and service logs",
        "Per-asset utilisation and revenue reporting"
      ],
      licensing:
        "Available through Starter, Business, and Enterprise engagement options. Plan fit depends on fleet or asset count, locations, and required integrations.",
      ctaTopic: "RenTEX demo",
      ctaLabel: "Request a RenTEX demo"
    },
    storeconnect: {
      badge: "Storefront solution",
      title: "StoreConnect",
      subtitle: "A mobile-first storefront and catalog layer for retail teams.",
      description:
        "StoreConnect gives small retail teams a credible place to sell online without separating the catalog, orders, and stock into disconnected spreadsheets. It can stand alone or connect to TexRP where inventory sync is needed.",
      features: [
        "Mobile-first storefront and short checkout flow",
        "Catalog feed sync for web and social channels",
        "Order and fulfilment dashboard",
        "Customer and discount code management",
        "Optional two-way inventory connection to TexRP",
        "Custom domain and deployment setup"
      ],
      licensing:
        "Available as a one-time storefront setup or a managed engagement. Final scope, integrations, and commercial details are confirmed after discovery.",
      ctaTopic: "StoreConnect demo",
      ctaLabel: "Discuss a storefront"
    }
  };

  var modal = document.getElementById("product-modal");
  var page = document.getElementById("page");
  var modalDialog = modal ? modal.querySelector(".modal__dialog") : null;
  var modalBadge = document.getElementById("modal-badge");
  var modalTitle = document.getElementById("modal-title");
  var modalSubtitle = document.getElementById("modal-subtitle");
  var modalDescription = document.getElementById("modal-description");
  var modalFeatures = document.getElementById("modal-features");
  var modalLicensing = document.getElementById("modal-licensing");
  var modalCta = document.getElementById("modal-cta");
  var currentProduct = null;
  var lastProductTrigger = null;

  function buildFeatureItem(text) {
    var item = document.createElement("li");
    var icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-width", "2.2");
    icon.setAttribute("stroke-linecap", "round");
    icon.setAttribute("stroke-linejoin", "round");
    icon.setAttribute("aria-hidden", "true");

    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "m5 12 4 4L19 7");
    icon.appendChild(path);

    var label = document.createElement("span");
    label.textContent = text;
    item.appendChild(icon);
    item.appendChild(label);
    return item;
  }

  function openProductModal(key, trigger) {
    var data = productCatalog[key];
    if (!modal || !data) return false;

    currentProduct = data;
    lastProductTrigger = trigger || document.activeElement;

    if (modalBadge) modalBadge.textContent = data.badge;
    if (modalTitle) modalTitle.textContent = data.title;
    if (modalSubtitle) modalSubtitle.textContent = data.subtitle;
    if (modalDescription) modalDescription.textContent = data.description;
    if (modalLicensing) modalLicensing.textContent = data.licensing;
    if (modalCta) modalCta.textContent = data.ctaLabel;

    if (modalFeatures) {
      modalFeatures.textContent = "";
      data.features.forEach(function (feature) {
        modalFeatures.appendChild(buildFeatureItem(feature));
      });
    }

    modal.hidden = false;
    document.body.classList.add("no-scroll");
    if (page) page.inert = true;

    window.requestAnimationFrame(function () {
      var closeButton = modal.querySelector("[data-modal-close].icon-btn");
      if (closeButton) closeButton.focus();
      else if (modalDialog) modalDialog.focus();
    });

    return true;
  }

  function closeProductModal(restoreFocus) {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("no-scroll");
    if (page) page.inert = false;

    if (restoreFocus !== false && lastProductTrigger && document.contains(lastProductTrigger)) {
      lastProductTrigger.focus();
    }
  }

  if (modal) {
    modal.addEventListener("click", function (event) {
      if (event.target.closest("[data-modal-close]")) {
        closeProductModal(true);
      }
    });

    if (modalCta) {
      modalCta.addEventListener("click", function () {
        var topic = currentProduct ? currentProduct.ctaTopic : "Product fit discussion";
        closeProductModal(false);
        window.setTimeout(function () {
          selectInquiryTopic(topic);
        }, 0);
      });
    }

    document.addEventListener("keydown", function (event) {
      if (modal.hidden) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeProductModal(true);
        return;
      }

      if (event.key !== "Tab" || !modalDialog) return;

      var focusable = Array.prototype.slice.call(
        modalDialog.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter(function (element) {
        return element.offsetParent !== null;
      });

      if (!focusable.length) return;

      var first = focusable[0];
      var last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-product-open]");
    if (!trigger) return;

    if (openProductModal(trigger.getAttribute("data-product-open"), trigger)) {
      event.preventDefault();
    }
  });

  /* Product filters */

  var productFilterButtons = Array.prototype.slice.call(document.querySelectorAll("[data-product-filter]"));
  var productCards = Array.prototype.slice.call(document.querySelectorAll(".product-card[data-product]"));
  var productFilterStatus = document.getElementById("product-filter-status");

  function filterProducts(key) {
    var visibleCount = 0;

    productFilterButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-product-filter") === key));
    });

    productCards.forEach(function (card) {
      var visible = key === "all" || card.getAttribute("data-product") === key;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    if (productFilterStatus) {
      if (key === "all") {
        productFilterStatus.textContent = "Showing all " + visibleCount + " products.";
      } else {
        var label = key === "storeconnect" ? "StoreConnect" : key === "texrp" ? "TexRP" : "RenTEX";
        productFilterStatus.textContent = "Showing " + visibleCount + " product: " + label + ".";
      }
    }
  }

  productFilterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      filterProducts(button.getAttribute("data-product-filter"));
    });
  });

  /* Automation simulator (illustrative, clearly labelled) */

  var automationFlows = {
    commerce: {
      summary: "A web or social order becomes a reserved stock item, an invoice, and a courier handoff.",
      nodes: [
        { step: "01 · Trigger", title: "New order captured", meta: "Web or social", tone: "brand" },
        { step: "02 · Sync", title: "Stock reserved & invoice created", meta: "ERP ledger", tone: "cyan" },
        { step: "03 · Dispatch", title: "Courier consignment created", meta: "Status + receipt", tone: "emerald" }
      ]
    },
    rental: {
      summary: "A confirmed booking locks the asset, records the agreement and deposit, then schedules billing and return reminders.",
      nodes: [
        { step: "01 · Trigger", title: "Booking confirmed", meta: "Asset locked", tone: "cyan" },
        { step: "02 · Document", title: "Agreement & deposit recorded", meta: "PDF + ledger", tone: "brand" },
        { step: "03 · Billing", title: "Invoice & return reminder scheduled", meta: "Scheduled", tone: "emerald" }
      ]
    },
    ops: {
      summary: "An inbound brief is captured, classified, and routed to the right owner with the next action already attached.",
      nodes: [
        { step: "01 · Intake", title: "Brief captured", meta: "Form or email", tone: "brand" },
        { step: "02 · Triage", title: "Request classified & summarised", meta: "Assisted", tone: "cyan" },
        { step: "03 · Route", title: "Owner notified, next step created", meta: "CRM / task", tone: "emerald" }
      ]
    }
  };

  var automationButtons = Array.prototype.slice.call(document.querySelectorAll("[data-automation-flow]"));
  var automationFlow = document.getElementById("automation-flow");
  var automationSummary = document.getElementById("automation-summary");

  function renderAutomationFlow(key) {
    var flow = automationFlows[key];
    if (!flow || !automationFlow) return;

    automationFlow.textContent = "";

    flow.nodes.forEach(function (node, index) {
      var item = document.createElement("li");
      item.className = "flow__node";
      item.dataset.tone = node.tone;
      item.style.setProperty("--i", String(index));

      var copy = document.createElement("div");
      var step = document.createElement("span");
      step.className = "flow__step";
      step.textContent = node.step;
      var title = document.createElement("p");
      title.className = "flow__title";
      title.textContent = node.title;
      copy.appendChild(step);
      copy.appendChild(title);

      var meta = document.createElement("span");
      meta.className = "flow__meta";
      meta.textContent = node.meta;

      item.appendChild(copy);
      item.appendChild(meta);
      automationFlow.appendChild(item);
    });

    if (automationSummary) automationSummary.textContent = flow.summary;
  }

  function setAutomationFlow(key) {
    if (!automationFlows[key]) return;

    automationButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-automation-flow") === key));
    });

    renderAutomationFlow(key);
  }

  automationButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      setAutomationFlow(button.getAttribute("data-automation-flow"));
    });
  });

  if (automationFlow) {
    setAutomationFlow("commerce");
  }

  /* Work showcase filter */

  var workFilterButtons = Array.prototype.slice.call(document.querySelectorAll("[data-work-filter]"));
  var workCards = Array.prototype.slice.call(document.querySelectorAll(".work-card[data-work-cat]"));
  var workFilterStatus = document.getElementById("work-filter-status");

  function filterWork(key) {
    var visibleCount = 0;

    workFilterButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-work-filter") === key));
    });

    workCards.forEach(function (card) {
      var categories = (card.getAttribute("data-work-cat") || "").split(/\s+/);
      var visible = key === "all" || categories.indexOf(key) !== -1;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    if (workFilterStatus) {
      var workLabels = { products: "Products", web: "Web & commerce", automation: "Automation" };
      workFilterStatus.textContent =
        key === "all"
          ? "Showing all " + visibleCount + " items."
          : "Showing " + visibleCount + " item" + (visibleCount === 1 ? "" : "s") +
            " in " + (workLabels[key] || key) + ".";
    }
  }

  workFilterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      filterWork(button.getAttribute("data-work-filter"));
    });
  });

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

  /* CTA topic pre-selection. The form is present in the final page; if it were
     absent, anchors keep their normal navigation behaviour. */

  function syncSelectedTopicBadge() {
    var select = document.getElementById("inq-topic");
    var badge = document.getElementById("form-selected-badge");
    if (!select || !badge) return;

    var selected = select.options[select.selectedIndex];
    if (!selected || !selected.value) {
      badge.textContent = "";
      badge.hidden = true;
      return;
    }

    badge.textContent = "Selected: " + selected.textContent.trim();
    badge.hidden = false;
  }

  function selectInquiryTopic(topic) {
    var contact = document.getElementById("contact");
    var form = document.getElementById("inquiry-form");

    if (!contact || !form) return false;

    var select = document.getElementById("inq-topic");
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

      syncSelectedTopicBadge();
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

    // Keep modified clicks native so the contact anchor can still open in a new tab.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    if (selectInquiryTopic(trigger.getAttribute("data-topic") || "Custom software project")) {
      event.preventDefault();
    }
  });

  /* ------------------------------------------------------------------
     Contact: email-draft form and clipboard helpers
     No network request is made. Mailto drafts are never sent by the page.
     ------------------------------------------------------------------ */

  var CONTACT_EMAIL = "hello@teknixinfosys.com";
  var toast = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 4200);
  }

  if (toast) {
    toast.addEventListener("click", function () {
      toast.hidden = true;
    });
  }

  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var region = document.createElement("textarea");
      region.value = text;
      region.setAttribute("readonly", "");
      region.style.position = "fixed";
      region.style.top = "-1000px";
      region.style.opacity = "0";
      document.body.appendChild(region);
      region.select();

      var copied = false;
      try {
        copied = document.execCommand("copy");
      } catch (error) {
        copied = false;
      }

      document.body.removeChild(region);
      if (copied) resolve();
      else reject(new Error("Clipboard unavailable"));
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text);
      });
    }
    return legacyCopy(text);
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-copy-email]");
    if (!button) return;

    copyText(CONTACT_EMAIL)
      .then(function () {
        showToast("Email address copied.");
      })
      .catch(function () {
        showToast("Could not copy automatically. The address is " + CONTACT_EMAIL + ".");
      });
  });

  var inquiryForm = document.getElementById("inquiry-form");
  var inqName = document.getElementById("inq-name");
  var inqEmail = document.getElementById("inq-email");
  var inqCompany = document.getElementById("inq-company");
  var inqTopic = document.getElementById("inq-topic");
  var inqMessage = document.getElementById("inq-message");
  var formStatus = document.getElementById("form-status");
  var draftPanel = document.getElementById("draft-panel");
  var draftOpen = document.getElementById("draft-open");
  var draftCopy = document.getElementById("draft-copy");
  var draftPreview = document.getElementById("draft-preview");
  var draftReady = false;
  var currentDraftText = "";

  function fieldErrorElement(field) {
    return document.getElementById(field.id + "-error");
  }

  function setFieldError(field, message) {
    var errorElement = fieldErrorElement(field);
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.hidden = false;
    }
    field.setAttribute("aria-invalid", "true");
  }

  function clearFieldError(field) {
    var errorElement = fieldErrorElement(field);
    if (errorElement) {
      errorElement.textContent = "";
      errorElement.hidden = true;
    }
    field.removeAttribute("aria-invalid");
  }

  function setFormStatus(message, type) {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.className = "form-status form-status--" + type;
    formStatus.hidden = false;
  }

  function hideFormStatus() {
    if (!formStatus) return;
    formStatus.textContent = "";
    formStatus.className = "form-status";
    formStatus.hidden = true;
  }

  function hideErrorStatus() {
    if (formStatus && !formStatus.hidden && formStatus.classList.contains("form-status--error")) {
      hideFormStatus();
    }
  }

  function resetDraft() {
    if (!draftReady) return;
    draftReady = false;
    currentDraftText = "";
    if (draftPanel) draftPanel.hidden = true;
    if (draftPreview) draftPreview.textContent = "";
    if (draftOpen) draftOpen.removeAttribute("href");
    if (formStatus && formStatus.classList.contains("form-status--info")) hideFormStatus();
  }

  [inqName, inqEmail, inqCompany, inqTopic, inqMessage].forEach(function (field) {
    if (!field) return;
    var handleEdit = function () {
      clearFieldError(field);
      hideErrorStatus();
      resetDraft();
    };
    field.addEventListener("input", handleEdit);
    field.addEventListener("change", handleEdit);
  });

  if (inqTopic) {
    inqTopic.addEventListener("change", syncSelectedTopicBadge);
  }

  syncSelectedTopicBadge();

  function validateInquiry() {
    var invalid = [];

    [inqName, inqEmail, inqCompany, inqTopic, inqMessage].forEach(function (field) {
      if (field) clearFieldError(field);
    });
    hideFormStatus();

    var nameValue = inqName ? inqName.value.trim() : "";
    var emailValue = inqEmail ? inqEmail.value.trim() : "";
    var companyValue = inqCompany ? inqCompany.value.trim() : "";
    var topicValue = inqTopic ? inqTopic.value : "";
    var messageValue = inqMessage ? inqMessage.value.trim() : "";

    if (nameValue.length < 2) {
      setFieldError(inqName, "Enter your name (at least 2 characters).");
      invalid.push(inqName);
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue) || emailValue.length > 254) {
      setFieldError(inqEmail, "Enter a valid email address, such as name@company.com.");
      invalid.push(inqEmail);
    }

    if (companyValue.length > 120) {
      setFieldError(inqCompany, "Keep the company name under 120 characters.");
      invalid.push(inqCompany);
    }

    if (!topicValue) {
      setFieldError(inqTopic, "Choose a topic so we can route your message.");
      invalid.push(inqTopic);
    }

    if (messageValue.length < 20) {
      setFieldError(inqMessage, "Share at least 20 characters about the workflow or project.");
      invalid.push(inqMessage);
    } else if (messageValue.length > 2000) {
      setFieldError(inqMessage, "Keep the message under 2,000 characters.");
      invalid.push(inqMessage);
    }

    return {
      invalid: invalid,
      values: {
        name: nameValue,
        email: emailValue,
        company: companyValue,
        topic: topicValue,
        message: messageValue
      }
    };
  }

  if (inquiryForm) {
    inquiryForm.noValidate = true;

    inquiryForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var result = validateInquiry();

      if (result.invalid.length) {
        setFormStatus(
          "Please fix the highlighted " + (result.invalid.length === 1 ? "field" : "fields") + ".",
          "error"
        );
        result.invalid[0].focus();
        return;
      }

      var values = result.values;
      var subject = "Website inquiry — " + values.topic + " — " + values.name;
      var bodyLines = [
        "Name: " + values.name,
        "Email: " + values.email,
        "Company: " + (values.company || "Not provided"),
        "Topic: " + values.topic,
        "",
        "Project context:",
        values.message,
        "",
        "Prepared from the TekNix InfoSys Ltd. website inquiry form.",
        "This draft is only sent when you press Send in your email app."
      ];
      var body = bodyLines.join("\r\n");
      var mailto =
        "mailto:" +
        CONTACT_EMAIL +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);

      currentDraftText =
        "To: " + CONTACT_EMAIL + "\nSubject: " + subject + "\n\n" + body;
      draftReady = true;

      if (draftOpen) draftOpen.href = mailto;
      if (draftPreview) draftPreview.textContent = currentDraftText;
      if (draftPanel) draftPanel.hidden = false;

      setFormStatus(
        "Draft ready — nothing has been sent. Open it in your email app or copy the text below.",
        "info"
      );

      if (formStatus) formStatus.focus();

      if (draftPanel) {
        var behavior = reduceMotion.matches ? "auto" : "smooth";
        window.setTimeout(function () {
          draftPanel.scrollIntoView({ behavior: behavior, block: "nearest" });
        }, 60);
      }
    });
  }

  if (draftCopy) {
    draftCopy.addEventListener("click", function () {
      if (!draftReady || !currentDraftText) {
        showToast("Prepare a draft first.");
        return;
      }

      copyText(currentDraftText)
        .then(function () {
          showToast("Draft copied. Nothing has been sent yet.");
        })
        .catch(function () {
          showToast("Could not copy automatically. Open the preview and copy the text.");
        });
    });
  }

  /* Expose a tiny API for later waves and inline-free event wiring. */
  window.TekNix = window.TekNix || {};
  window.TekNix.selectInquiryTopic = selectInquiryTopic;
  window.TekNix.setTheme = setTheme;
})();
