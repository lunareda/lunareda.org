// Home page: moves the camera over the circuit canvas as the visitor scrolls, and picks the size
// of the FerroSchem screenshots on it.
//
// Each section names the part of the canvas it shows with data-box="left,top,right,bottom" (canvas
// coordinates) and the circuits to light up with data-focus. The camera fits that box into the
// space the section's panel leaves free, so a drawing never sits under the words. On the lite page
// the camera jumps from stop to stop with no easing, and the CSS turns the animations off.
(function () {
  "use strict";
  var MARGIN = 24;
  var MAX_SCALE = 1.15;
  var camera = document.querySelector("[data-camera]");
  var stage = document.querySelector(".stage");
  var nav = document.querySelector(".nav");
  var sections = Array.prototype.slice.call(document.querySelectorAll("[data-box]"));
  if (!camera || sections.length === 0) return;
  var circuits = Array.prototype.slice.call(document.querySelectorAll("[data-circuit]"));
  var shots = Array.prototype.slice.call(document.querySelectorAll("image[data-full]"));
  var lite = window.FerroLite || { isOn: function () { return false; }, onChange: function () {} };

  var boxes = sections.map(function (s) {
    var b = (s.getAttribute("data-box") || "").split(",").map(Number);
    var ok = b.length === 4 && b.every(isFinite) && b[2] > b[0] && b[3] > b[1];
    return ok ? b : [230, 300, 2400, 1550];
  });
  var stops = [];
  var focus = sections.map(function (s) { return (s.getAttribute("data-focus") || "").split(/\s+/).filter(Boolean); });
  var current = -1;
  var frame = 0;

  // Where the camera rests for each section: canvas point x,y shown at screen point cx,cy.
  function measure() {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var top = (nav ? nav.offsetHeight : 0) + MARGIN;
    stops = sections.map(function (section, i) {
      var b = boxes[i];
      var panel = section.querySelector(".panel");
      var left = MARGIN;
      var bottom = vh - MARGIN;
      if (vw > 860) left = panel.offsetLeft + panel.offsetWidth + MARGIN;
      else bottom = Math.max(top + 120, vh - panel.offsetHeight - 2 * MARGIN);
      var right = vw - MARGIN;
      var s = Math.min((right - left) / (b[2] - b[0]), (bottom - top) / (b[3] - b[1]), MAX_SCALE);
      return { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, s: s, cx: (left + right) / 2, cy: (top + bottom) / 2 };
    });
  }

  function position() {
    // f is the section index plus how far the page has scrolled into it, from 0 to 1.
    var y = window.scrollY || window.pageYOffset || 0;
    var f = 0;
    for (var i = 0; i < sections.length; i++) {
      var top = sections[i].offsetTop;
      var next = i + 1 < sections.length ? sections[i + 1].offsetTop : top + sections[i].offsetHeight;
      if (y >= top) f = i + Math.min(1, (y - top) / Math.max(1, next - top));
    }
    return Math.min(f, sections.length - 1);
  }

  function update() {
    frame = 0;
    var f = position();
    var a, b, t;
    if (lite.isOn()) {
      a = b = stops[Math.round(f)];
      t = 0;
    } else {
      var i = Math.min(stops.length - 2, Math.floor(f));
      if (i < 0) i = 0;
      a = stops[i];
      b = stops[Math.min(stops.length - 1, i + 1)];
      t = f - i;
      t = t * t * (3 - 2 * t);
    }
    var mix = function (k) { return a[k] + (b[k] - a[k]) * t; };
    var s = mix("s");
    var tx = (mix("cx") - mix("x") * s).toFixed(1);
    var ty = (mix("cy") - mix("y") * s).toFixed(1);
    camera.style.transform = "translate(" + tx + "px, " + ty + "px) scale(" + s.toFixed(3) + ")";

    var sec = Math.round(f);
    if (sec !== current) {
      current = sec;
      var on = focus[sec] || [];
      if (stage) stage.classList.toggle("quiet", on.length === 0);
      circuits.forEach(function (c) {
        c.classList.toggle("on", on.indexOf(c.getAttribute("data-circuit")) >= 0);
      });
    }
  }

  function schedule() {
    if (!frame) frame = window.requestAnimationFrame(update);
  }

  window.addEventListener("scroll", schedule, { passive: true });
  function refit() {
    measure();
    schedule();
  }

  // The screenshots start as small copies; the full page swaps in the sharp ones.
  function pickShots() {
    var on = lite.isOn();
    shots.forEach(function (img) {
      var want = img.getAttribute(on ? "data-lite" : "data-full");
      if (want && img.getAttribute("href") !== want) img.setAttribute("href", want);
    });
  }

  window.addEventListener("resize", refit);
  lite.onChange(refit);
  lite.onChange(pickShots);
  // Panels change height when the web fonts arrive.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
  measure();
  update();
  pickShots();
})();
