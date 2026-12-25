(function () {
  var body = document.body;
  var menuBtn = document.getElementById("menuBtn");
  var closeBtn = document.getElementById("closeBtn");
  var menu = document.getElementById("menu");
  var mobileLayout = window.matchMedia("(max-width: 960px)");

  // Menu: dropdown on desktop, full-screen navigation on mobile.
  function getMenuFocusables() {
    if (!menu) return [];
    return Array.prototype.slice.call(menu.querySelectorAll("a[href], button:not([disabled])"))
      .filter(function (element) { return element.getClientRects().length > 0; });
  }

  function setMenu(open, restoreFocus) {
    var wasOpen = body.classList.contains("menu-open");
    body.classList.toggle("menu-open", open);
    if (menuBtn) {
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    }

    if (open) {
      var focusables = getMenuFocusables();
      if (focusables.length) focusables[0].focus();
    } else if (wasOpen && restoreFocus && menuBtn) {
      menuBtn.focus();
    }
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      setMenu(!body.classList.contains("menu-open"));
    });
  }
  if (closeBtn) closeBtn.addEventListener("click", function () { setMenu(false, true); });
  if (menu) {
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
  }
  document.addEventListener("click", function (event) {
    if (!body.classList.contains("menu-open") || mobileLayout.matches) return;
    if (!event.target.closest("#menu") && !event.target.closest("#menuBtn")) setMenu(false);
  });
  document.addEventListener("keydown", function (event) {
    if (!body.classList.contains("menu-open")) return;

    if (event.key === "Escape") {
      setMenu(false, true);
      return;
    }
    if (event.key !== "Tab" || !mobileLayout.matches) return;

    var focusables = getMenuFocusables();
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (event.shiftKey && (document.activeElement === first || !menu.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !menu.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  });

  // Projects: tabs on mobile and scroll controls on wider screens.
  var cards = Array.prototype.slice.call(document.querySelectorAll(".pcard"));
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var dots = document.querySelector(".pager .dots");
  var count = document.querySelector(".pager small");
  var track = document.getElementById("projTrack");
  var detailPanel = document.getElementById("projectDetails");
  var detailTitle = document.getElementById("projectDetailsTitle");
  var detailSummary = document.getElementById("projectDetailsSummary");
  var detailFeatures = document.getElementById("projectDetailsFeatures");
  var detailTriggers = Array.prototype.slice.call(document.querySelectorAll(".detail-trigger"));
  var detailsClose = document.querySelector(".details-close");
  var projectDetails = [
    {
      title: "AI-Powered Inventory System",
      summary: "A pilot inventory system for a small woven pants factory. Track fabric, sewing thread, buttons and zippers; manage receipts, issues, returns, physical counts and approvals; and get low-stock monitoring with four advisory AI agents.",
      features: ["Python", "FastAPI", "PostgreSQL", "Bootstrap", "Optional Ollama"]
    },
    {
      title: "GarmentFlow",
      summary: "A production planning system for garment factories. Plan orders on a drag-and-drop board, record daily production, track line capacity and export reports to Excel.",
      features: ["Python", "FastAPI", "PostgreSQL", "PySide6"]
    },
    {
      title: "Style Matrix System",
      summary: "An offline chatbot that helps garment planners find key style information quickly. Search by style name to see the buyer, order quantity, production output and delivery date together in one card.",
      features: ["Python", "FastAPI", "Local Ollama", "Works offline"]
    }
  ];
  var current = 0;

  function renderProjectDetails(index) {
    var detail = projectDetails[index];
    if (!detail || !detailPanel || !detailTitle || !detailSummary || !detailFeatures) return;
    detailTitle.textContent = detail.title;
    detailSummary.textContent = detail.summary;
    detailFeatures.innerHTML = "";
    detail.features.forEach(function (feature) {
      var item = document.createElement("li");
      item.textContent = feature;
      detailFeatures.appendChild(item);
    });
    detailPanel.hidden = false;
    detailPanel.setAttribute("aria-hidden", "false");
    detailPanel.inert = false;
    detailTriggers.forEach(function (trigger, triggerIndex) {
      trigger.setAttribute("aria-expanded", triggerIndex === index ? "true" : "false");
    });
    var behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    window.requestAnimationFrame(function () {
      detailPanel.classList.add("open");
      detailPanel.scrollIntoView({ behavior: behavior, block: "nearest" });
    });
  }

  function closeProjectDetails() {
    if (!detailPanel || detailPanel.hidden) return;
    detailPanel.classList.remove("open");
    detailPanel.setAttribute("aria-hidden", "true");
    detailPanel.inert = true;
    detailTriggers.forEach(function (trigger) { trigger.setAttribute("aria-expanded", "false"); });
    window.setTimeout(function () {
      if (detailPanel.classList.contains("open")) return;
      detailPanel.hidden = true;
      if (detailTriggers[current]) detailTriggers[current].focus();
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 340);
  }

  function buildDots() {
    if (!dots) return;
    dots.innerHTML = "";
    cards.forEach(function (_, index) {
      var dot = document.createElement("span");
      dot.className = "dot-p" + (index === current ? " on" : "");
      dots.appendChild(dot);
    });
  }

  function showProject(index) {
    if (!cards.length) return;
    current = (index + cards.length) % cards.length;
    cards.forEach(function (card, cardIndex) {
      card.classList.toggle("active", cardIndex === current);
      card.setAttribute("aria-hidden", mobileLayout.matches && cardIndex !== current ? "true" : "false");
    });
    tabs.forEach(function (tab, tabIndex) {
      var selected = tabIndex === current;
      tab.classList.toggle("on", selected);
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.setAttribute("tabindex", selected ? "0" : "-1");
    });
    if (dots) {
      Array.prototype.forEach.call(dots.children, function (dot, dotIndex) {
        dot.classList.toggle("on", dotIndex === current);
      });
    }
    if (count) count.textContent = (current + 1) + " of " + cards.length + " projects";
  }

  function activateProject(index) {
    var sameProjectIsOpen = detailPanel && !detailPanel.hidden && detailPanel.classList.contains("open") && current === index;
    showProject(index);
    if (sameProjectIsOpen) closeProjectDetails();
    else renderProjectDetails(current);
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () { activateProject(index); });
    tab.addEventListener("keydown", function (event) {
      var nextIndex = null;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") nextIndex = (index + tabs.length - 1) % tabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = tabs.length - 1;
      if (nextIndex === null) return;
      event.preventDefault();
      tabs[nextIndex].focus();
      activateProject(nextIndex);
    });
  });
  cards.forEach(function (card, index) {
    card.addEventListener("click", function (event) {
      if (event.target.closest("a, button")) return;
      activateProject(index);
    });
  });
  detailTriggers.forEach(function (trigger, index) {
    trigger.addEventListener("click", function () { activateProject(index); });
  });
  if (detailsClose) detailsClose.addEventListener("click", closeProjectDetails);
  buildDots();
  showProject(0);

  if (typeof mobileLayout.addEventListener === "function") {
    mobileLayout.addEventListener("change", function () { showProject(current); });
  } else if (typeof mobileLayout.addListener === "function") {
    mobileLayout.addListener(function () { showProject(current); });
  }

  if (track) {
    var prev = document.querySelector(".arrow.prev");
    var next = document.querySelector(".arrow.next");
    function scrollProjects(direction) {
      var firstCard = cards[0];
      if (!firstCard) return;
      var gap = parseFloat(window.getComputedStyle(track).columnGap) || 24;
      var step = firstCard.getBoundingClientRect().width + gap;
      var behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      track.scrollBy({ left: direction * step, behavior: behavior });
    }
    if (prev) prev.addEventListener("click", function () { scrollProjects(-1); });
    if (next) next.addEventListener("click", function () { scrollProjects(1); });
  }

  // Problems: keep one answer expanded at a time.
  var items = Array.prototype.slice.call(document.querySelectorAll(".pitem"));
  items.forEach(function (item) {
    var head = item.querySelector(".phead");
    if (!head) return;
    head.addEventListener("click", function () {
      var open = !item.classList.contains("open");
      items.forEach(function (other) {
        other.classList.remove("open");
        var otherHead = other.querySelector(".phead");
        var otherPanel = other.querySelector(".panel");
        if (otherHead) otherHead.setAttribute("aria-expanded", "false");
        if (otherPanel) {
          otherPanel.setAttribute("aria-hidden", "true");
          otherPanel.inert = true;
        }
      });
      if (open) {
        item.classList.add("open");
        head.setAttribute("aria-expanded", "true");
        var panel = item.querySelector(".panel");
        if (panel) {
          panel.setAttribute("aria-hidden", "false");
          panel.inert = false;
        }
      }
    });
  });

  // Mobile navigation: scroll smoothly and keep the active section in order.
  var mobileTabs = Array.prototype.slice.call(document.querySelectorAll(".tb"));
  var sectionIds = ["top", "projects", "problems", "contact"];
  var mobileScrollUpdatePending = false;

  function setActiveMobileTab(id) {
    mobileTabs.forEach(function (link) {
      link.classList.toggle("on", link.getAttribute("data-tab") === id);
    });
  }

  function updateActiveMobileTab() {
    var marker = window.innerHeight * 0.42;
    var activeId = sectionIds[0];
    sectionIds.forEach(function (id) {
      var section = document.getElementById(id);
      if (section && section.getBoundingClientRect().top <= marker) activeId = id;
    });
    var distanceToBottom = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
    if (distanceToBottom <= 4) activeId = "contact";
    setActiveMobileTab(activeId);
    mobileScrollUpdatePending = false;
  }

  function queueMobileTabUpdate() {
    if (mobileScrollUpdatePending) return;
    mobileScrollUpdatePending = true;
    window.requestAnimationFrame(updateActiveMobileTab);
  }

  mobileTabs.forEach(function (link) {
    link.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      var id = link.getAttribute("data-tab");
      var section = document.getElementById(id);
      if (!section) return;
      event.preventDefault();
      if (window.location.hash !== "#" + id) window.history.pushState(null, "", "#" + id);
      setActiveMobileTab(id);
      var behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      section.scrollIntoView({ behavior: behavior, block: "start" });
    });
  });
  window.addEventListener("scroll", queueMobileTabUpdate, { passive: true });
  window.addEventListener("resize", queueMobileTabUpdate);
  updateActiveMobileTab();

  // Reveal page sections as they enter the viewport, with a soft hero entrance.
  function initScrollReveal() {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var revealTargets = Array.prototype.slice.call(document.querySelectorAll([
      ".projects .stag",
      ".projects .sec-head",
      ".projects .sub",
      ".projects .tabs",
      ".projects .pcard",
      ".projects .soon-m",
      ".problems .stag",
      ".problems h2",
      ".problems .sub",
      ".problems .pitem",
      "footer .wrap"
    ].join(", ")));
    var heroTargets = Array.prototype.slice.call(document.querySelectorAll([
      ".hero-photo",
      ".copy h1",
      ".copy .role",
      ".copy .bio",
      ".copy .explore",
      ".copy .chips",
      ".copy .socials"
    ].join(", ")));

    revealTargets.forEach(function (element, index) {
      element.classList.add("reveal");
      element.style.setProperty("--reveal-delay", (index % 4) * 55 + "ms");
    });
    heroTargets.forEach(function (element, index) {
      element.classList.add("reveal");
      element.style.setProperty("--reveal-delay", index * 70 + "ms");
    });
    body.classList.add("motion-ready");

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.remove("is-resetting");
          entry.target.classList.add("is-visible");
        } else {
          entry.target.classList.add("is-resetting");
          entry.target.classList.remove("is-visible");
        }
      });
    }, { threshold: 0, rootMargin: "40px 0px 40px 0px" });
    revealTargets.concat(heroTargets).forEach(function (element) { observer.observe(element); });
  }

  initScrollReveal();

  // Keep the copyright year current.
  var year = new Date().getFullYear();
  document.querySelectorAll(".year").forEach(function (element) { element.textContent = year; });
})();
