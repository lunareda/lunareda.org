// Shared behaviour for every page: the "Lite page" button and the status line that says why
// the lite page is on. Works without this script too; the page is plain HTML underneath.
(function () {
  "use strict";
  var lite = window.LunarLite;
  if (!lite) return;

  var buttons = document.querySelectorAll("[data-lite-toggle]");
  var status = document.querySelector("[data-lite-status]");

  function render(on) {
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", on ? "true" : "false");
      var word = buttons[i].querySelector("[data-lite-word]");
      if (word) word.textContent = on ? "On" : "Off";
    }
    if (status) {
      var text = lite.describe();
      status.textContent = text;
      status.hidden = !text;
    }
  }

  for (var i = 0; i < buttons.length; i++) {
    buttons[i].hidden = false;
    buttons[i].addEventListener("click", function () { lite.set(!lite.isOn()); });
  }
  lite.onChange(render);
  render(lite.isOn());
})();

// Phone menu: below the breakpoint the links fold behind a button. Without this script the
// links stay in view, so the page works either way.
(function () {
  "use strict";
  var nav = document.querySelector("[data-nav]");
  var toggle = document.querySelector("[data-nav-toggle]");
  if (!nav || !toggle) return;
  nav.classList.add("has-menu");
  toggle.hidden = false;

  function set(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }
  toggle.addEventListener("click", function () { set(!nav.classList.contains("open")); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { set(false); toggle.focus(); }
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(".nav-links a")) set(false);
  });
  if (window.matchMedia) {
    var wide = window.matchMedia("(min-width: 761px)");
    var close = function () { if (wide.matches) set(false); };
    if (wide.addEventListener) wide.addEventListener("change", close);
  }
})();

// The light and dark mode button. theme.js has already picked the mode.
(function () {
  "use strict";
  var theme = window.LunarTheme;
  var button = document.querySelector("[data-theme-toggle]");
  if (!theme || !button) return;
  function render(light) {
    var name = light ? "Switch to dark mode" : "Switch to light mode";
    button.setAttribute("aria-label", name);
    button.title = name;
  }
  button.hidden = false;
  button.addEventListener("click", theme.toggle);
  theme.onChange(render);
  render(theme.isLight());
})();
