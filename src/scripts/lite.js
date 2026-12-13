// Decides between the full page and the lite page before anything paints.
//
// The lite page drops web fonts, animation and the moving circuit canvas. It turns on by itself
// when the visitor's browser asks to save data, reports a slow connection, or runs on a device
// with little memory or few CPU cores, and when the visitor asks for reduced motion or reduced
// data. A choice made with the "Lite page" button wins and is remembered on this device.
//
// What each signal covers: navigator.connection (saveData, effectiveType, downlink) and
// navigator.deviceMemory exist only in Chromium browsers; hardwareConcurrency and
// prefers-reduced-motion work everywhere; prefers-reduced-data is experimental. No browser says
// whether a connection is metered, so Data Saver is the closest sign.
(function () {
  "use strict";
  var KEY = "ferroeda-lite";
  var root = document.documentElement;
  var listeners = [];

  function stored() {
    try {
      var v = window.localStorage.getItem(KEY);
      return v === "on" ? true : v === "off" ? false : null;
    } catch (e) {
      return null;
    }
  }

  function media(q) {
    return !!(window.matchMedia && window.matchMedia(q).matches);
  }

  function detect() {
    var reasons = [];
    var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (c) {
      if (c.saveData) reasons.push("Data Saver is on");
      if (/(^|-)2g$|^3g$/.test(c.effectiveType || "")) reasons.push("slow connection");
      else if (typeof c.downlink === "number" && c.downlink > 0 && c.downlink < 1.5) reasons.push("low bandwidth");
    }
    if (navigator.deviceMemory && navigator.deviceMemory <= 2) reasons.push("low-memory device");
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) reasons.push("few CPU cores");
    if (media("(prefers-reduced-motion: reduce)")) reasons.push("reduce motion is set");
    if (media("(prefers-reduced-data: reduce)")) reasons.push("reduce data is set");
    return reasons;
  }

  var state = { reasons: detect(), choice: stored() };

  function isOn() {
    return state.choice === null ? state.reasons.length > 0 : state.choice;
  }

  function describe() {
    if (isOn()) {
      return state.choice === true ? "Lite page: you turned it on" : "Lite page on: " + state.reasons.join(", ");
    }
    return state.choice === false && state.reasons.length ? "Full page: you turned the lite page off" : "";
  }

  function apply() {
    root.classList.toggle("lite", isOn());
    for (var i = 0; i < listeners.length; i++) listeners[i](isOn());
  }

  function refresh() {
    state.reasons = detect();
    apply();
  }

  window.FerroLite = {
    isOn: isOn,
    describe: describe,
    onChange: function (fn) { listeners.push(fn); },
    set: function (on) {
      state.choice = on;
      try { window.localStorage.setItem(KEY, on ? "on" : "off"); } catch (e) { /* private mode */ }
      apply();
    }
  };

  apply();

  var conn = navigator.connection;
  if (conn && conn.addEventListener) conn.addEventListener("change", refresh);
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.addEventListener) mq.addEventListener("change", refresh);
  }
})();
