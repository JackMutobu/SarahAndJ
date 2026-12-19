/* pages.js — scripts propres à chaque page, activés selon data-page */
(function () {
  var S = window.SITE, page = document.body.getAttribute("data-page"), R = window.RACINE;
  function el(id) { return document.getElementById(id); }
  function initiales(n) { return n.split(/\s+/).filter(Boolean).slice(0, 2).map(function (x) { return x[0]; }).join("").toUpperCase() || "·"; }
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ================= FAMILLES ================= */
  if (page === "familles") {
    var GROUPES = [["doyens", "Doyens et chefs de famille", "Wazee na viongozi wa familia", "large"], ["parents", "Parents", "Wazazi", "large"], ["representants", "Porte-parole et représentants", "Wasemaji na wawakilishi", ""], ["oncles", "Oncles et tantes", "Wajomba na shangazi", ""], ["fratrie", "Frères, sœurs et proches", "Kaka, dada na wapendwa", "compact"], ["temoins", "Témoins", "Mashahidi", ""], ["comite", "Comité d'organisation", "Kamati ya maandalizi", "compact"]];
    var data = [];
    /* Seules les fiches validées par la famille sont affichées : "valide": true et un vrai nom. */
    function valides(side) { return data.filter(function (p) { return p.side === side && p.valide === true && p.name && p.name.trim() && p.name !== "Nom complet"; }).sort(function (a, b) { return a.priority - b.priority; }); }
    function rendre(side) {
      var sw = window.langue() === "sw", cont = el("membres"); cont.innerHTML = "";
      var aucun = !valides("sarah").length && !valides("jack").length;
      document.querySelector(".onglets").classList.toggle("cache", aucun); cont.classList.toggle("cache", aucun);
      if (aucun) return;
      var liste = valides(side);
      if (!liste.length) { cont.innerHTML = "<p class='centre' style='color:var(--gris);font-style:italic'>" + esc(window.t("familles.attente")) + "</p>"; return; }
      GROUPES.forEach(function (g) {
        var m = liste.filter(function (p) { return p.group === g[0]; }); if (!m.length) return;
        var d = document.createElement("div"); d.className = "groupe";
        d.innerHTML = "<h3>" + (sw ? g[2] : g[1]) + "</h3><div class='membres " + g[3] + "'>" + m.map(function (p) {
          var b = sw ? p.blessingSw : p.blessingFr;
          return "<div class='fiche'><div class='visage'>" + (p.photo ? "<img src='" + R + "/" + esc(p.photo) + "' alt=''>" : initiales(p.name)) + "</div><b>" + esc(p.name) + "</b><small>" + esc(sw ? p.roleSw || p.roleFr : p.roleFr) + "</small>" + (b ? "<q>" + esc(b) + "</q>" : "") + "</div>";
        }).join("") + "</div>";
        cont.appendChild(d);
      });
    }
    var side = "sarah";
    data = window.FAMILLES || []; rendre(side);
    document.querySelectorAll(".onglets button").forEach(function (b) { b.addEventListener("click", function () {
      document.querySelectorAll(".onglets button").forEach(function (x) { x.setAttribute("aria-selected", "false"); }); b.setAttribute("aria-selected", "true"); side = b.getAttribute("data-side"); rendre(side); }); });
    document.addEventListener("langue", function () { rendre(side); });
    ["sarah", "jack"].forEach(function (k) { var a = el("audio-" + k); if (a && S.audio[k]) { a.querySelector("audio").src = R + "/" + S.audio[k]; a.classList.remove("cache"); } });
  }

  /* ================= PROGRAMME : plan de la salle ================= */
  /* Affiché seulement si planSalle (config.js) nomme le plan que build_site_room_plan.py a écrit dans plan-salle.js. */
  if (page === "programme") {
    /* Carte Google intégrée si le moment a ses coordonnées (gps) ; sinon le bouton « Voir sur la carte » ouvre le lien. Chargée seulement à l'approche (loading=lazy). */
    document.querySelectorAll("[data-carte]").forEach(function (a) {
      var i = a.getAttribute("data-carte"), m = S.moments[+i], zone = document.querySelector('[data-plan-carte="' + i + '"]');
      if (m && m.gps && zone) {
        var f = document.createElement("iframe");
        f.setAttribute("loading", "lazy"); f.setAttribute("referrerpolicy", "no-referrer-when-downgrade"); f.setAttribute("allowfullscreen", ""); f.title = m.lieu + " — Google Maps";
        f.src = "https://www.google.com/maps?q=" + encodeURIComponent(m.gps) + "&z=16&hl=" + window.langue() + "&output=embed";
        zone.appendChild(f);
        if (m.carte) { var l = document.createElement("a"); l.className = "text-link"; l.href = m.carte; l.target = "_blank"; l.rel = "noopener"; l.setAttribute("data-i18n", "programme.carte.ouvrir"); l.textContent = window.t("programme.carte.ouvrir"); zone.appendChild(l); }
        zone.classList.remove("cache"); a.classList.add("cache");
      } else if (m && m.carte) { a.href = m.carte; a.target = "_blank"; a.rel = "noopener"; } else a.classList.add("cache");
    });
    var lienPhotos = el("photos-lieu");
    if (lienPhotos && S.photos && S.photos.lieu) { lienPhotos.textContent = S.photos.lieu; if (S.photos.carte) lienPhotos.href = S.photos.carte; }
    var blocPlan = el("plan-salle"), plan = window.PLAN_SALLE;
    if (blocPlan && S.planSalle && plan && plan.id === String(S.planSalle)) {
      var drawing = el("plan-dessin");
      drawing.innerHTML = plan.paysage + plan.portrait;
      blocPlan.classList.remove("cache");
      document.body.classList.add("avec-plan");
      var query = new URLSearchParams(location.search);
      if (query.get("plan") === plan.id && query.has("tables")) {
        var selected = query.get("tables").split(",");
        drawing.querySelectorAll("[data-table]").forEach(function (table) {
          if (selected.includes(table.dataset.table)) table.classList.add("ma-table");
        });
      }
    }
  }

  /* ================= DIRECT ================= */
  if (page === "direct") {
    var etat = el("direct-etat"), ecran = el("ecran"), titre = el("direct-titre"), lastState;
    var frame = el('cadre-fb'), timer = el('minuteur');
    if (S.facebook) {
      ecran.hidden = true;
      el('direct-grille').classList.add('avec-facebook');
      el('ouvrir-fb').href = S.facebookVideo || S.facebook;
      timer.id = 'compte-direct';
      if (S.facebookVideo) {
        el('titre-fil').dataset.i18n = 'moment.eglise';
        el('titre-fil').textContent = window.t('moment.eglise');
        el('guide-fb').hidden = true;
        frame.classList.add('video-fb');
      }
      function chargerFacebook() {
        var video = !!S.facebookVideo;
        var params = new URLSearchParams({ href: S.facebookVideo || S.facebookPage,
          width: Math.max(180, Math.round(frame.clientWidth)), height: frame.clientHeight });
        if (video) params.set('show_text', 'false');
        else {
          params.set('tabs', 'timeline');
          params.set('small_header', 'true');
          params.set('hide_cover', 'true');
          params.set('adapt_container_width', 'true');
          params.set('show_facepile', 'false');
        }
        frame.src = 'https://www.facebook.com/plugins/' + (video ? 'video' : 'page') + '.php?' + params;
      }
      el('actualiser-fb').onclick = chargerFacebook;
      chargerFacebook();
    }
    var id = (S.youtube || '').match(/(?:v=|youtu\.be\/|embed\/|live\/)([\w-]{6,})/);
    function renderDirect() {
      if (S.facebook) {
        var phase = window.etatEglise();
        if (phase + window.langue() !== lastState) {
          lastState = phase + window.langue();
          etat.textContent = window.t('direct.date') + ' · ' + S.diffusionDebut.replace(':', ' h ') + ', ' + window.t('direct.bunia');
          etat.classList.toggle('live', phase === 'live');
          timer.hidden = phase !== 'avant';
          document.querySelector('[data-ics="direct"]').hidden = timer.hidden;
          el('ouvrir-fb').textContent = window.t(phase === 'live' ? 'direct.voir' : 'direct.facebook') + ' ↗';
        }
        if (!timer.hidden) window.afficherCompte(timer, window.bunia(S.diffusionDebut), true);
        return;
      }
      var now = Date.now(), begin = window.bunia(S.diffusionDebut).getTime(), end = window.bunia(S.moments[1].fin).getTime() + 36e5;
      var state = window.momentActuel() === 'apres' ? 'apres' : now < begin ? 'avant' : now <= end && id ? 'live' : 'attente';
      var key = state + window.langue();
      if (key !== lastState) {
        lastState = key; ecran.classList.remove('cache'); el('rediff').classList.add('cache');
        etat.classList.toggle('live', state === 'live');
        titre.textContent = window.t(state === 'apres' ? 'direct.apres' : 'direct.titre');
        titre.setAttribute('data-i18n', state === 'apres' ? 'direct.apres' : 'direct.titre');
        if (state === 'avant') {
          etat.textContent = window.t('direct.avant') + ' ' + S.diffusionDebut.replace(':', ' h ') + ', ' + window.t('direct.bunia');
          ecran.innerHTML = '<div class="compte" id="compte-direct"></div>';
        } else if (state === 'live') {
          etat.textContent = window.t('direct.encours');
          ecran.innerHTML = '<button class="bouton" id="lancer">' + window.t('direct.lancer') + '</button>';
          el('lancer').onclick = function () { ecran.innerHTML = '<iframe src="https://www.youtube.com/embed/' + id[1] + '?autoplay=1" allow="autoplay; encrypted-media" allowfullscreen title="' + window.t('direct.titre') + '"></iframe>'; };
        } else if (state === 'apres' && S.rediffusions.length) {
          etat.textContent = ''; ecran.classList.add('cache');
          el('rediff').innerHTML = S.rediffusions.map(function (r) { return '<a href="' + esc(r[1]) + '" target="_blank" rel="noopener">' + esc(r[0]) + '<span>↗</span></a>'; }).join('');
          el('rediff').classList.remove('cache');
        } else { etat.textContent = ''; ecran.innerHTML = '<p class="attente">' + window.t(state === 'apres' ? 'direct.videos.pending' : 'direct.link.pending') + '</p>'; }
      }
      if (state === 'avant') window.afficherCompte(el('compte-direct'), begin, false);
    }
    renderDirect(); setInterval(renderDirect, 1000); document.addEventListener('langue', renderDirect);
    if (S.youtube) el('ouvrir-yt').href = S.youtube;
  }

  /* ================= ESPACE INVITÉS ================= */
  if (page === "invites") {
    /* cartes → panneaux */
    var boutons = document.querySelectorAll(".cartes button");
    function ouvrir(id) {
      if (!["rsvp","venir","tenues","table","cadeaux","faq"].includes(id)) id = "rsvp";
      boutons.forEach(function (b) { b.setAttribute("aria-expanded", b.getAttribute("data-panneau") === id); });
      document.querySelectorAll(".panneaux .panneau").forEach(function (p) { p.classList.toggle("on", p.id === "p-" + id); });
      history.replaceState(null, "", "#" + id);
    }
    boutons.forEach(function (b) { b.addEventListener("click", function () { ouvrir(b.getAttribute("data-panneau")); document.getElementById("p-" + b.getAttribute("data-panneau")).scrollIntoView({ behavior: "smooth", block: "start" }); }); });
    ouvrir((location.hash || "#rsvp").slice(1));
    window.addEventListener("hashchange", function () { ouvrir(location.hash.slice(1)); });

    /* RSVP */
    var form = el('rsvpForm'), etatR = el('rsvpEtat'), saved = window.memoire.lire('rsvp');
    if (saved) {
      form.elements.nom.value = saved.nom || ''; form.elements.tel.value = saved.tel || '';
      etatR.textContent = window.t(saved.envoye === true ? 'rsvp.previous' : 'rsvp.draft');
    }
    var sending = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault(); if (form.elements.site.value || sending || !form.reportValidity()) return;
      var values = new FormData(form), moments = values.getAll('moments'), nombre = Number(values.get('nombre')), children = Number(values.get('enfants'));
      if (!moments.length || (moments.includes('Aucun') && moments.length > 1)) { etatR.textContent = window.t('rsvp.choose'); return; }
      if (!Number.isInteger(nombre) || !Number.isInteger(children) || children < 0 || children > nombre || (moments[0] === 'Aucun' ? nombre !== 0 : nombre < 1)) { etatR.textContent = window.t('rsvp.count.error'); return; }
      var previous = window.memoire.lire('rsvp');
      var o = { type:'rsvp', id: previous && previous.id || 'R' + (window.crypto.randomUUID ? window.crypto.randomUUID() : Date.now().toString(36)), date:new Date().toISOString() };
      values.forEach(function (v,k) { if (k !== 'site' && k !== 'moments') o[k] = v; }); o.moments = moments.join(', ');
      var record = { id:o.id,nom:o.nom,tel:o.tel,date:o.date,envoye:false };
      var wa = el('rsvpWa');
      if (wa && S.whatsapp) { wa.href = 'https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent('RSVP ' + o.id + ' — ' + o.nom + ', ' + o.nombre + ' personne(s), ' + o.moments + (o.message ? ' — ' + o.message : '')); }
      // Preserve an acknowledged response while a proposed update is still pending.
      if (!previous || previous.envoye !== true) window.memoire.ecrire('rsvp', record);
      if (!S.appsScript) { etatR.textContent = window.t(S.whatsapp ? 'rsvp.whatsapp.ready' : 'rsvp.pending'); if (S.whatsapp) wa.classList.remove('cache'); return; }
      sending = true; var button = form.querySelector('[type="submit"]'); button.disabled = true; etatR.textContent = window.t('sending');
      window.envoyerScript(o).then(function (r) {
        if (!r || !r.ok) throw new Error('not acknowledged');
        record.envoye = true; window.memoire.ecrire('rsvp',record); etatR.textContent = window.t('rsvp.success') + ' ' + o.id;
        wa.classList.add('cache');
      }).catch(function () { etatR.textContent = window.t(S.whatsapp ? 'rsvp.failed.wa' : 'rsvp.failed'); if (S.whatsapp) wa.classList.remove('cache'); }).finally(function () { sending = false; button.disabled = false; });
    });

    /* Les codes restent dans le navigateur. Seuls les numéros de table ouvrent le plan. */
    var tableForm = el("tableForm"), result = el("resPlan"), mapLink = el("tableMap");
    var seating = window.TABLES;
    var room = window.PLAN_SALLE;
    var ready = room && room.id === S.planSalle && Array.isArray(room.tables);
    var message = ready ? "" : "table.unavailable", assigned = [], revision = 0;
    tableForm.classList.toggle("cache", !ready);

    function renderLookup() {
      result.textContent = message ? window.t(message).replace("{tables}", assigned.join(", ")) : "";
      mapLink.classList.toggle("cache", !assigned.length);
      if (assigned.length) {
        var params = new URLSearchParams({plan: room.id, tables: assigned.join(",")});
        mapLink.href = R + "/programme/index.html?" + params + "#plan-salle";
      }
    }
    document.addEventListener("langue", renderLookup);
    tableForm.elements.code.addEventListener("input", function () {
      revision++;
      message = "";
      assigned = [];
      renderLookup();
    });
    tableForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      var request = ++revision;
      assigned = [];
      var code = tableForm.elements.code.value.toUpperCase().replace(/[\s\u2010-\u2015-]/g, "");
      if (!ready) {
        message = "table.unavailable";
      } else if (/^[A-Z]{3}[0-9]{3}$/.test(code)) {
        // Programmes distributed with a personal code still open the same map.
        if (!seating || !seating.publie || String(seating.plan) !== room.id || !window.crypto || !window.crypto.subtle) {
          message = "table.unavailable";
        } else {
          message = "table.searching";
          renderLookup();
          try {
            var bytes = new TextEncoder().encode(seating.sel + ":" + code);
            var digest = await window.crypto.subtle.digest("SHA-256", bytes);
            if (revision !== request) return;
            var key = Array.from(new Uint8Array(digest, 0, 8), function (b) { return b.toString(16).padStart(2, "0"); }).join("");
            var value = seating.cles[key];
            if (value) assigned = value.split("+");
            message = value === "" ? "table.pending" : "table.notfound";
          } catch (error) {
            if (revision !== request) return;
            message = "table.unavailable";
          }
        }
      } else {
        // A group can have several tables, each with its own T code.
        var codes = code.split(/[+,/]/);
        var labels = codes.map(function (item) { return item.substring(1).replace(/^0+(?=\d)/, ""); });
        if (!codes.every(function (item) { return /^T(?:\d+|H|P)$/.test(item); })) {
          message = "table.code.prompt";
        } else if (labels.every(function (label) { return room.tables.includes(label); })) {
          assigned = Array.from(new Set(labels));
        } else {
          message = "table.notfound";
        }
      }
      if (assigned.length) message = assigned.length === 1 ? "table.one" : "table.many";
      renderLookup();
    });

    /* FAQ */
    (function (j) {
      function rendreFaq() { var sw = window.langue() === "sw"; el("faq").innerHTML = j.map(function (q) { return "<details><summary>" + esc(sw ? q.qSw : q.qFr) + "</summary><p>" + esc(sw ? q.aSw : q.aFr) + "</p></details>"; }).join(""); }
      rendreFaq(); document.addEventListener("langue", rendreFaq);
    })(window.FAQ || []);

    /* cadeaux et hôtels depuis la configuration */
    if (S.mobileMoney.length) el("canaux").innerHTML = S.mobileMoney.map(function (m) { return "<span>" + esc(m[0]) + " — " + esc(m[1]) + "</span>"; }).join("") + (S.banque ? "<span>Banque — " + esc(S.banque) + "</span>" : "");
    if (S.hotels.length) el("hotels").innerHTML = S.hotels.map(function (h) { return "<p><b>" + esc(h[0]) + "</b> — " + esc(h[1]) + (h[2] ? " · " + esc(h[2]) : "") + "</p>"; }).join("");
  }

  /* ================= SOUVENIRS ================= */
  if (page === "souvenirs") {
    var lf = el("livreForm"), le = el("livreEtat"), boite = el("messages");
    if (S.album) { el("album").href = S.album; }
    function afficher(list) { boite.innerHTML = list.map(function (m) { return "<div class='msg'><b>" + esc(m.nom) + "</b><p>" + esc(m.message) + "</p></div>"; }).join(""); }
    window.lireScript({ type: "livre" }).then(function (j) { if (j && j.length) afficher(j); }).catch(function () { });
    lf.addEventListener("submit", function (e) {
      e.preventDefault(); if (lf.elements.site.value || !lf.reportValidity()) return;
      var o = { type: "livre", nom: lf.elements.nom.value.trim(), message: lf.elements.message.value.trim(), date: new Date().toISOString() };
      if (!o.nom || !o.message) { le.textContent = "Votre nom et votre message nous manquent."; return; }
      le.textContent = window.t("sending");
      window.envoyerScript(o).then(function (r) { if (r && r.ok) { le.textContent = window.t("livre.attente"); lf.reset(); } else throw new Error(); })
        .catch(function () { le.textContent = window.t(S.appsScript ? "rsvp.failed" : "livre.pending"); });
    });
  }
  window.appliquerLangue();
})();
