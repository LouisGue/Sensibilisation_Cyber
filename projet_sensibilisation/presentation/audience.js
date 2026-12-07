/* Vue audience : diapositives plein écran, pilotables depuis la vue présentateur. */
(function () {
  "use strict";

  var P = window.PRES, D = window.DECK;
  var stage = document.getElementById("stage");
  var screen = document.getElementById("screen");
  var black = document.getElementById("black");
  var N = D.slides.length;

  var state = { slide: 0, black: false };
  var current = null;
  var lastSent = 0, lastState = "";

  var sync = P.Sync(onMessage);
  P.fit(stage, screen);

  function readHash() {
    var m = /slide=(\d+)/.exec(location.hash);
    return m ? Math.max(0, Math.min(N - 1, +m[1] - 1)) : 0;
  }

  function sendVideo(st, force) {
    var now = Date.now();
    if (!force && st.state === lastState && now - lastSent < 250) return;
    lastSent = now;
    lastState = st.state;
    sync.send({ type: "video", slide: state.slide, status: st });
  }

  function show(i, silent) {
    i = Math.max(0, Math.min(N - 1, i));
    if (current && current.player) current.player.stop();
    state.slide = i;
    stage.innerHTML = "";
    current = P.renderSlide(i, {
      onStatus: function (st) { sendVideo(st, false); },
      onSelect: function () {}
    });
    current.el.classList.add("enter");
    stage.appendChild(current.el);
    history.replaceState(null, "", "#slide=" + (i + 1));
    if (!silent) sync.send({ type: "goto", slide: i });
    if (current.player) sendVideo(current.player.status(), true);
    else sync.send({ type: "video", slide: i, status: null });
  }

  function setBlack(on, silent) {
    state.black = on;
    black.classList.toggle("hidden", !on);
    if (!silent) sync.send({ type: "black", on: on });
  }

  function clipCmd(msg) {
    if (!current || !current.player || msg.slide !== state.slide) return;
    if (msg.clip && current.player.status().clip !== msg.clip) current.select(msg.clip);
    if (msg.action === "play") current.player.play();
    else if (msg.action === "pause") current.player.pause();
    else if (msg.action === "toggle") current.player.toggle();
    else if (msg.action === "restart") { current.player.stop(); current.player.play(); }
    else if (msg.action === "stop") current.player.stop();
  }

  function onMessage(msg) {
    if (msg.type === "goto") { if (msg.slide !== state.slide) show(msg.slide, true); }
    else if (msg.type === "black") setBlack(!!msg.on, true);
    else if (msg.type === "clip") clipCmd(msg);
    else if (msg.type === "hello") announce();
  }

  function announce() {
    sync.send({ type: "state", role: "audience", slide: state.slide, black: state.black });
    if (current && current.player) sendVideo(current.player.status(), true);
  }

  function fullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {});
    else document.exitFullscreen();
  }

  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (k === "ArrowRight" || k === "PageDown" || k === " " || k === "ArrowDown") { e.preventDefault(); show(state.slide + 1); }
    else if (k === "ArrowLeft" || k === "PageUp" || k === "ArrowUp") { e.preventDefault(); show(state.slide - 1); }
    else if (k === "Home") show(0);
    else if (k === "End") show(N - 1);
    else if (k === "f" || k === "F") fullscreen();
    else if (k === "b" || k === "B" || k === ".") setBlack(!state.black);
    else if (k === "Enter" && current && current.player) { e.preventDefault(); current.player.toggle(); }
    else if ((k === "1" || k === "2" || k === "3") && current && current.player) {
      var id = current.slide.clips[+k - 1];
      if (id) { current.select(id); current.player.play(); }
    }
  });

  setTimeout(function () { document.getElementById("hint").classList.add("gone"); }, 4000);
  setInterval(function () { sync.send({ type: "alive", role: "audience", slide: state.slide }); }, 2000);

  show(readHash(), true);
  sync.send({ type: "hello", role: "audience" });
  announce();
})();
