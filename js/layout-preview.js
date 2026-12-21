/* Layout preview switcher (temporary): stacked | icons | dock.
   The choice lives on <html data-layout> and in localStorage ("site-layout"),
   so it carries across pages. See the preview script in _includes/head.html. */
(function () {
  'use strict';

  var html = document.documentElement;
  var picks = document.querySelectorAll("[data-layout-pick]");
  if (!picks.length) return;

  function sync() {
    var cur = html.getAttribute("data-layout");
    for (var i = 0; i < picks.length; i++) {
      picks[i].setAttribute("aria-pressed", picks[i].getAttribute("data-layout-pick") === cur ? "true" : "false");
    }
  }

  for (var i = 0; i < picks.length; i++) {
    picks[i].addEventListener("click", function () {
      var v = this.getAttribute("data-layout-pick");
      html.setAttribute("data-layout", v);
      try { localStorage.setItem("site-layout", v); } catch (e) {}
      // Close the mobile menu if it was open in the other layout.
      var nav = document.querySelector(".main-nav.is-open");
      if (nav) nav.classList.remove("is-open");
      sync();
    });
  }
  sync();
})();
