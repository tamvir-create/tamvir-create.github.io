(function () {
  var body = document.body;
  var menuBtn = document.getElementById("menuBtn");
  var closeBtn = document.getElementById("closeBtn");
  var menu = document.getElementById("menu");

  // menu: dropdown on desktop, full-screen menu on mobile
  function setMenu(open) {
    body.classList.toggle("menu-open", open);
    if (menuBtn) menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      setMenu(!body.classList.contains("menu-open"));
    });
  }
  if (closeBtn) closeBtn.addEventListener("click", function () { setMenu(false); });
  if (menu) {
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
  }
  document.addEventListener("click", function (e) {
    if (!body.classList.contains("menu-open")) return;
    if (window.innerWidth <= 960) return;
    if (!e.target.closest("#menu") && !e.target.closest("#menuBtn")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });

  // projects: tabs and pager on mobile, arrows on desktop
  var cards = Array.prototype.slice.call(document.querySelectorAll(".pcard"));
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var dots = document.querySelector(".pager .dots");
  var count = document.querySelector(".pager small");
  var track = document.getElementById("projTrack");
  var current = 0;

  function buildDots() {
    if (!dots) return;
    dots.innerHTML = "";
    cards.forEach(function (card, i) {
      var d = document.createElement("span");
      d.className = "dot-p" + (i === current ? " on" : "");
      dots.appendChild(d);
    });
  }
  function showProject(i) {
    current = (i + cards.length) % cards.length;
    cards.forEach(function (card, k) { card.classList.toggle("active", k === current); });
    tabs.forEach(function (tab, k) {
      tab.classList.toggle("on", k === current);
      tab.setAttribute("aria-selected", k === current ? "true" : "false");
    });
    if (dots) {
      Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle("on", k === current); });
    }
    if (count) count.textContent = (current + 1) + " of " + cards.length + " projects";
  }
  tabs.forEach(function (tab, k) {
    tab.addEventListener("click", function () { showProject(k); });
  });
  buildDots();
  showProject(0);

  if (track) {
    var step = 456;
    var prev = document.querySelector(".arrow.prev");
    var next = document.querySelector(".arrow.next");
    if (prev) prev.addEventListener("click", function () { track.scrollBy({ left: -step, behavior: "smooth" }); });
    if (next) next.addEventListener("click", function () { track.scrollBy({ left: step, behavior: "smooth" }); });
  }

  // problems: one item open at a time
  var items = Array.prototype.slice.call(document.querySelectorAll(".pitem"));
  items.forEach(function (item) {
    var head = item.querySelector(".phead");
    if (!head) return;
    head.addEventListener("click", function () {
      var open = !item.classList.contains("open");
      items.forEach(function (it) {
        it.classList.remove("open");
        it.querySelector(".phead").setAttribute("aria-expanded", "false");
      });
      if (open) {
        item.classList.add("open");
        head.setAttribute("aria-expanded", "true");
      }
    });
  });

  // mobile bottom tab bar
  var tbs = Array.prototype.slice.call(document.querySelectorAll(".tb"));
  tbs.forEach(function (a) {
    a.addEventListener("click", function () {
      tbs.forEach(function (x) { x.classList.remove("on"); });
      a.classList.add("on");
    });
  });
  if ("IntersectionObserver" in window && tbs.length) {
    var sections = { top: "top", projects: "projects", problems: "problems", contact: "contact" };
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        tbs.forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-tab") === entry.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(sections).forEach(function (id) {
      var el = document.getElementById(sections[id]);
      if (el) spy.observe(el);
    });
  }

  // footer year
  var year = new Date().getFullYear();
  document.querySelectorAll(".year").forEach(function (el) { el.textContent = year; });
})();
