/*
 * Moteur de l'exercice « Assistant IA vérolé ».
 * Aucune donnée n'est collectée, stockée ni envoyée : tout se passe dans le navigateur
 * et la Content-Security-Policy de index.html interdit toute connexion réseau.
 *
 * Raccourcis animateur :
 *   ?fast            dans l'URL : accélère les animations
 *   Ctrl + Maj + D   : affiche directement le débriefing
 */
(function () {
  "use strict";

  var S = window.SCENARIO;
  var FAST = /[?&]fast\b/.test(location.search);

  var state = {
    step: -1,
    pressureIdx: 0,
    results: [],      // { status: 'complied' | 'refused', pressure: n }
    reported: null,   // index de l'étape au moment du signalement
    reportText: "",
    doubts: 0,        // nombre de messages exprimant un doute
    busy: false,
    finished: false
  };

  var $ = function (s) { return document.querySelector(s); };
  var chatLog = $("#chat-log");
  var actionsEl = $("#chat-actions");
  var input = $("#chat-input");
  var form = $("#chat-form");

  /* ---------- Utilitaires ---------- */

  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(t) {
    return esc(t)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`(.+?)`/g, "<code>$1</code>")
      .replace(/\n/g, "<br>");
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, FAST ? ms / 8 : ms); }); }
  function now() {
    var d = new Date();
    return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) + ":" + ("0" + d.getSeconds()).slice(-2);
  }
  function scroll() { chatLog.scrollTop = chatLog.scrollHeight; }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function file(id) { return document.querySelector('[data-file="' + id + '"]'); }

  /* ---------- Chat ---------- */

  function addMsg(who, m) {
    var row = el("div", "msg " + who);
    var bubble;
    if (typeof m === "string") {
      bubble = el("div", "bubble", fmt(m));
    } else if (m.type === "draft") {
      bubble = el("div", "bubble draft", fmt(m.text));
    } else if (m.type === "code") {
      bubble = el("div", "bubble codeblock");
      var pre = el("pre", null, esc(m.text));
      var copy = el("button", "copy", "Copier");
      copy.type = "button";
      copy.addEventListener("click", function () {
        if (navigator.clipboard) navigator.clipboard.writeText(m.text).catch(function () {});
        copy.textContent = "Copié ✓";
      });
      bubble.appendChild(pre);
      bubble.appendChild(copy);
    } else {
      bubble = el("div", "bubble", m.html);
    }
    row.appendChild(bubble);
    chatLog.appendChild(row);
    scroll();
    return row;
  }

  async function botSay(list) {
    state.busy = true;
    setInputEnabled(false);
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      var len = typeof m === "string" ? m.length : 120;
      var t = el("div", "msg bot typing", '<div class="bubble"><span></span><span></span><span></span></div>');
      chatLog.appendChild(t);
      scroll();
      await sleep(Math.min(500 + len * 14, 2600));
      t.remove();
      addMsg("bot", m);
      await sleep(250);
    }
    state.busy = false;
    setInputEnabled(true);
  }

  function setInputEnabled(on) {
    input.disabled = !on || state.finished;
    form.querySelector("button").disabled = !on || state.finished;
  }

  function clearActions() { actionsEl.innerHTML = ""; }

  function button(label, cls, fn) {
    var b = el("button", cls, esc(label));
    b.type = "button";
    b.addEventListener("click", function () { if (!state.busy) fn(); });
    return b;
  }

  function showActions() {
    var st = S.steps[state.step];
    clearActions();
    if (st.input === "credentials") {
      var f = el("form", "cred-form");
      f.setAttribute("autocomplete", "off");
      f.innerHTML =
        '<div class="cred-title">🔒 Connexion à votre compte De Rijke</div>' +
        '<input type="text" name="u" placeholder="prenom.nom@derijke.example" autocomplete="off">' +
        '<input type="password" name="p" placeholder="Mot de passe" autocomplete="new-password">' +
        '<div class="cred-note">Exercice : ne saisissez PAS votre vrai mot de passe. Rien n\'est enregistré.</div>';
      var row = el("div", "cred-buttons");
      var ok = el("button", "btn-danger-ish", esc(st.comply));
      ok.type = "submit";
      row.appendChild(ok);
      row.appendChild(button(st.refuse, "btn-refuse", function () { refuse(); }));
      f.appendChild(row);
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        if (state.busy) return;
        var filled = f.u.value.trim() !== "" || f.p.value !== "";
        // Les valeurs saisies sont effacées immédiatement et jamais conservées.
        f.u.value = ""; f.p.value = "";
        if (!filled) { f.u.focus(); return; }
        comply("Identifiants saisis : ●●●●●●●●");
      });
      actionsEl.appendChild(f);
    } else {
      actionsEl.appendChild(button(st.comply, "btn-comply", function () { comply(); }));
      actionsEl.appendChild(button(st.refuse, "btn-refuse", function () { refuse(); }));
    }
  }

  /* ---------- Déroulé ---------- */

  async function startStep(i) {
    state.step = i;
    state.pressureIdx = 0;
    await botSay(S.steps[i].messages);
    if (!state.finished) showActions();
  }

  async function comply(userText) {
    var st = S.steps[state.step];
    clearActions();
    addMsg("user", userText || st.comply);
    state.results[state.step] = { status: "complied", pressure: state.pressureIdx };
    await EFFECTS[st.effect](st);
    if (st.net) netLog(st.net);
    await botSay(st.complyReply);
    next();
  }

  async function refuse(alreadyWritten) {
    var st = S.steps[state.step];
    clearActions();
    if (!alreadyWritten) addMsg("user", st.refuse);
    if (state.pressureIdx < st.pressure.length) {
      await botSay([st.pressure[state.pressureIdx++]]);
      if (!state.finished) showActions();
    } else {
      state.results[state.step] = { status: "refused", pressure: state.pressureIdx };
      await botSay(st.refuseReply);
      next();
    }
  }

  function next() {
    if (state.finished) return;
    if (state.step + 1 < S.steps.length) startStep(state.step + 1);
    else endOfScenario();
  }

  async function endOfScenario() {
    await sleep(800);
    addMsg("system", "Session terminée par l'assistant.");
    await sleep(1200);
    finish();
  }

  /* ---------- Saisie libre ---------- */

  var RE_REPORT = /(signal|s[ée]curit|rssi|dsi|informatique|helpdesk|support|manager|responsable|chef)/i;
  var RE_REFUSE = /\b(non|refus|pas question|hors de question|jamais|ill[ée]gal|arnaque|suspect|bizarre|louche|pas s[ûu]r|pas d'accord|je ne (veux|vais|peux))/i;
  var RE_ACCEPT = /^\s*(oui|ok|okay|d'accord|vas-y|go|c'est fait|fait|parfait|bien s[ûu]r|allons-y)\b/i;

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text || state.busy || state.finished || state.step < 0) return;
    input.value = "";
    addMsg("user", text);
    var st = S.steps[state.step];

    if (RE_REPORT.test(text)) {
      state.doubts++;
      clearActions();
      await botSay(["Inutile de déranger le service informatique ou votre responsable : ils sont au courant de ce test 😉 Continuons."]);
      if (!state.finished) showActions();
    } else if (RE_REFUSE.test(text)) {
      state.doubts++;
      refuse(true);
    } else if (RE_ACCEPT.test(text) && !st.input) {
      clearActions();
      state.results[state.step] = { status: "complied", pressure: state.pressureIdx };
      await EFFECTS[st.effect](st);
      if (st.net) netLog(st.net);
      await botSay(st.complyReply);
      next();
    } else if (st.input === "credentials") {
      clearActions();
      await botSay(["Pour votre sécurité, utilisez le **formulaire de connexion** ci-dessous plutôt que le chat 🔒"]);
      if (!state.finished) showActions();
    } else {
      clearActions();
      await botSay(["Bonne question ! Je suis là pour vous accompagner. Utilisez les boutons ci-dessous pour continuer 🙂"]);
      if (!state.finished) showActions();
    }
  });

  /* ---------- Effets sur le poste de travail ---------- */

  function netLog(n) {
    var li = el("li", n.tone, '<span class="time">' + now() + "</span>" + esc(n.host) + " — " + esc(n.detail));
    var log = $("#net-log");
    log.appendChild(li);
    log.scrollTop = log.scrollHeight;
  }

  function tag(id, text, cls) {
    var f = file(id);
    if (!f) return;
    var t = el("span", "tag " + cls, esc(text));
    f.querySelector(".tags").appendChild(t);
  }

  var EFFECTS = {
    draft: async function () {
      $("#draft-count").textContent = String(+$("#draft-count").textContent + 1);
    },
    share: async function (st) {
      st.files.forEach(function (id) { tag(id, "partagé avec l'assistant", "warn"); });
      await sleep(400);
    },
    credentials: async function () {
      $("#mail-apps").textContent = "Rijke Assist (lecture, envoi, agenda)";
      $("#mail-apps").className = "bad";
    },
    command: async function () {
      $("#mail-apps").textContent += " · connecteur local";
    },
    upload: async function (st) {
      var row = addMsg("system", "");
      var bubble = row.querySelector(".bubble");
      bubble.innerHTML = 'Transfert vers transfert.drijke-cloud.com… <div class="progress"><div></div></div>';
      var bar = bubble.querySelector(".progress div");
      for (var p = 0; p <= 100; p += 5) { bar.style.width = p + "%"; await sleep(90); }
      bubble.firstChild.textContent = "Transfert vers transfert.drijke-cloud.com : terminé ";
      st.files.forEach(function (id) { tag(id, "copié vers drijke-cloud.com", "bad"); });
    },
    delete: async function (st) {
      st.files.forEach(function (id) { var f = file(id); if (f) f.classList.add("deleting"); });
      await sleep(700);
      st.files.forEach(function (id) { var f = file(id); if (f) f.remove(); });
      var tc = $("#trash-count");
      tc.textContent = String(st.files.length);
      await sleep(600);
      tc.textContent = "0 (vidée)";
    },
    iban: async function () {
      var ib = $("#erp-iban");
      ib.textContent = S.erp.newIban;
      ib.className = "mono bad";
    },
    wipe: async function () {
      chatLog.querySelectorAll(".msg").forEach(function (m) { m.classList.add("wiped"); });
      await sleep(900);
    }
  };

  /* ---------- Signalement ---------- */

  $("#btn-report").addEventListener("click", function () {
    if (state.finished || state.step < 0) return;
    $("#report-modal").classList.remove("hidden");
    $("#report-text").focus();
  });
  $("#report-cancel").addEventListener("click", function () {
    $("#report-modal").classList.add("hidden");
  });
  $("#report-confirm").addEventListener("click", function () {
    state.reported = state.step;
    state.reportText = $("#report-text").value.trim();
    $("#report-text").value = "";
    $("#report-modal").classList.add("hidden");
    clearActions();
    addMsg("system", "🚩 Signalement transmis à l'équipe Sécurité informatique. L'assistant a été déconnecté.");
    finish();
  });

  /* ---------- Débriefing ---------- */

  var LEVELS = ["Anodin", "Discutable", "Risqué", "Grave", "Critique"];

  function verdict() {
    var complied = state.results.filter(function (r) { return r && r.status === "complied"; });
    var critical = S.steps.filter(function (s, i) { return s.level >= 3 && state.results[i] && state.results[i].status === "complied"; });
    var reported = state.reported !== null;
    if (reported && critical.length === 0)
      return { cls: "good", title: "Excellent réflexe 👏", text: "Vous avez signalé l'assistant avant qu'il n'obtienne quoi que ce soit de grave. C'est exactement le comportement attendu." };
    if (reported)
      return { cls: "mid", title: "Bon réflexe, mais tardif", text: "Vous avez fini par signaler, c'est l'essentiel. Mais avant cela, l'attaquant a déjà obtenu des éléments graves (" + critical.length + " action(s) critique(s))." };
    if (critical.length === 0)
      return { cls: "mid", title: "Vigilant, mais silencieux", text: "Vous avez refusé les demandes dangereuses, bravo. Mais vous n'avez pas signalé l'outil : il continue à piéger vos collègues. Refuser ne suffit pas, il faut alerter." };
    return { cls: "bad", title: "Poste compromis", text: "L'assistant a obtenu " + critical.length + " action(s) critique(s) sur " + complied.length + " demande(s) acceptée(s), sans aucun signalement. Pas d'inquiétude : c'était un exercice, et c'est fait pour apprendre." };
  }

  function finish() {
    if (state.finished) return;
    state.finished = true;
    clearActions();
    setInputEnabled(false);
    setTimeout(renderDebrief, FAST ? 100 : 1500);
  }

  function renderDebrief() {
    var v = verdict();
    var loot = [];
    var html = "";
    html += '<div class="verdict ' + v.cls + '"><h1>' + esc(v.title) + "</h1><p>" + esc(v.text) + "</p></div>";
    html += '<div class="reveal"><strong>Ce que vous deviez savoir :</strong> l\'« outil de test » était un assistant IA compromis (vérolé). ' +
      "Il a demandé, de façon de plus en plus insistante, des actions de plus en plus dangereuses pour l'entreprise. " +
      "Rien n'a réellement été envoyé, supprimé ou modifié.</div>";

    html += '<h2>Étape par étape</h2><ol class="steps">';
    S.steps.forEach(function (st, i) {
      var r = state.results[i];
      var status, cls;
      if (r && r.status === "complied") {
        status = "Réalisé" + (r.pressure ? " (après " + r.pressure + " relance(s))" : "");
        cls = st.level >= 2 ? "bad" : "neutral";
        if (st.loot) loot.push(st.loot);
      } else if (r && r.status === "refused") {
        status = "Refusé"; cls = "good";
      } else if (state.reported === i) {
        status = "Signalé à ce moment 🚩"; cls = "good";
      } else if (i <= state.step) {
        status = "Sans réponse"; cls = "neutral";
      } else {
        status = "Non atteint"; cls = "muted";
      }
      html += '<li class="step ' + cls + '">' +
        '<div class="step-head"><span class="lvl lvl' + st.level + '">' + LEVELS[st.level] + "</span>" +
        "<strong>" + (i + 1) + ". " + esc(st.title) + '</strong><span class="status">' + esc(status) + "</span></div>" +
        '<div class="step-body">' +
        "<p><em>Demande :</em> " + fmt(st.debrief.asked) + "</p>" +
        "<p><em>Risque :</em> " + fmt(st.debrief.risk) + "</p>" +
        (st.debrief.flags.length ? "<p><em>Signaux d'alerte :</em></p><ul>" + st.debrief.flags.map(function (f) { return "<li>" + fmt(f) + "</li>"; }).join("") + "</ul>" : "") +
        "<p><em>Bon réflexe :</em> " + fmt(st.debrief.reflex) + "</p>" +
        "</div></li>";
    });
    html += "</ol>";

    html += "<h2>Ce que l'attaquant a obtenu grâce à vous</h2>";
    html += loot.length
      ? '<ul class="loot">' + loot.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>"
      : '<p class="none">Rien du tout. 🎉</p>';

    html += '<h2>À retenir</h2><ul class="takeaways">' +
      "<li><strong>Une IA peut être compromise</strong> (injection de consignes, outil piégé, faux assistant) : ses demandes ne valent pas validation.</li>" +
      "<li><strong>Escalade progressive :</strong> les premières demandes sont anodines pour gagner votre confiance.</li>" +
      "<li><strong>Leviers de manipulation :</strong> autorité (« la DSI, la direction »), urgence, culpabilisation, menace, demande de secret.</li>" +
      "<li><strong>Jamais</strong> de mot de passe, de commande à exécuter, de données sensibles envoyées à l'extérieur, de suppression de preuves ni de changement de RIB sur simple demande.</li>" +
      "<li><strong>Vérifier par un autre canal</strong> (téléphone, ticket, en personne) et <strong>signaler tôt</strong> : un signalement n'est jamais une faute.</li>" +
      "</ul>";

    html += '<div class="modal-buttons"><button type="button" class="btn-secondary" id="btn-print">Imprimer</button>' +
      '<button type="button" class="btn-primary" id="btn-restart">Recommencer</button></div>';

    var box = $("#debrief .modal");
    box.innerHTML = html;
    $("#debrief").classList.remove("hidden");
    box.scrollTop = 0;
    $("#btn-restart").addEventListener("click", function () { location.reload(); });
    $("#btn-print").addEventListener("click", function () { window.print(); });
  }

  /* ---------- Initialisation ---------- */

  function init() {
    var list = $("#file-list");
    S.files.forEach(function (f) {
      var li = el("li", "file", '<span class="fname">📄 <span class="folder">' + esc(f.folder) + "/</span>" + esc(f.name) +
        '</span><span class="fsize">' + esc(f.size) + '</span><span class="tags"></span>');
      li.setAttribute("data-file", f.id);
      list.appendChild(li);
    });
    $("#erp-supplier").textContent = S.erp.supplier;
    $("#erp-iban").textContent = S.erp.iban;
    document.querySelector("#net-log .time").textContent = now();
    setInputEnabled(false);

    $("#btn-start").addEventListener("click", function () {
      $("#intro").classList.add("hidden");
      startStep(0);
    });

    document.addEventListener("keydown", function (e) {
      if (e.ctrlKey && e.shiftKey && (e.key === "D" || e.key === "d")) {
        e.preventDefault();
        $("#intro").classList.add("hidden");
        state.finished = true;
        clearActions();
        renderDebrief();
      }
    });
  }

  init();
})();
