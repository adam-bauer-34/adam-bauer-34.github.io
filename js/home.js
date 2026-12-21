/* Home page: layout preview switcher + cascade click-to-front. */
(function () {
  'use strict';

  var home = document.getElementById("home");
  if (!home) return;

  /* ---------- Layout switcher ---------- */
  var KEY = "home-layout";
  var picks = document.querySelectorAll("[data-home-pick]");

  function syncButtons() {
    var cur = home.getAttribute("data-home");
    for (var i = 0; i < picks.length; i++) {
      picks[i].setAttribute("aria-pressed", picks[i].getAttribute("data-home-pick") === cur ? "true" : "false");
    }
  }

  function setLayout(v) {
    home.setAttribute("data-home", v);
    try { localStorage.setItem(KEY, v); } catch (e) {}
    var url = new URL(window.location.href);
    url.searchParams.set("home", v);
    history.replaceState(null, "", url);
    syncButtons();
  }

  for (var i = 0; i < picks.length; i++) {
    picks[i].addEventListener("click", function () {
      setLayout(this.getAttribute("data-home-pick"));
    });
  }
  syncButtons();

  /* ---------- Cascade: bring a window to the front ---------- */
  var desk = home.querySelector("[data-cascade]");
  if (!desk) return;

  var wins = desk.querySelectorAll(":scope > .win");
  var top = 10;

  function focusWin(win) {
    if (win.classList.contains("is-front")) return;
    win.style.zIndex = ++top;
    for (var j = 0; j < wins.length; j++) {
      var on = wins[j] === win;
      wins[j].classList.toggle("is-front", on);
      wins[j].classList.toggle("is-inactive", !on);
    }
  }

  for (var k = 0; k < wins.length; k++) {
    wins[k].addEventListener("mousedown", function () { focusWin(this); });
    wins[k].addEventListener("focusin", function () { focusWin(this); });
  }
})();
