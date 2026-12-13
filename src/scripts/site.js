// Shared behaviour for every page: the "Lite page" button and the status line that says why
// the lite page is on. Works without this script too; the page is plain HTML underneath.
(function () {
  "use strict";
  var lite = window.FerroLite;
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
