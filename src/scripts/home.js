// Home page: moves the camera over the circuit canvas as the visitor scrolls.
//
// Each section names the stop it shows with data-stop="x,y,scale" (canvas coordinates) and the
// circuits to light up with data-focus. On the lite page the camera jumps from stop to stop with
// no easing, and the CSS turns the animations off.
(function () {
  "use strict";
  var camera = document.querySelector("[data-camera]");
  var sections = Array.prototype.slice.call(document.querySelectorAll("[data-stop]"));
  if (!camera || sections.length === 0) return;
  var circuits = Array.prototype.slice.call(document.querySelectorAll("[data-circuit]"));
  var lite = window.FerroLite || { isOn: function () { return false; }, onChange: function () {} };

  var stops = sections.map(function (s) {
    var p = (s.getAttribute("data-stop") || "").split(",").map(Number);
    var ok = p.length === 3 && p.every(function (n) { return isFinite(n); });
    return ok ? { x: p[0], y: p[1], s: p[2] } : { x: 1200, y: 900, s: 0.5 };
  });
  var focus = sections.map(function (s) { return (s.getAttribute("data-focus") || "").split(/\s+/); });
  var current = -1;
  var frame = 0;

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
    var vw = window.innerWidth;
    var vh = window.innerHeight;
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
    var narrow = vw < 760;
    var s = (a.s + (b.s - a.s) * t) * (narrow ? 0.7 : 1);
    var x = a.x + (b.x - a.x) * t;
    var y = a.y + (b.y - a.y) * t;
    var cx = narrow ? vw / 2 : vw * 0.66;
    camera.setAttribute("transform", "translate(" + (cx - x * s).toFixed(1) + " " + (vh / 2 - y * s).toFixed(1) + ") scale(" + s.toFixed(3) + ")");
    camera.style.transform = "translate(" + (cx - x * s).toFixed(1) + "px, " + (vh / 2 - y * s).toFixed(1) + "px) scale(" + s.toFixed(3) + ")";

    var sec = Math.round(f);
    if (sec !== current) {
      current = sec;
      var on = focus[sec] || [];
      circuits.forEach(function (c) {
        c.classList.toggle("on", on.indexOf(c.getAttribute("data-circuit")) >= 0);
      });
    }
  }

  function schedule() {
    if (!frame) frame = window.requestAnimationFrame(update);
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  lite.onChange(schedule);
  update();
})();
