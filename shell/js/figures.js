/* Physics 3.0: the figures that the reader can move.
   Each figure is in the page as a static SVG, computed by phb site gen (site/gen.py in tamnd/physics3-agent), so it still teaches with JavaScript off. This file draws the same figures with the same rules when the reader moves them. Keep the two in step. */
(function () {
  "use strict";

  var VI = document.documentElement.lang === "vi";

  // A number with a fixed count of decimals and the decimal mark of the page.
  function num(x, digits) {
    var s = x.toFixed(digits);
    return VI ? s.replace(".", ",") : s;
  }

  function f2(x) { return x.toFixed(2); }

  /* ------------------------------------------------------------ Figure 1 */

  // The orbit of a planet launched at r0 with the speed k v_c, at a right angle to the line to the Sun. With GM = 1 and r0 = 1 the orbit is r(theta) = k^2 / (1 + (k^2 - 1) cos theta).
  var OSX = 210, OSY = 120, OU = 40, OSTEPS = 360, OMAX = 12;

  var ORBIT_SAY = VI
    ? { circle: "Một đường tròn: tốc độ bằng tốc độ của quỹ đạo tròn.", closed: "Một elip khép kín: hành tinh quay lại sau mỗi chu kỳ.", open: "Một quỹ đạo hở: hành tinh thoát ra xa và không quay lại." }
    : { circle: "A circle: the speed is the speed of the circular orbit.", closed: "A closed ellipse: the planet comes back each period.", open: "An open orbit: the planet escapes and does not come back." };

  function orbitPath(k) {
    var k2 = k * k, out = [], pen = false;
    for (var i = 0; i <= OSTEPS; i++) {
      var t = 2 * Math.PI * i / OSTEPS;
      var d = 1 + (k2 - 1) * Math.cos(t);
      var r = d > 1e-9 ? k2 / d : Infinity;
      if (r > OMAX) { pen = false; continue; }
      out.push((pen ? "L" : "M") + f2(OSX + r * Math.cos(t) * OU) + "," + f2(OSY - r * Math.sin(t) * OU));
      pen = true;
    }
    return out.join(" ");
  }

  function orbitArrow(k) {
    var x = OSX + OU, y0 = OSY, y1 = OSY - 34 * k, head = 6;
    return '<line class="vel" x1="' + f2(x) + '" y1="' + f2(y0) + '" x2="' + f2(x) + '" y2="' + f2(y1 + head) + '"/>' +
      '<polygon class="vel head" points="' + f2(x) + "," + f2(y1) + " " + f2(x - 3.5) + "," + f2(y1 + head + 1) + " " +
      f2(x + 3.5) + "," + f2(y1 + head + 1) + '"/>';
  }

  function orbit(fig) {
    var draw = fig.querySelector("svg .draw");
    var input = fig.querySelector("input[type=range]");
    var readout = fig.querySelector(".readout");
    var v = readout.querySelectorAll(".ro-v");
    var start = input.value;

    function render() {
      var k100 = Number(input.value), k = k100 / 100, k2 = k * k, e = Math.abs(k2 - 1);
      var a = k2 < 2 ? 1 / (2 - k2) : null;
      var T = a === null ? null : Math.pow(a, 1.5);
      draw.innerHTML = '<path class="path" d="' + orbitPath(k) + '"/>' + orbitArrow(k);
      v[0].textContent = num(k, 2);
      v[1].textContent = num(e, 2);
      v[2].textContent = a === null ? "∞" : num(a, 2);
      v[3].textContent = T === null ? "∞" : num(T, 2);
      var say = ORBIT_SAY[e < 1e-9 ? "circle" : a !== null ? "closed" : "open"];
      readout.querySelector(".ro-say").textContent = say;
      input.setAttribute("aria-valuetext", num(k, 2) + " v/v_c. " + say);
    }

    input.addEventListener("input", render);
    var reset = fig.querySelector(".fig-reset");
    if (reset) reset.addEventListener("click", function () { input.value = start; render(); });
    fig.querySelector(".fig-controls").hidden = false;
    var help = fig.querySelector(".fig-help");
    if (help) help.hidden = false;
    fig.classList.add("live");
    render();
  }

  /* ------------------------------------------------------------ Figure 2 */

  // A ball thrown at PV m/s at the angle theta, with no air drag.
  var PV = 20, PG = 9.81, PX0 = 34, PY0 = 172, PS = 6, PSTEPS = 60;

  function projectilePath(deg) {
    var th = deg * Math.PI / 180, tf = 2 * PV * Math.sin(th) / PG, pts = [];
    for (var i = 0; i <= PSTEPS; i++) {
      var t = tf * i / PSTEPS;
      var x = PV * t * Math.cos(th);
      var y = Math.max(0, PV * t * Math.sin(th) - PG * t * t / 2);
      pts.push(f2(PX0 + x * PS) + "," + f2(PY0 - y * PS));
    }
    return pts.join(" ");
  }

  function projectile(fig) {
    var draw = fig.querySelector("svg .draw");
    var input = fig.querySelector("input[type=range]");
    var readout = fig.querySelector(".readout");
    var v = readout.querySelectorAll(".ro-v");

    function render() {
      var deg = Number(input.value), th = deg * Math.PI / 180, out = [];
      if (deg !== 45) out.push('<polyline class="alt" points="' + projectilePath(90 - deg) + '"/>');
      out.push('<polyline class="path" points="' + projectilePath(deg) + '"/>');
      out.push('<line class="vel" x1="' + PX0 + '" y1="' + PY0 + '" x2="' + f2(PX0 + 30 * Math.cos(th)) + '" y2="' + f2(PY0 - 30 * Math.sin(th)) + '"/>');
      draw.innerHTML = out.join("");
      var R = PV * PV * Math.sin(2 * th) / PG, H = Math.pow(PV * Math.sin(th), 2) / (2 * PG), t = 2 * PV * Math.sin(th) / PG;
      v[0].textContent = String(deg);
      v[1].textContent = num(R, 1);
      v[2].textContent = num(H, 1);
      v[3].textContent = num(t, 2);
      var say = deg === 45
        ? (VI ? "Góc 45° cho tầm xa lớn nhất." : "45° gives the longest range.")
        : (VI ? "Góc " + (90 - deg) + "° cho cùng tầm xa." : "The angle " + (90 - deg) + "° gives the same range.");
      readout.querySelector(".ro-say").textContent = say;
      input.setAttribute("aria-valuetext", deg + "°, R " + num(R, 1) + " m. " + say);
    }

    input.addEventListener("input", render);
    fig.querySelector(".fig-controls").hidden = false;
    fig.classList.add("live");
    render();
  }

  function init() {
    var o = document.querySelector("[data-figure=orbit]");
    if (o) orbit(o);
    var p = document.querySelector("[data-figure=projectile]");
    if (p) projectile(p);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
