
(function () {
  "use strict";

  // LAST 20 ROLLS is SESSION-ONLY.
  // Nothing is read from or written to localStorage/sessionStorage.
  var COLORS = {
    red: "#ef4444",
    orange: "#f59e0b",
    yellow: "#facc15",
    green: "#3baa35",
    blue: "#3b5bea",
    purple: "#9c27b0"
  };
  var history = [];

  function getBox() {
    return document.getElementById("last20Rolls");
  }

  function cleanColors(colors) {
    if (!Array.isArray(colors)) return [];
    return colors.map(function (c) {
      c = String(c == null ? "" : c).trim().toLowerCase();
      return c === "gold" ? "yellow" : c;
    }).filter(function (c) {
      return Object.prototype.hasOwnProperty.call(COLORS, c);
    });
  }

  function render() {
    var box = getBox();
    if (!box || !window.historyBox) return;
    var body = document.createElement("div");
    window.historyBox.render(body, history.map(function (roll) {
      return {
        t: roll.t,
        results: roll.colors.map(function (c) { return c === "yellow" ? "gold" : c; })
      };
    }));
    var title = document.createElement("h2");
    title.className = "hb-title";
    title.textContent = "DEINE WÜRFEL STATISTIK";
    box.className = "last20-rolls hb-panel hb-inline";
    box.replaceChildren(title, body);
  }

  window.last20AddRoll = function (colors, code) {
    var cleaned = cleanColors(colors);
    if (!cleaned.length) {
      console.warn("LAST20: no valid colors received", colors);
      return false;
    }

    history.unshift({
      colors: cleaned.slice(),
      code: code == null ? "" : String(code),
      t: Date.now()
    });
    history = history.slice(0, 20);
    render();
    return true;
  };

  // Start empty on every page load. No persistence at all.
  function init() {
    history = [];
    // Remove any history written by older versions. This version never writes it.
    try { localStorage.removeItem("legitDiceLast20Rolls"); } catch (e) {}
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, {once:true});
  } else {
    init();
  }
})();
