document.addEventListener("DOMContentLoaded", function() {
  'use strict';

  var html = document.documentElement,
    menuOpenIcon = document.querySelector(".icon__menu"),
    menuCloseIcon = document.querySelector(".nav__icon-close"),
    menuList = document.querySelector(".main-nav"),
    toggleTheme = document.querySelector(".toggle-theme-js"),
    btnScrollToTop = document.querySelector(".top"),
    clock = document.querySelector("[data-clock]");


  /* =======================================================
  // Menu (mobile dropdown window)
  ======================================================= */
  function menuOpen() {
    if (!menuList) return;
    menuList.classList.add("is-open");
    if (menuOpenIcon) menuOpenIcon.setAttribute("aria-expanded", "true");
    var first = menuList.querySelector(".nav__link");
    if (first) first.focus();
  }

  function menuClose(returnFocus) {
    if (!menuList || !menuList.classList.contains("is-open")) return;
    menuList.classList.remove("is-open");
    if (menuOpenIcon) {
      menuOpenIcon.setAttribute("aria-expanded", "false");
      if (returnFocus) menuOpenIcon.focus();
    }
  }

  if (menuOpenIcon) {
    menuOpenIcon.addEventListener("click", function (e) {
      e.stopPropagation();
      if (menuList && menuList.classList.contains("is-open")) menuClose(false);
      else menuOpen();
    });
  }

  if (menuCloseIcon) {
    menuCloseIcon.addEventListener("click", function () { menuClose(true); });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") menuClose(true);
  });

  document.addEventListener("click", function (e) {
    if (menuList && menuList.classList.contains("is-open") && !menuList.contains(e.target)) menuClose(false);
  });


  /* =======================================================
  // Theme Switcher
  ======================================================= */
  function darkMode() {
    if (html.hasAttribute("dark")) {
      html.classList.remove("dark-mode");
      html.removeAttribute("dark");
      localStorage.removeItem("theme");
    } else {
      html.classList.add("dark-mode");
      html.setAttribute("dark", "");
      localStorage.setItem("theme", "dark");
    }
  }

  var disableTransition;
  function stopAnimation() {
    document.body.classList.add("disable-animation");
    clearTimeout(disableTransition);
    disableTransition = setTimeout(function () {
      document.body.classList.remove("disable-animation");
    }, 100);
  }

  if (toggleTheme) {
    toggleTheme.addEventListener("click", function () {
      stopAnimation();
      darkMode();
    });
  }


  /* =======================
  // Menu bar clock
  ======================= */
  if (clock) {
    var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      clockDate = clock.querySelector("[data-clock-date]") || clock,
      clockTime = clock.querySelector("[data-clock-time]") || clock;
    var tick = function () {
      var now = new Date(),
        h = now.getHours(),
        m = now.getMinutes(),
        ampm = h < 12 ? "AM" : "PM";
      h = h % 12 || 12;
      clockDate.textContent = DAYS[now.getDay()] + " " + MONTHS[now.getMonth()] + " " + now.getDate();
      clockTime.textContent = h + ":" + (m < 10 ? "0" : "") + m + " " + ampm;
      clock.setAttribute("datetime", now.toISOString());
    };
    tick();
    setInterval(tick, 30000);
  }


  /* =======================
  // Responsive Videos
  ======================= */
  if (typeof reframe === "function") {
    reframe(".post__content iframe:not(.reframe-off), .page__content iframe:not(.reframe-off), .project-content iframe:not(.reframe-off)");
  }


  /* =======================
  // LazyLoad Images
  ======================= */
  if (typeof LazyLoad === "function") {
    new LazyLoad({ elements_selector: ".lazy" });
  }


  /* =======================
  // Zoom Image
  ======================= */
  var proseImgs = ".page__content img, .post__content img, .project-content img",
    imageLink = document.querySelectorAll(".page__content a img, .post__content a img, .project-content a img");

  for (var i = 0; i < imageLink.length; i++) {
    imageLink[i].parentNode.classList.add("image-link");
    imageLink[i].classList.add("no-lightense");
  }

  if (document.querySelector(proseImgs) && typeof Lightense === "function") {
    Lightense(".page__content img:not(.no-lightense), .post__content img:not(.no-lightense), .project-content img:not(.no-lightense)", {
      padding: 60,
      offset: 30
    });
  }


  /* =================================
  // Smooth scroll to in-page anchors
  ================================= */
  document.querySelectorAll(".tag__link, .top__link").forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var target = document.querySelector(this.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
    });
  });


  /* =======================
  // Scroll Top Button
  ======================= */
  if (btnScrollToTop) {
    btnScrollToTop.addEventListener("click", function () {
      if (window.scrollY !== 0) {
        window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
      }
    });
  }

});
