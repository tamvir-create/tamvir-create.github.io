(function () {
  // mobile menu
  var menu = document.querySelector(".menu");
  var nav = document.getElementById("nav");
  if (menu && nav) {
    menu.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menu.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        menu.setAttribute("aria-expanded", "false");
      }
    });
  }

  // highlight the nav link of the section on screen
  var links = Array.prototype.slice.call(document.querySelectorAll("#nav a[href^='#']"));
  if ("IntersectionObserver" in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle("on", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    links.forEach(function (a) {
      var target = document.querySelector(a.getAttribute("href"));
      if (target) seen.observe(target);
    });
  }

  // click a screenshot to view it large; click, tap or press Esc to close
  var viewer = document.getElementById("viewer");
  var big = viewer ? viewer.querySelector("img") : null;
  function close() { if (viewer) viewer.classList.remove("open"); }
  document.querySelectorAll(".shot").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var img = btn.querySelector("img");
      if (!img || !viewer) return;
      big.src = img.src;
      big.alt = img.alt;
      viewer.classList.add("open");
    });
  });
  if (viewer) viewer.addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
