// Download page: marks the card for the visitor's own system and moves it first.
// Guesses only; every download stays one click away whatever the guess.
(function () {
  "use strict";
  var ua = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent || "";
  var p = /win/i.test(ua) ? "windows" : /mac/i.test(ua) ? "mac" : /linux|x11/i.test(ua) && !/android/i.test(navigator.userAgent) ? "linux" : "";
  if (!p) return;
  var card = document.querySelector('[data-platform="' + p + '"]');
  if (!card) return;
  card.classList.add("recommended");
  var badge = card.querySelector("[data-badge]");
  if (badge) badge.hidden = false;
  card.parentNode.insertBefore(card, card.parentNode.firstChild);
})();
