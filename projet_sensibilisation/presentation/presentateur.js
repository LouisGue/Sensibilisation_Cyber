/* Vue présentateur : pitch, aperçus, chronomètre, état des vidéos et télécommande. */
(function () {
  "use strict";

  var P = window.PRES, D = window.DECK;
  var N = D.slides.length;
  var $ = function (id) { return document.getElementById(id); };

  var state = { slide: 0, black: false };
  var audienceSeen = 0;
  var video = null;            // dernier état vidéo reçu de la vue audience
  var audienceWin = null;

  var durations = D.slides.map(function (s) { return s.duration || 30; });
  var total = durations.reduce(function (a, b) { return a + b; }, 0);
  var plannedStart = [];
  durations.reduce(function (acc, d, i) { plannedStart[i] = acc; return acc + d; }, 0);

  var timer = { running: false, base: 0, since: 0, slideSince: Date.now(), slideBase: 0 };
  function elapsed() { return timer.base + (timer.running ? (Date.now() - timer.since) / 1000 : 0); }
  function slideElapsed() { return timer.slideBase + (timer.running ? (Date.now() - timer.slideSince) / 1000 : 0); }

  var sync = P.Sync(onMessage);

  /* ----- Aperçus ----- */
  var curBox = $("p-current"), nextBox = $("p-next");
  var curStage = curBox.querySelector(".stage"), nextStage = nextBox.querySelector(".stage");
  P.fit(curStage, curBox);
  P.fit(nextStage, nextBox);
  var currentApi = null;

  function renderPreviews() {
    curStage.innerHTML = "";
    currentApi = P.renderSlide(state.slide, { preview: true });
    curStage.appendChild(currentApi.el);
    nextStage.innerHTML = "";
    if (state.slide + 1 < N) {
      nextStage.appendChild(P.renderSlide(state.slide + 1, { preview: true }).el);
      nextBox.classList.remove("empty");
    } else {
      nextBox.classList.add("empty");
      nextStage.innerHTML = '<div class="end-msg">Fin de la présentation</div>';
    }
  }

  /* ----- Pitch ----- */
  /* Le texte du pitch est toujours visible en entier : la taille de police est
     calculée pour remplir le panneau sans jamais devoir faire défiler. */
  function applyFont() {
    var box = $("p-notes");
    if (!box.clientHeight) return;
    var lo = 10, hi = 64;
    while (hi - lo > 0.5) {
      var mid = (lo + hi) / 2;
      box.style.fontSize = mid + "px";
      if (box.scrollHeight <= box.clientHeight && box.scrollWidth <= box.clientWidth) lo = mid; else hi = mid;
    }
    box.style.fontSize = Math.floor(lo) + "px";
  }
  if (window.ResizeObserver) new ResizeObserver(applyFont).observe($("p-notes"));
  window.addEventListener("resize", applyFont);

  function renderNotes() {
    var s = D.slides[state.slide];
    $("p-notes").innerHTML = '<h3>' + P.esc(s.title.replace(/\n/g, " ")) + "</h3><p>" + P.fmt(s.notes || "") + "</p>";
    // Les repères « Lancer l'extrait N » deviennent des boutons qui lancent l'extrait sur la vue audience.
    $("p-notes").querySelectorAll(".cue").forEach(function (cue) {
      var m = /extrait\s+(\d+)/i.exec(cue.textContent);
      var id = m && s.clips ? s.clips[+m[1] - 1] : null;
      if (!id) return;
      var b = P.el("button", "cue cue-btn", P.esc(cue.textContent));
      b.type = "button";
      b.setAttribute("data-clip", id);
      b.title = "Lancer l'extrait sur la vue audience";
      b.onclick = function () { clipCmd(id, "play"); };
      cue.replaceWith(b);
    });
    applyFont();
  }

  /* ----- Bandeau des diapositives ----- */
  function renderStrip() {
    var strip = $("p-strip");
    strip.innerHTML = "";
    D.slides.forEach(function (s, i) {
      var b = P.el("button", "dot" + (i < state.slide ? " done" : "") + (i === state.slide ? " on" : ""), String(i + 1));
      b.type = "button";
      b.title = s.title.replace(/\n/g, " ") + " (" + P.mmss(durations[i]) + ")";
      b.style.flexGrow = durations[i];
      b.onclick = function () { go(i); };
      strip.appendChild(b);
    });
    $("p-count").textContent = "Diapositive " + (state.slide + 1) + " / " + N + " · " + D.slides[state.slide].title.replace(/\n/g, " ");
  }

  /* ----- Panneau vidéo ----- */
  function renderVideoPanel() {
    var s = D.slides[state.slide];
    var box = $("p-video");
    box.classList.toggle("empty", s.layout !== "demo");
    if (s.layout !== "demo") {
      box.innerHTML = '<div class="p-label">Vidéo</div><div class="v-none">Pas d\'extrait vidéo sur cette diapositive.</div>';
      return;
    }
    var html = '<div class="p-label">Extraits vidéo <small>(touches 1, 2 · Entrée : pause)</small></div><div class="v-clips">';
    s.clips.forEach(function (id, i) {
      var c = D.clips[id];
      html += '<div class="v-clip" data-clip="' + id + '"><div class="v-name"><span class="chip-n">' + (i + 1) + "</span><strong>" + P.esc(c.title) +
        "</strong> <small>" + P.clipLength(c) + ' s</small></div><div class="v-btns">' +
        '<button type="button" class="btn small accent" data-act="play">Lancer</button>' +
        '<button type="button" class="btn small" data-act="pause">Pause</button>' +
        '<button type="button" class="btn small" data-act="restart">Rejouer</button></div></div>';
    });
    html += '</div><div class="v-status"><span id="v-state" class="v-state">En attente</span><span id="v-time"></span></div>' +
      '<div class="t-bar"><div id="v-bar"></div></div><div id="v-note" class="v-note"></div>';
    box.innerHTML = html;
    box.querySelectorAll(".v-clip").forEach(function (row) {
      row.querySelectorAll("button").forEach(function (b) {
        b.onclick = function () { clipCmd(row.getAttribute("data-clip"), b.getAttribute("data-act")); };
      });
    });
    updateVideo();
  }

  function clipCmd(id, action) {
    sync.send({ type: "clip", slide: state.slide, clip: id, action: action });
    if (audienceSeen === 0) flashLink();
  }

  var STATES = { idle: "Prêt", playing: "Lecture", hold: "Arrêt sur image", paused: "En pause", ended: "Terminé" };
  function updateVideo() {
    var st = $("v-state");
    if (!st) return;
    var v = video && video.slide === state.slide && video.status && video.status.clip ? video.status : null;
    document.querySelectorAll(".v-clip").forEach(function (r) {
      r.classList.toggle("on", !!v && r.getAttribute("data-clip") === v.clip);
    });
    document.querySelectorAll(".cue-btn").forEach(function (b) {
      b.classList.toggle("on", !!v && b.getAttribute("data-clip") === v.clip && v.state !== "ended");
    });
    if (!v) { st.textContent = audienceSeen ? "Prêt" : "Vue audience non connectée"; st.className = "v-state"; $("v-time").textContent = ""; $("v-bar").style.width = "0"; $("v-note").textContent = ""; return; }
    st.textContent = (STATES[v.state] || v.state) + " · " + D.clips[v.clip].title;
    st.className = "v-state s-" + v.state;
    var len = v.end - v.start;
    var pos = Math.max(0, Math.min(len, v.t - v.start));
    $("v-time").textContent = P.mmss(pos) + " / " + P.mmss(len) + " (vidéo " + P.mmss(v.t) + ")";
    $("v-bar").style.width = (pos / len) * 100 + "%";
    $("v-note").textContent = v.note ? "Annotation : " + v.note : "";
  }

  /* ----- Navigation ----- */
  function go(i, silent) {
    i = Math.max(0, Math.min(N - 1, i));
    if (i === state.slide && !silent) { return; }
    if (!timer.running && !silent && timer.base === 0 && i > 0) startTimer();
    state.slide = i;
    timer.slideBase = 0;
    timer.slideSince = Date.now();
    renderPreviews();
    renderNotes();
    renderStrip();
    renderVideoPanel();
    tick();
    if (!silent) sync.send({ type: "goto", slide: i });
  }

  function setBlack(on, silent) {
    state.black = on;
    $("btn-black").classList.toggle("on", on);
    $("btn-black").textContent = on ? "Rallumer l'écran (B)" : "Écran noir (B)";
    curBox.classList.toggle("blacked", on);
    if (!silent) sync.send({ type: "black", on: on });
  }

  /* ----- Chronomètre ----- */
  function startTimer() {
    timer.running = true;
    timer.since = Date.now();
    timer.slideSince = Date.now();
    $("t-toggle").textContent = "Pause";
  }
  function pauseTimer() {
    timer.base = elapsed();
    timer.slideBase = slideElapsed();
    timer.running = false;
    $("t-toggle").textContent = "Reprendre";
  }
  $("t-toggle").onclick = function () { if (timer.running) pauseTimer(); else startTimer(); };
  $("t-reset").onclick = function () {
    timer = { running: false, base: 0, since: 0, slideSince: Date.now(), slideBase: 0 };
    $("t-toggle").textContent = "Démarrer";
    tick();
  };

  function tick() {
    var e = elapsed(), se = slideElapsed(), d = durations[state.slide];
    $("t-elapsed").textContent = P.mmss(e);
    $("t-target").textContent = P.mmss(total);
    $("t-left").textContent = P.mmss(total - e);
    $("t-elapsed").classList.toggle("over", e > total);
    $("t-slide").textContent = P.mmss(se);
    $("t-slide-target").textContent = P.mmss(d);
    var bar = $("t-slide-bar");
    bar.style.width = Math.min(100, (se / d) * 100) + "%";
    bar.className = se > d ? "over" : se > d * 0.8 ? "warn" : "";
    var start = plannedStart[state.slide], end = start + d;
    var delta = $("t-delta");
    if (!timer.running && e === 0) { delta.textContent = "Chronomètre arrêté"; delta.className = "t-delta idle"; }
    else if (e > end + 5) { delta.textContent = "Retard : " + P.mmss(e - end); delta.className = "t-delta late"; }
    else if (e < start - 5) { delta.textContent = "Avance : " + P.mmss(start - e); delta.className = "t-delta early"; }
    else { delta.textContent = "Dans les temps"; delta.className = "t-delta ok"; }
    var now = new Date();
    $("p-clock").textContent = ("0" + now.getHours()).slice(-2) + ":" + ("0" + now.getMinutes()).slice(-2);
    var linked = Date.now() - audienceSeen < 5000;
    var link = $("p-link");
    link.textContent = linked ? "Vue audience connectée" : "Vue audience non connectée";
    link.className = "p-link " + (linked ? "on" : "off");
  }
  setInterval(tick, 250);

  function flashLink() {
    var l = $("p-link");
    l.classList.add("flash");
    setTimeout(function () { l.classList.remove("flash"); }, 1200);
  }

  /* ----- Messages ----- */
  function onMessage(msg) {
    if (msg.role === "audience" || msg.type === "video") audienceSeen = Date.now();
    if (msg.type === "goto" && msg.slide !== state.slide) go(msg.slide, true);
    else if (msg.type === "state") {
      if (msg.slide !== state.slide) { sync.send({ type: "goto", slide: state.slide }); }
      if (!!msg.black !== state.black) sync.send({ type: "black", on: state.black });
    }
    else if (msg.type === "hello") { sync.send({ type: "goto", slide: state.slide }); sync.send({ type: "black", on: state.black }); }
    else if (msg.type === "black") setBlack(!!msg.on, true);
    else if (msg.type === "video") { video = { slide: msg.slide, status: msg.status }; updateVideo(); }
  }

  /* ----- Boutons et clavier ----- */
  $("btn-prev").onclick = function () { go(state.slide - 1); };
  $("btn-next").onclick = function () { go(state.slide + 1); };
  $("btn-black").onclick = function () { setBlack(!state.black); };
  $("btn-full").onclick = fullscreen;
  $("btn-open").onclick = function () {
    audienceWin = window.open("audience.html#slide=" + (state.slide + 1), "derijke-audience", "popup,width=1280,height=720");
    if (!audienceWin) alert("La fenêtre a été bloquée par le navigateur. Ouvrez audience.html dans un nouvel onglet ou autorisez les fenêtres pop-up.");
  };

  function fullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {});
    else document.exitFullscreen();
  }

  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key, s = D.slides[state.slide];
    if (k === "ArrowRight" || k === "PageDown" || k === " " || k === "ArrowDown") { e.preventDefault(); go(state.slide + 1); }
    else if (k === "ArrowLeft" || k === "PageUp" || k === "ArrowUp") { e.preventDefault(); go(state.slide - 1); }
    else if (k === "Home") go(0);
    else if (k === "End") go(N - 1);
    else if (k === "f" || k === "F") fullscreen();
    else if (k === "b" || k === "B" || k === ".") setBlack(!state.black);
    else if (s.layout === "demo" && k === "Enter") {
      e.preventDefault();
      var id = video && video.slide === state.slide && video.status ? video.status.clip : s.clips[0];
      clipCmd(id, "toggle");
    }
    else if (s.layout === "demo" && (k === "1" || k === "2" || k === "3") && s.clips[+k - 1]) clipCmd(s.clips[+k - 1], "restart");
  });

  applyFont();
  go(0, true);
  sync.send({ type: "hello", role: "presenter" });
})();
