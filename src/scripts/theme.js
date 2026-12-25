// Picks the dark or the light mode before anything paints. It follows the device's setting until
// the visitor uses the button in the header; that choice is remembered on this device.
(function () {
  "use strict";
  var KEY = "ferromicro-theme";
  var root = document.documentElement;
  var device = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;
  var listeners = [];
  var choice = null;
  try { choice = window.localStorage.getItem(KEY); } catch (e) { /* private mode */ }

  function isLight() {
    return choice === "light" || (choice !== "dark" && !!(device && device.matches));
  }
  function apply() {
    var light = isLight();
    root.classList.toggle("light", light);
    var bar = document.querySelector('meta[name="theme-color"]');
    if (bar) bar.setAttribute("content", light ? "#f8f8f6" : "#1b1d1f");
    for (var i = 0; i < listeners.length; i++) listeners[i](light);
  }
  window.FerroTheme = {
    isLight: isLight,
    onChange: function (fn) { listeners.push(fn); },
    toggle: function () {
      choice = isLight() ? "dark" : "light";
      try { window.localStorage.setItem(KEY, choice); } catch (e) { /* private mode */ }
      apply();
    }
  };
  apply();
  if (device && device.addEventListener) device.addEventListener("change", apply);
})();
