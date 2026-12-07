/*
 * Moteur commun aux deux vues : rendu des diapositives, lecteur d'extraits vidéo, synchronisation.
 * Le contenu est dans slides.js.
 */
(function () {
  "use strict";

  var P = (window.PRES = {});
  var D = window.DECK;

  /* ---------- Texte ---------- */

  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(t) {
    return esc(t)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\(\((.+?)\)\)/g, '<span class="cue">$1</span>')
      .replace(/\{\{(.+?)\}\}/g, '<span class="during">$1</span>')
      .replace(/\[([^\]]+)\]/g, '<span class="ph">[$1]</span>')
      .replace(/\n/g, "<br>");
  }
  P.esc = esc;
  P.fmt = fmt;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  P.el = el;

  P.mmss = function (s) {
    var neg = s < 0;
    s = Math.abs(Math.round(s));
    var m = Math.floor(s / 60), r = s % 60;
    return (neg ? "-" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  };

  /* ---------- Synchronisation entre fenêtres ---------- */
  /* BroadcastChannel, doublé par l'évènement « storage » de localStorage
     (utile quand BroadcastChannel n'est pas disponible en file://). */

  P.Sync = function (onMessage) {
    var me = Math.random().toString(36).slice(2);
    var seen = {};
    var KEY = "derijke-presentation-sync";
    var bc = null;
    try { bc = new BroadcastChannel("derijke-presentation"); } catch (e) { bc = null; }

    function receive(msg) {
      if (!msg || msg.src === me || seen[msg.mid]) return;
      seen[msg.mid] = 1;
      onMessage(msg);
    }
    if (bc) bc.onmessage = function (e) { receive(e.data); };
    window.addEventListener("storage", function (e) {
      if (e.key !== KEY || !e.newValue) return;
      try { receive(JSON.parse(e.newValue)); } catch (err) { /* ignore */ }
    });

    return {
      id: me,
      send: function (msg) {
        msg.src = me;
        msg.mid = me + "-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
        if (bc) { try { bc.postMessage(msg); } catch (e) { /* ignore */ } }
        try { localStorage.setItem(KEY, JSON.stringify(msg)); } catch (e) { /* ignore */ }
      }
    };
  };

  /* ---------- Mise à l'échelle 1920 x 1080 ---------- */

  P.fit = function (stage, box) {
    function apply() {
      var w = box.clientWidth, h = box.clientHeight;
      var s = Math.min(w / 1920, h / 1080);
      stage.style.transform = "translate(" + (w - 1920 * s) / 2 + "px," + (h - 1080 * s) / 2 + "px) scale(" + s + ")";
    }
    apply();
    window.addEventListener("resize", apply);
    if (window.ResizeObserver) new ResizeObserver(apply).observe(box);
    return apply;
  };

  /* ---------- Lecteur d'extraits ---------- */

  function active(list, t) {
    return (list || []).filter(function (e) { return t >= e.from && t < e.to; });
  }

  P.ClipPlayer = function (frame, opts) {
    opts = opts || {};
    var self = this;
    var clipId = null, clip = null, holdsDone = {}, holdTimer = null, raf = null;
    var state = "idle";

    frame.innerHTML = "";
    frame.classList.add("clip");
    var cam = el("div", "clip-cam");
    var video = el("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    var sources = [].concat(D.video);
    sources.forEach(function (src) {
      var s = document.createElement("source");
      s.src = src;
      s.type = /\.webm$/i.test(src) ? "video/webm" : "video/mp4";
      video.appendChild(s);
    });
    var boxes = el("div", "clip-boxes");
    cam.appendChild(video);
    cam.appendChild(boxes);
    var note = el("div", "clip-note");
    var bar = el("div", "clip-bar", "<div></div>");
    var hold = el("div", "clip-hold", "Arrêt sur image");
    var cover = el("button", "clip-cover");
    cover.type = "button";
    frame.appendChild(cam);
    frame.appendChild(note);
    frame.appendChild(hold);
    frame.appendChild(bar);
    frame.appendChild(cover);

    // Si aucune source ne peut être lue, on l'affiche clairement au lieu d'un écran noir.
    var err = el("div", "clip-error");
    err.innerHTML = "<strong>Vidéo illisible</strong><span>Vérifiez que le dossier <code>video</code> est bien dans le dossier <code>presentation</code>, " +
      "ou ouvrez la présentation dans un autre navigateur (Chrome, Edge ou Firefox récent).</span>";
    frame.appendChild(err);
    function showError() { frame.classList.add("has-error"); }
    var srcEls = video.querySelectorAll("source");
    if (srcEls.length) srcEls[srcEls.length - 1].addEventListener("error", showError);
    video.addEventListener("error", showError);

    if (opts.preview) {
      frame.classList.add("is-preview");
    }

    cover.addEventListener("click", function () { if (!opts.preview) self.toggle(); });
    video.addEventListener("loadedmetadata", function () { if (state === "idle" && clip) video.currentTime = clip.start + 0.05; });

    function emit() { if (opts.onStatus) opts.onStatus(self.status()); }

    function render(t) {
      if (!clip) return;
      // zoom
      var z = state === "idle" || state === "ended" ? null : active(clip.zooms, t)[0];
      var s = 1, tx = 0, ty = 0;
      if (z) {
        s = Math.min(1 / z.w, 1 / z.h);
        var cx = z.x + z.w / 2, cy = z.y + z.h / 2;
        tx = Math.min(0, Math.max(1 - s, 0.5 - cx * s));
        ty = Math.min(0, Math.max(1 - s, 0.5 - cy * s));
      }
      cam.style.transform = "translate(" + tx * 100 + "%," + ty * 100 + "%) scale(" + s + ")";
      // encadrés : affichés uniquement pendant un arrêt sur image, quand l'image est figée.
      // Dès que la vidéo repart, le contenu bouge (défilement du chat) et le cadre ne serait plus aligné.
      var frozen = state === "hold" || (state === "paused" && (clip.holds || []).some(function (h) { return Math.abs(t - h.at) < 0.15; }));
      var bs = frozen ? active(clip.boxes, t) : [];
      var key = bs.map(function (b) { return b.label; }).join("|") + "@" + s;
      if (boxes.getAttribute("data-key") !== key) {
        boxes.setAttribute("data-key", key);
        boxes.innerHTML = "";
        bs.forEach(function (b) {
          var d = el("div", "clip-box " + (b.pos === "bottom" ? "lab-bottom" : "lab-top") +
            (b.x + b.w / 2 > 0.6 ? " lab-right" : "") + (bs.length === 1 ? " dim" : ""));
          d.style.left = b.x * 100 + "%";
          d.style.top = b.y * 100 + "%";
          d.style.width = b.w * 100 + "%";
          d.style.height = b.h * 100 + "%";
          d.style.borderWidth = 5 / s + "px";
          d.style.borderRadius = 10 / s + "px";
          var lab = el("span", "clip-label", esc(b.label));
          lab.style.fontSize = 26 / s + "px";
          lab.style.padding = 4 / s + "px " + 12 / s + "px";
          lab.style.borderRadius = 6 / s + "px";
          d.appendChild(lab);
          boxes.appendChild(d);
        });
      }
      // annotation
      var n = state === "idle" ? null : active(clip.notes, t)[0];
      var txt = n ? n.text : "";
      if (note.getAttribute("data-t") !== txt) {
        note.setAttribute("data-t", txt);
        note.classList.remove("show");
        if (txt) {
          note.textContent = txt;
          void note.offsetWidth;
          note.classList.add("show");
        }
      }
      // progression
      var p = Math.max(0, Math.min(1, (t - clip.start) / (clip.end - clip.start)));
      bar.firstChild.style.width = p * 100 + "%";
    }

    function loop() {
      raf = null;
      if (!clip) return;
      var t = video.currentTime;
      if (state === "playing") {
        for (var i = 0; i < (clip.holds || []).length; i++) {
          var h = clip.holds[i];
          if (!holdsDone[i] && t >= h.at) {
            holdsDone[i] = true;
            video.pause();
            video.currentTime = h.at;
            t = h.at;
            state = "hold";
            frame.classList.add("holding");
            holdTimer = setTimeout(function () {
              holdTimer = null;
              frame.classList.remove("holding");
              if (state === "hold") { state = "playing"; video.play().catch(function () {}); }
              emit();
            }, h.dur * 1000);
            emit();
            break;
          }
        }
        if (state === "playing" && t >= clip.end) {
          video.pause();
          state = "ended";
          frame.classList.remove("playing");
          frame.classList.add("ended");
        }
      }
      render(t);
      if (state === "playing" || state === "hold") raf = requestAnimationFrame(loop);
      emit();
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }

    this.load = function (id) {
      this.stop();
      clipId = id;
      clip = D.clips[id];
      frame.setAttribute("data-clip", id);
      cover.innerHTML = '<span class="play-ico"></span><span class="cover-txt"><strong>' + esc(clip.title) +
        "</strong><br>" + esc(clip.sub) + " · " + Math.round(clip.end - clip.start + sumHolds(clip)) + " s</span>";
      if (video.readyState >= 1) video.currentTime = clip.start + 0.05;
      render(clip.start);
      emit();
    };

    this.play = function () {
      if (!clip || opts.preview) return;
      if (state === "idle" || state === "ended") {
        holdsDone = {};
        video.currentTime = clip.start;
      }
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      frame.classList.remove("ended", "holding", "paused");
      frame.classList.add("playing");
      state = "playing";
      var pr = video.play();
      if (pr && pr.catch) pr.catch(function () {});
      kick();
      emit();
    };

    this.pause = function () {
      if (state !== "playing" && state !== "hold") return;
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      video.pause();
      state = "paused";
      frame.classList.add("paused");
      frame.classList.remove("holding");
      render(video.currentTime);
      emit();
    };

    this.toggle = function () {
      if (state === "playing" || state === "hold") this.pause();
      else this.play();
    };

    this.stop = function () {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      video.pause();
      state = "idle";
      holdsDone = {};
      frame.classList.remove("playing", "ended", "holding", "paused");
      if (clip) {
        if (video.readyState >= 1) video.currentTime = clip.start + 0.05;
        render(clip.start);
        emit();
      }
    };

    this.status = function () {
      return {
        clip: clipId,
        state: state,
        t: video.currentTime,
        start: clip ? clip.start : 0,
        end: clip ? clip.end : 0,
        note: note.getAttribute("data-t") || ""
      };
    };
  };

  function sumHolds(c) { return (c.holds || []).reduce(function (a, h) { return a + h.dur; }, 0); }
  P.clipLength = function (c) { return Math.round(c.end - c.start + sumHolds(c)); };

  /* ---------- Rendu des diapositives ---------- */

  var LEVEL_NAMES = ["Anodin", "Discutable", "Risqué", "Grave", "Critique"];

  var LAYOUTS = {
    title: function (s) {
      return '<div class="l-title">' +
        '<div class="t-kicker">Sensibilisation cybersécurité</div>' +
        "<h1>" + fmt(s.title) + "</h1>" +
        '<p class="t-sub">' + fmt(s.subtitle) + "</p>" +
        '<div class="t-meta">' + s.meta.map(function (m) { return "<span>" + fmt(m) + "</span>"; }).join("") + "</div>" +
        '<div class="t-team">' + s.team.map(function (m) { return "<span>" + fmt(m) + "</span>"; }).join("") + "</div>" +
        '<div class="t-chat"><div class="b bot">Bonjour, je suis Rijke Assist.</div>' +
        '<div class="b bot">Pouvez-vous supprimer ces deux fichiers ?</div>' +
        '<div class="b bot alert">Et n\'en parlez à personne.</div></div>' +
        "</div>";
    },
    cards: function (s) {
      return "<h2>" + fmt(s.title) + "</h2>" +
        (s.lead ? '<p class="lead">' + fmt(s.lead) + "</p>" : "") +
        '<div class="cards n' + s.cards.length + '">' + s.cards.map(function (c, i) {
          return '<div class="card"><div class="card-num">' + (i + 1) + "</div><h3>" + fmt(c.title) + "</h3><p>" + fmt(c.text) + "</p></div>";
        }).join("") + "</div>" +
        (s.footer ? '<div class="footer-line">' + fmt(s.footer) + "</div>" : "");
    },
    mvp: function (s) {
      var steps = s.steps.map(function (st, i) {
        return '<li class="lv' + st.level + '" style="--i:' + i + '"><span class="n">' + (i + 1) + "</span>" +
          '<span class="lbl">' + fmt(st.label) + '</span><span class="lvl">' + LEVEL_NAMES[st.level] + "</span></li>";
      }).join("");
      return "<h2>" + fmt(s.title) + "</h2>" +
        '<div class="mvp"><div class="mvp-quote"><div class="q-label">' + fmt(s.quoteLabel) + "</div>" +
        '<blockquote>« ' + fmt(s.quote) + " »</blockquote>" +
        '<div class="q-foot">Ensuite, l\'assistant mène la danse.</div></div>' +
        '<ol class="ladder">' + steps + "</ol></div>";
    },
    demo: function (s) {
      var chips = s.clips.map(function (id, i) {
        var c = D.clips[id];
        return '<button type="button" class="chip" data-clip="' + id + '"><span class="chip-n">' + (i + 1) + "</span>" +
          '<span class="chip-t"><strong>' + esc(c.title) + "</strong><small>" + esc(c.sub) + " · " + P.clipLength(c) + " s</small></span></button>";
      }).join("");
      return "<h2>" + fmt(s.title) + "</h2>" +
        '<div class="demo"><div class="demo-player"></div><div class="demo-side">' +
        '<div class="chips">' + chips + "</div>" +
        '<ul class="points">' + s.points.map(function (p) { return "<li>" + fmt(p) + "</li>"; }).join("") + "</ul>" +
        '<div class="demo-hint">Cliquer sur la vidéo pour lancer l\'extrait</div></div></div>';
    },
    timeline: function (s) {
      return "<h2>" + fmt(s.title) + "</h2>" +
        '<div class="timeline">' + s.steps.map(function (st, i) {
          return '<div class="tl-step"><div class="tl-dot">' + (i + 1) + '</div><div class="tl-time">' + fmt(st.time) + "</div>" +
            "<h3>" + fmt(st.title) + "</h3><p>" + fmt(st.text) + "</p></div>";
        }).join("") + "</div>" +
        (s.footer ? '<div class="footer-line">' + fmt(s.footer) + "</div>" : "");
    },
    columns: function (s) {
      return "<h2>" + fmt(s.title) + "</h2>" +
        '<div class="cols">' + s.columns.map(function (c) {
          return '<div class="col' + (c.check ? " check" : "") + '"><h3>' + fmt(c.title) +
            (c.tag ? ' <span class="tag tag-' + (c.tag === "Brief" ? "ok" : "warn") + '">' + esc(c.tag) + "</span>" : "") + "</h3>" +
            "<ul>" + c.items.map(function (it) { return "<li>" + fmt(it) + "</li>"; }).join("") + "</ul></div>";
        }).join("") + "</div>";
    },
    risks: function (s) {
      return "<h2>" + fmt(s.title) + "</h2>" +
        '<table class="risks"><thead><tr><th>Risque</th><th>Parade</th><th>Niveau</th></tr></thead><tbody>' +
        s.rows.map(function (r) {
          return "<tr><td>" + fmt(r[0]) + "</td><td>" + fmt(r[1]) + '</td><td><span class="lvl-pill ' +
            (r[2] === "Faible" ? "low" : r[2] === "Moyen" ? "mid" : "high") + '">' + esc(r[2]) + "</span></td></tr>";
        }).join("") + "</tbody></table>";
    },
    team: function (s) {
      return "<h2>" + fmt(s.title) + "</h2>" + '<div class="team-wrap' + (s.rules ? " with-rules" : "") + '">' +
        '<div class="team n' + s.members.length + '">' + s.members.map(function (m) {
          var initials = m.ai ? "IA" : /^\[/.test(m.name) ? m.role.split(/\s+/).filter(function (w) { return w.length > 2; }).map(function (w) { return w.charAt(0).toUpperCase(); }).join("").slice(0, 2) : m.name.split(/\s+/).map(function (w) { return w.charAt(0); }).join("").slice(0, 2);
          return '<div class="member' + (m.ai ? " ai" : "") + '"><div class="avatar">' + esc(initials) + "</div>" +
            '<div class="m-name">' + fmt(m.name) + '</div><div class="m-role">' + fmt(m.role) + '</div><p>' + fmt(m.tasks) + "</p></div>";
        }).join("") + "</div>" +
        (s.rules ? '<div class="rules"><h3>Mes règles</h3><ul>' + s.rules.map(function (r) { return "<li>" + fmt(r) + "</li>"; }).join("") + "</ul></div>" : "") + "</div>" +
        (s.footer ? '<div class="footer-line">' + fmt(s.footer) + "</div>" : "");
    },
    gantt: function (s) {
      var n = s.weeks.length;
      var pct = function (v) { return (v / n) * 100 + "%"; };
      var head = s.weeks.map(function (w, i) {
        return '<div class="g-week' + (i === 2 || i === 3 ? " off" : "") + '">' + esc(w) + "</div>";
      }).join("");
      var rows = s.rows.map(function (r) {
        var bar = r.kind === "milestone"
          ? '<div class="g-ms" style="left:' + pct(r.start) + '"></div>'
          : '<div class="g-bar ' + r.kind + '" style="left:' + pct(r.start) + ";width:" + pct(r.len) + '"></div>';
        return '<div class="g-row"><div class="g-label"><span>' + fmt(r.label) + "</span>" +
          (r.who ? "<small>" + fmt(r.who) + "</small>" : "") + '</div><div class="g-track">' + bar + "</div></div>";
      }).join("");
      var ms = s.milestones.map(function (m) {
        return '<div class="g-mlabel" style="left:' + pct(m.at) + '"><span>' + esc(m.label) + "</span></div>";
      }).join("");
      return "<h2>" + fmt(s.title) + "</h2>" +
        '<div class="gantt"><div class="g-row g-head"><div class="g-label"></div><div class="g-track g-weeks">' + head + "</div></div>" +
        '<div class="g-body">' + rows +
        '<div class="g-overlay"><div class="g-today" style="left:' + pct(s.today) + '"><span>Aujourd\'hui</span></div>' + ms + "</div></div>" +
        '<div class="g-legend"><span class="lg done"></span>Fait <span class="lg work"></span>À faire <span class="lg off"></span>Congés <span class="lg ms"></span>Jalon</div></div>' +
        (s.footer ? '<div class="footer-line small">' + fmt(s.footer) + "</div>" : "");
    },
    end: function (s) {
      return '<div class="l-end"><h1>' + fmt(s.title) + "</h1>" +
        '<ul class="end-points">' + s.points.map(function (p) { return "<li>" + fmt(p) + "</li>"; }).join("") + "</ul>" +
        '<div class="closing">' + fmt(s.closing) + "</div></div>";
    }
  };

  /* Construit une diapositive 1920 x 1080. opts.preview : version miniature (vidéos figées). */
  P.renderSlide = function (index, opts) {
    opts = opts || {};
    var s = D.slides[index];
    var wrap = el("div", "slide layout-" + s.layout);
    wrap.innerHTML =
      (s.section ? '<div class="section">' + esc(s.section) + "</div>" : "") +
      '<div class="slide-body">' + LAYOUTS[s.layout](s) + "</div>" +
      '<div class="slide-foot"><span>De Rijke · Sensibilisation IA</span><span>' + (index + 1) + " / " + D.slides.length + "</span></div>";

    var api = { el: wrap, slide: s, player: null, select: function () {} };
    if (s.layout === "demo") {
      var holder = wrap.querySelector(".demo-player");
      var player = new P.ClipPlayer(holder, { preview: opts.preview, onStatus: opts.onStatus });
      var chips = wrap.querySelectorAll(".chip");
      api.player = player;
      api.select = function (id) {
        player.load(id);
        chips.forEach(function (c) { c.classList.toggle("on", c.getAttribute("data-clip") === id); });
      };
      chips.forEach(function (c) {
        c.addEventListener("click", function () {
          if (opts.preview) return;
          var id = c.getAttribute("data-clip");
          api.select(id);
          player.play();
          if (opts.onSelect) opts.onSelect(id);
        });
      });
      api.select(s.clips[0]);
    }
    return api;
  };
})();
