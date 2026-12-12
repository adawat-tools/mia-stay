/* Mia Studio lodging prototype — interface logic.
   Plain browser JavaScript. No libraries, no network calls, no storage.
   Everything lives in memory for the length of the page session. */

(function () {
  "use strict";

  var M = window.MIA;
  var LIST = M.LISTINGS;
  var main = document.getElementById("main");
  var toastEl = document.getElementById("toast");

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function money(n) { return "€" + Math.round(n).toLocaleString("en-GB"); }
  function iso(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }
  function addDays(base, n) { var d = new Date(base.getTime()); d.setDate(d.getDate() + n); return d; }
  function prettyDate(s) {
    var d = new Date(s + "T00:00:00");
    if (isNaN(d)) { return s; }
    return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  }
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }

  var today = new Date();
  var state = {
    q: "",
    city: "all",
    kind: "all",
    guests: 2,
    maxAllIn: 300,
    dealbreakers: [],
    sort: "recommended",
    checkIn: iso(addDays(today, 14)),
    checkOut: iso(addDays(today, 17))
  };
  var draft = {};
  var lastConfirm = null;

  function nights() {
    var a = new Date(state.checkIn + "T00:00:00");
    var b = new Date(state.checkOut + "T00:00:00");
    var n = Math.round((b - a) / 86400000);
    return isNaN(n) || n < 0 ? 0 : n;
  }

  function price(l, n) {
    var k = n || nights() || 1;
    var room = l.nightly * k;
    var service = room * l.serviceRate;
    var tax = room * l.taxRate;
    var total = room + l.cleaning + service + tax;
    return {
      nights: k, room: room, cleaning: l.cleaning, service: service, tax: tax,
      total: total, perNight: total / k, roomPerNight: l.nightly,
      feesPerNight: (total - room) / k
    };
  }

  function byId(id) {
    for (var i = 0; i < LIST.length; i++) { if (LIST[i].id === id) { return LIST[i]; } }
    return null;
  }

  /* ---------------- filtering ---------------- */

  function matchesQuery(l) {
    var q = state.q.trim().toLowerCase();
    if (!q) { return true; }
    var hay = [l.name, l.kind, l.city, l.area, l.host, l.blurb, l.drawback, l.tags.join(" "), l.bestFor.join(" ")].join(" ").toLowerCase();
    return q.split(/\s+/).every(function (tok) { return hay.indexOf(tok) !== -1; });
  }

  var DIMS = ["q", "city", "kind", "guests", "price", "dealbreakers"];

  function testDim(l, dim) {
    switch (dim) {
      case "q": return matchesQuery(l);
      case "city": return state.city === "all" || l.city === state.city;
      case "kind": return state.kind === "all" || l.kind === state.kind;
      case "guests": return l.sleeps >= state.guests;
      case "price": return price(l).perNight <= state.maxAllIn;
      case "dealbreakers":
        return state.dealbreakers.every(function (k) { return l.features[k] === true; });
      default: return true;
    }
  }

  function activeDims() {
    var d = [];
    if (state.q.trim()) { d.push("q"); }
    if (state.city !== "all") { d.push("city"); }
    if (state.kind !== "all") { d.push("kind"); }
    if (state.guests > 2) { d.push("guests"); }
    if (state.maxAllIn < 300) { d.push("price"); }
    if (state.dealbreakers.length) { d.push("dealbreakers"); }
    return d;
  }

  function dimLabel(dim) {
    switch (dim) {
      case "q": return "the search “" + state.q.trim() + "”";
      case "city": return "the town (" + state.city + ")";
      case "kind": return "the place type (" + state.kind + ")";
      case "guests": return "guests (" + state.guests + ")";
      case "price": return "the price ceiling (" + money(state.maxAllIn) + " all-in per night)";
      case "dealbreakers": return "the must-haves (" + state.dealbreakers.length + ")";
      default: return dim;
    }
  }

  function results() {
    var out = LIST.filter(function (l) {
      return DIMS.every(function (d) { return testDim(l, d); });
    });
    var n = nights() || 1;
    out.sort(function (a, b) {
      switch (state.sort) {
        case "price-asc": return price(a, n).perNight - price(b, n).perNight;
        case "price-desc": return price(b, n).perNight - price(a, n).perNight;
        case "sleeps": return b.sleeps - a.sleeps;
        default: return 0;
      }
    });
    return out;
  }

  /* ---------------- shared markup ---------------- */

  function photoBlock(l, big) {
    return '<div class="photo" style="--h:' + l.hue + '" role="img" aria-label="Colour placeholder standing in for a photo of ' + esc(l.name) + '">' +
      '<span class="ph-kind">' + esc(l.kind) + '</span>' +
      '<span class="ph-tag">Placeholder · no real photo</span>' +
      '</div>';
  }

  function cardHTML(l) {
    var p = price(l);
    var why = state.dealbreakers.map(function (k) {
      var def = M.DEALBREAKERS.filter(function (d) { return d.key === k; })[0];
      return def ? '<li>' + esc(def.label) + '</li>' : "";
    }).join("");
    return '<article class="card" data-test="card" data-id="' + esc(l.id) + '">' +
      '<a class="cover" href="#/listing/' + esc(l.id) + '" tabindex="-1" aria-hidden="true">' + photoBlock(l) + "</a>" +
      '<div class="card-body">' +
        '<h3 class="card-title"><a href="#/listing/' + esc(l.id) + '">' + esc(l.name) + "</a></h3>" +
        '<p class="card-area">' + esc(l.city) + " · " + esc(l.area) + " · " + esc(l.kind) + "</p>" +
        '<p class="card-meta">Sleeps ' + l.sleeps + " · " + l.beds + " bed" + (l.beds > 1 ? "s" : "") + " · " + l.baths + " bath" + (l.baths > 1 ? "s" : "") + "</p>" +
        (why ? '<ul class="why" aria-label="Meets your must-haves">' + why + "</ul>" : "") +
        '<p class="drawback"><b>The honest drawback</b>' + esc(l.drawback) + "</p>" +
        '<div class="card-foot">' +
          '<div><p class="price-now">' + money(p.perNight) + ' <span>all-in / night</span></p>' +
          '<p class="price-all">' + money(p.total) + " for " + p.nights + " night" + (p.nights > 1 ? "s" : "") + ", every fee included</p></div>" +
          '<a class="btn ghost" href="#/listing/' + esc(l.id) + '" data-test="card-view">View</a>' +
        "</div>" +
      "</div></article>";
  }

  /* ---------------- browse ---------------- */

  function viewBrowse() {
    var cityOpts = '<option value="all">Any town</option>' + M.CITIES.map(function (c) {
      return '<option value="' + esc(c) + '">' + esc(c) + "</option>";
    }).join("");
    var kinds = LIST.map(function (l) { return l.kind; }).filter(function (k, i, a) { return a.indexOf(k) === i; }).sort();
    var kindOpts = '<option value="all">Any type</option>' + kinds.map(function (k) {
      return '<option value="' + esc(k) + '">' + esc(k) + "</option>";
    }).join("");
    var chips = M.DEALBREAKERS.map(function (d) {
      return '<label class="chip" data-chip="' + d.key + '"><input type="checkbox" value="' + d.key + '" data-test="chip-' + d.key + '">' + esc(d.label) + "</label>";
    }).join("");

    main.innerHTML =
      '<section class="wrap">' +
        '<div class="hero">' +
          '<p class="kicker">Demonstration · sample data · nothing is bookable</p>' +
          "<h1>A place that fits the trip you are actually taking.</h1>" +
          "<p>Twelve invented listings in four invented towns. Say what you cannot compromise on and the list only shows places that meet it, with the one drawback of each written out in plain words. Every price is the full price.</p>" +
        "</div>" +
        '<div class="searchbar" role="search">' +
          '<div class="search-top">' +
            '<div class="field search-text"><label for="q">Search</label>' +
              '<input id="q" data-test="search" type="text" autocomplete="off" placeholder="Try “quiet”, “desk”, “cabin”, “harbour”"></div>' +
            '<div class="field search-select"><label for="city">Town</label><select id="city" data-test="city">' + cityOpts + "</select></div>" +
            '<div class="field search-select"><label for="kind">Type</label><select id="kind" data-test="kind">' + kindOpts + "</select></div>" +
            '<div class="field search-guests"><label for="guests">Guests</label>' +
              '<input id="guests" data-test="guests" type="number" min="1" max="8" step="1" value="' + state.guests + '"></div>' +
            '<div class="field price-field"><label for="price">All-in per night, up to <span id="priceOut" data-test="price-out">' + money(state.maxAllIn) + "</span></label>" +
              '<input id="price" data-test="price" type="range" min="60" max="300" step="5" value="' + state.maxAllIn + '">' +
              '<div class="price-ends"><span>€60</span><span>€300</span></div></div>' +
          "</div>" +
          '<div class="chiprow" role="group" aria-label="Must-have requirements"><span class="chiprow-label">Must have</span>' + chips + "</div>" +
        "</div>" +
        '<div class="results-bar">' +
          '<p class="results-count" id="count" data-test="count" aria-live="polite"></p>' +
          '<div class="sortwrap"><label for="sort">Sort</label>' +
            '<select id="sort" data-test="sort">' +
              '<option value="recommended">Recommended</option>' +
              '<option value="price-asc">All-in price, low to high</option>' +
              '<option value="price-desc">All-in price, high to low</option>' +
              '<option value="sleeps">Sleeps, most first</option>' +
            "</select></div>" +
        "</div>" +
        '<div id="results" data-test="results"></div>' +
      "</section>";

    $("#q").addEventListener("input", function (e) { state.q = e.target.value; updateResults(); });
    $("#city").addEventListener("change", function (e) { state.city = e.target.value; updateResults(); });
    $("#kind").addEventListener("change", function (e) { state.kind = e.target.value; updateResults(); });
    $("#guests").addEventListener("input", function (e) {
      var v = parseInt(e.target.value, 10);
      state.guests = isNaN(v) ? 1 : Math.min(8, Math.max(1, v));
      updateResults();
    });
    $("#price").addEventListener("input", function (e) {
      state.maxAllIn = parseInt(e.target.value, 10);
      $("#priceOut").textContent = money(state.maxAllIn);
      updateResults();
    });
    $("#sort").addEventListener("change", function (e) { state.sort = e.target.value; updateResults(); });

    $$('[data-chip]').forEach(function (chip) {
      var input = $("input", chip);
      input.addEventListener("change", function () {
        var key = input.value;
        var i = state.dealbreakers.indexOf(key);
        if (input.checked && i === -1) { state.dealbreakers.push(key); }
        if (!input.checked && i !== -1) { state.dealbreakers.splice(i, 1); }
        chip.classList.toggle("on", input.checked);
        updateResults();
      });
    });

    updateResults();
  }

  function updateResults() {
    var box = $("#results");
    var list = results();
    var total = LIST.length;
    var countEl = $("#count");
    var p = price(LIST[0]);
    var active = activeDims().length;
    countEl.innerHTML = (!active
        ? "<strong>All " + total + " listings</strong>"
        : "<strong>" + list.length + "</strong> of " + total + " listings " + (list.length === 1 ? "passes" : "pass") + " your filters") +
      ' <span style="color:var(--ink-3)">· prices are all-in for ' + nights() + " night" + (nights() === 1 ? "" : "s") +
      " (" + prettyDate(state.checkIn) + " to " + prettyDate(state.checkOut) + ")</span>";

    if (!list.length) {
      box.innerHTML = emptyHTML();
      bindEmpty();
      return;
    }
    box.innerHTML = '<div class="grid" data-test="grid">' + list.map(cardHTML).join("") + "</div>";
  }

  function emptyHTML() {
    var dims = activeDims();
    var rows = dims.map(function (dim) {
      var others = dims.filter(function (d) { return d !== dim; });
      var n = LIST.filter(function (l) {
        return others.every(function (d) { return testDim(l, d); });
      }).length;
      var detail = n === 0
        ? "nothing in the sample survives the other filters either"
        : n + " listing" + (n === 1 ? "" : "s") + " would come back if this were relaxed";
      return "<li>" + esc(dimLabel(dim)) + " — " + detail + "</li>";
    }).join("");

    var suggestions = [];
    if (state.dealbreakers.length) {
      suggestions.push('<button class="btn ghost" data-fix="dealbreakers" data-test="fix-dealbreakers">Drop the must-haves</button>');
    }
    if (state.maxAllIn < 300) {
      suggestions.push('<button class="btn ghost" data-fix="price" data-test="fix-price">Raise the price ceiling to €300</button>');
    }
    if (state.q.trim()) {
      suggestions.push('<button class="btn ghost" data-fix="q" data-test="fix-q">Clear the search</button>');
    }
    suggestions.push('<button class="btn" data-fix="all" data-test="fix-all">Show every listing</button>');

    return '<div class="empty" data-test="empty-state">' +
      '<div class="glyph" aria-hidden="true">0</div>' +
      "<h2>No listing passes all of that</h2>" +
      "<p>What you have set rules out every place in this sample. In a working product this is where we would tell you which requirement is doing the damage, so the next search is a choice rather than a guess.</p>" +
      (rows ? '<ul style="text-align:left;max-width:520px;margin:18px auto 0;font-size:13.5px;color:var(--ink-2)">' + rows + "</ul>" : "") +
      '<div class="actions">' + suggestions.join("") + "</div>" +
      '<p class="hint">Nothing was searched online. This is a fixed set of 12 invented listings.</p>' +
      "</div>";
  }

  function bindEmpty() {
    $$("[data-fix]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var fix = btn.getAttribute("data-fix");
        if (fix === "all") {
          state.q = ""; state.city = "all"; state.kind = "all"; state.guests = 2;
          state.maxAllIn = 300; state.dealbreakers = []; state.sort = "recommended";
          viewBrowse();
          toast("All filters cleared");
          return;
        }
        if (fix === "dealbreakers") { state.dealbreakers = []; }
        if (fix === "price") { state.maxAllIn = 300; }
        if (fix === "q") { state.q = ""; }
        viewBrowse();
      });
    });
  }

  /* ---------------- listing detail ---------------- */

  function featureRows(l) {
    return M.DEALBREAKERS.map(function (d) {
      var has = l.features[d.key] === true;
      return "<li><span>" + esc(d.label) + "</span><span>" + (has ? "Yes" : '<span style="color:var(--ink-3);font-weight:400">No</span>') + "</span></li>";
    }).join("");
  }

  function viewListing(id) {
    var l = byId(id);
    if (!l) { viewMissing(); return; }
    var p = price(l);

    main.innerHTML =
      '<div class="wrap">' +
        '<p class="crumbs"><a href="#/">← All listings</a> <span aria-hidden="true">/</span> ' + esc(l.city) + " · " + esc(l.area) + "</p>" +
        '<div class="detail-grid">' +
          '<div class="detail">' +
            '<div class="detail-photo">' + photoBlock(l) + "</div>" +
            "<h1>" + esc(l.name) + "</h1>" +
            '<p class="sub">' + esc(l.city) + " · " + esc(l.area) + " · " + esc(l.kind) + " · sleeps " + l.sleeps + "</p>" +
            '<ul class="tagline">' +
              "<li>Fictional listing</li><li>Invented town</li><li>Sample price</li><li>Minimum " + l.minNights + " night" + (l.minNights > 1 ? "s" : "") + "</li>" +
            "</ul>" +
            '<div class="section honest" data-test="drawback">' +
              "<h2>The honest drawback</h2>" +
              "<p>" + esc(l.drawback) + "</p>" +
            "</div>" +
            '<div class="section"><h2>About this place</h2><p>' + esc(l.blurb) + "</p></div>" +
            '<div class="section"><h2>What is actually here</h2><ul class="facts">' + featureRows(l) + "</ul></div>" +
            '<div class="section"><h2>Arrival and check-in</h2>' +
              "<p>Check-in between <strong>" + esc(l.checkInFrom) + "</strong> and <strong>" + esc(l.checkInTo) + "</strong>. " + esc(l.lateRule) + "</p>" +
              '<p style="font-size:13px;color:var(--ink-3)">Arrival time is checked against this window when you fill in the request, which is one of the things this prototype is testing.</p>' +
            "</div>" +
            '<div class="section"><h2>Who it suits</h2><ul class="tagline">' +
              l.bestFor.map(function (b) { return "<li>Good for " + esc(b.toLowerCase()) + "</li>"; }).join("") +
              l.notFor.map(function (b) { return "<li>Not for " + esc(b.toLowerCase()) + "</li>"; }).join("") +
            "</ul></div>" +
            '<div class="section"><h2>Host</h2>' +
              "<p>" + esc(l.host) + ' <span style="color:var(--ink-3)">· ' + esc(l.hostLabel) + "</span></p>" +
              '<ul class="facts">' +
                "<li><span>Replies in</span><span>about " + l.responseHours + " hour" + (l.responseHours === 1 ? "" : "s") + "</span></li>" +
                "<li><span>Record</span><span>" + esc(l.cancelRecord) + "</span></li>" +
              "</ul>" +
              '<p style="font-size:12.5px;color:var(--ink-3);margin-top:10px">This host is a character in a demonstration, not a person. No message can be sent to them from here.</p>' +
            "</div>" +
          "</div>" +
          '<aside class="panel sticky" data-test="price-panel">' +
            '<p style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-3);font-weight:600;margin:0">' +
              p.nights + " night" + (p.nights > 1 ? "s" : "") + " · " + state.guests + " guest" + (state.guests > 1 ? "s" : "") + " · all-in</p>" +
            '<p class="big">' + money(p.total) + " <span>total</span></p>" +
            '<p class="price-all" style="margin:2px 0 0">' + money(p.perNight) + " per night · " + prettyDate(state.checkIn) + " to " + prettyDate(state.checkOut) + "</p>" +
            '<ul class="breakdown">' +
              "<li><span>Room, " + p.nights + " × " + money(l.nightly) + "</span><span>" + money(p.room) + "</span></li>" +
              "<li><span>Cleaning</span><span>" + money(p.cleaning) + "</span></li>" +
              "<li><span>Service, " + Math.round(l.serviceRate * 100) + "%</span><span>" + money(p.service) + "</span></li>" +
              "<li><span>Estimated tax, " + Math.round(l.taxRate * 100) + "%</span><span>" + money(p.tax) + "</span></li>" +
              '<li class="total"><span>Total, nothing added later</span><span>' + money(p.total) + "</span></li>" +
            "</ul>" +
            '<div class="excluded"><p>Not included</p><ul>' +
              "<li>Food, drink and anything you buy while you are there</li>" +
              "<li>Local visitor tax, which a real product would collect separately</li>" +
              "<li>Any deposit, which this sample does not model at all</li>" +
            "</ul></div>" +
            '<p style="margin-top:18px"><a class="btn" style="width:100%;text-align:center" href="#/book/' + esc(l.id) + '" data-test="to-booking">Request to book (simulated)</a></p>' +
            '<div class="notice-inline" data-test="detail-notice"><strong>Demonstration.</strong> No availability is checked, no request is sent and no payment is taken. Dates and prices are sample values.</div>' +
          "</aside>" +
        "</div>" +
      "</div>";
  }

  /* ---------------- booking request ---------------- */

  function arrivalCheck(l, timeStr) {
    if (!timeStr) { return { cls: "", text: "" }; }
    if (timeStr < l.checkInFrom) {
      return { cls: "warn", text: "Check-in opens at " + l.checkInFrom + ". You would be waiting, or the host might hold bags." };
    }
    if (timeStr > l.checkInTo) {
      return { cls: "warn", text: "Your arrival at " + timeStr + " is after this host's latest check-in (" + l.checkInTo + "). " + l.lateRule };
    }
    return { cls: "ok", text: "Arrival at " + timeStr + " sits inside the host's check-in window (" + l.checkInFrom + "–" + l.checkInTo + ")." };
  }

  function viewBook(id) {
    var l = byId(id);
    if (!l) { viewMissing(); return; }
    var d = draft[id] || (draft[id] = { name: "", checkIn: state.checkIn, checkOut: state.checkOut, guests: Math.min(state.guests, l.sleeps), arrival: "18:30", note: "", ack: false });
    var p = price(l);

    main.innerHTML =
      '<div class="wrap">' +
        '<p class="crumbs"><a href="#/listing/' + esc(l.id) + '">← ' + esc(l.name) + "</a> <span aria-hidden=\"true\">/</span> Booking request</p>" +
        '<div class="detail-grid" style="padding-top:10px">' +
          "<div>" +
            "<h1 style=\"font-size:clamp(26px,3.2vw,34px)\">Simulated booking request</h1>" +
            '<p class="sub" style="max-width:60ch">Fill this in to see what a request would look like. Nothing is sent, no host is contacted, and the form is not saved when you close the page.</p>' +
            '<div class="errors" data-test="form-errors" id="formErrors" hidden></div>' +
            '<form id="bookForm" novalidate style="margin-top:22px">' +
              '<div class="form-grid">' +
                '<label class="full"><span class="lbl">Name for this simulation</span>' +
                  '<input type="text" id="bk-name" data-test="bk-name" placeholder="Anything you like" value="' + esc(d.name) + '" autocomplete="off">' +
                  '<p class="hint-line">Please do not type real personal details. Nothing here is stored or transmitted.</p></label>' +
                '<label><span class="lbl">Check-in</span><input type="date" id="bk-in" data-test="bk-in" value="' + esc(d.checkIn) + '"></label>' +
                '<label><span class="lbl">Check-out</span><input type="date" id="bk-out" data-test="bk-out" value="' + esc(d.checkOut) + '"></label>' +
                '<label><span class="lbl">Guests</span><input type="number" id="bk-guests" data-test="bk-guests" min="1" max="' + l.sleeps + '" value="' + d.guests + '"></label>' +
                '<label><span class="lbl">Arrival time</span><input type="time" id="bk-arrival" data-test="bk-arrival" value="' + esc(d.arrival) + '"></label>' +
                '<label class="full"><span class="lbl">Note to the host (optional)</span>' +
                  '<textarea id="bk-note" data-test="bk-note" placeholder="Sample note, for example: arriving by train, one small dog.">' + esc(d.note) + "</textarea></label>" +
                '<div class="full arrival-note" id="arrivalNote" data-test="arrival-note"></div>' +
                '<label class="checkline full"><input type="checkbox" id="bk-ack" data-test="bk-ack"' + (d.ack ? " checked" : "") + ">" +
                  "<span>I understand this is a demonstration: no booking will exist, no payment is taken, and no data leaves this page.</span></label>" +
              "</div>" +
              '<p style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap">' +
                '<button class="btn" type="submit" data-test="submit-booking">Send simulated request</button>' +
                '<a class="btn ghost" href="#/listing/' + esc(l.id) + '">Back to the listing</a>' +
              "</p>" +
            "</form>" +
          "</div>" +
          '<aside class="panel sticky" data-test="book-summary">' +
            '<h2 style="font-size:15px;letter-spacing:.04em;text-transform:uppercase;color:var(--ink-3)">You are asking for</h2>' +
            "<p style=\"font-family:var(--serif);font-size:22px;margin:8px 0 0\">" + esc(l.name) + "</p>" +
            '<p class="card-area">' + esc(l.city) + " · " + esc(l.area) + "</p>" +
            '<ul class="breakdown" id="bookTotals">' +
              "<li><span>Room, " + p.nights + " × " + money(l.nightly) + "</span><span>" + money(p.room) + "</span></li>" +
              "<li><span>Cleaning</span><span>" + money(p.cleaning) + "</span></li>" +
              "<li><span>Service</span><span>" + money(p.service) + "</span></li>" +
              "<li><span>Estimated tax</span><span>" + money(p.tax) + "</span></li>" +
              '<li class="total"><span>Total</span><span>' + money(p.total) + "</span></li>" +
            "</ul>" +
            '<div class="excluded"><p>Charged in this demo</p><ul><li>Nothing. There is no payment step.</li></ul></div>' +
            '<div class="notice-inline"><strong>No payment.</strong> No card details are asked for, and no money can move from this page.</div>' +
          "</aside>" +
        "</div>" +
      "</div>";

    var form = $("#bookForm");
    var note = $("#arrivalNote");
    function refreshArrival() {
      var a = arrivalCheck(l, $("#bk-arrival").value);
      note.className = "full arrival-note " + a.cls;
      note.textContent = a.text || "Add an arrival time to see whether it fits the host's check-in window.";
      note.hidden = false;
    }
    $("#bk-arrival").addEventListener("input", refreshArrival);
    refreshArrival();

    $("#bk-in").addEventListener("change", function () {
      state.checkIn = this.value;
      if (nights() < 1) { state.checkOut = iso(addDays(new Date(this.value + "T00:00:00"), 1)); $("#bk-out").value = state.checkOut; }
      repaintTotals();
    });
    $("#bk-out").addEventListener("change", function () { state.checkOut = this.value; repaintTotals(); });

    function repaintTotals() {
      var q = price(l);
      $("#bookTotals").innerHTML =
        "<li><span>Room, " + q.nights + " × " + money(l.nightly) + "</span><span>" + money(q.room) + "</span></li>" +
        "<li><span>Cleaning</span><span>" + money(q.cleaning) + "</span></li>" +
        "<li><span>Service</span><span>" + money(q.service) + "</span></li>" +
        "<li><span>Estimated tax</span><span>" + money(q.tax) + "</span></li>" +
        '<li class="total"><span>Total</span><span>' + money(q.total) + "</span></li>";
    }

    form.addEventListener("input", function () {
      var box = $("#formErrors");
      if (box && !box.hidden) { box.hidden = true; }
    });
    form.addEventListener("change", function () {
      var box = $("#formErrors");
      if (box && !box.hidden) { box.hidden = true; }
    });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var name = $("#bk-name").value.trim();
      var cin = $("#bk-in").value;
      var cout = $("#bk-out").value;
      var g = parseInt($("#bk-guests").value, 10);
      var arrival = $("#bk-arrival").value;
      var ack = $("#bk-ack").checked;
      var errs = [];

      if (name.length < 2) { errs.push("Add a name, real or invented, so the confirmation has something to show."); }
      if (!cin || !cout) { errs.push("Both dates are needed."); }
      else {
        var n = Math.round((new Date(cout + "T00:00:00") - new Date(cin + "T00:00:00")) / 86400000);
        if (n < 1) { errs.push("Check-out has to be after check-in."); }
        else if (n < l.minNights) { errs.push("This place has a " + l.minNights + "-night minimum, so " + n + " night" + (n > 1 ? "s" : "") + " is too short."); }
      }
      if (isNaN(g) || g < 1 || g > l.sleeps) { errs.push("This place sleeps " + l.sleeps + ", so the guest count has to be between 1 and " + l.sleeps + "."); }
      if (!arrival) { errs.push("An arrival time is needed: it is checked against the host's check-in window."); }
      if (!ack) { errs.push("Tick the line confirming you know this is a demonstration."); }

      if (errs.length) {
        var box = $("#formErrors");
        box.hidden = false;
        box.innerHTML = "<strong>Nothing was sent. " + errs.length + " thing" + (errs.length > 1 ? "s" : "") + " still to fix:</strong><ul>" +
          errs.map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") + "</ul>";
        box.scrollIntoView({ block: "center" });
        return;
      }

      draft[id] = { name: name, checkIn: cin, checkOut: cout, guests: g, arrival: arrival, note: $("#bk-note").value, ack: ack };
      state.checkIn = cin; state.checkOut = cout; state.guests = g;
      lastConfirm = {
        ref: "SIM-" + Date.now().toString(36).slice(-4).toUpperCase() + "-DEMO",
        listing: l, name: name, guests: g, arrival: arrival,
        checkIn: cin, checkOut: cout, note: $("#bk-note").value, quote: price(l),
        arrivalFit: arrivalCheck(l, arrival)
      };
      location.hash = "#/confirmed/" + lastConfirm.ref;
    });
  }

  /* ---------------- confirmation ---------------- */

  function viewConfirm(ref) {
    var c = lastConfirm;
    if (!c || c.ref !== ref) {
      main.innerHTML = '<div class="wrap"><div class="empty"><h2>That confirmation is not in memory</h2>' +
        "<p>This demo keeps no records. Reloading or opening a link directly means there is nothing to show.</p>" +
        '<div class="actions"><a class="btn" href="#/">Back to the listings</a></div></div></div>';
      return;
    }
    var q = c.quote;
    main.innerHTML =
      '<div class="wrap"><div class="confirm" data-test="confirmation">' +
        '<div class="seal" aria-hidden="true">✓</div>' +
        "<h1>Simulated request only. Nothing was sent.</h1>" +
        '<p class="lede">This screen exists so the flow can be reviewed end to end. It is not a booking, a hold, a quote or a contract.</p>' +
        '<div class="sim-banner" data-test="confirm-notice"><strong>Read this once more.</strong>' +
          "No booking exists. No host was contacted. No payment was taken and no card was asked for. " +
          "The listing, the host and the price are invented. Reload the page and every trace of this disappears." +
        "</div>" +
        '<ul class="receipt">' +
          "<li><span>Simulation reference</span><span>" + esc(c.ref) + "</span></li>" +
          "<li><span>Place</span><span>" + esc(c.listing.name) + ", " + esc(c.listing.city) + " (fictional)</span></li>" +
          "<li><span>Host</span><span>" + esc(c.listing.host) + " (fictional)</span></li>" +
          "<li><span>Dates</span><span>" + prettyDate(c.checkIn) + " to " + prettyDate(c.checkOut) + " · " + q.nights + " night" + (q.nights > 1 ? "s" : "") + "</span></li>" +
          "<li><span>Guests</span><span>" + c.guests + "</span></li>" +
          "<li><span>Arrival</span><span>" + esc(c.arrival) + " · " + (c.arrivalFit.cls === "ok" ? "inside the check-in window" : "outside the check-in window") + "</span></li>" +
          "<li><span>Name given</span><span>" + esc(c.name) + " (not stored)</span></li>" +
          "<li><span>Total if this were real</span><span>" + money(q.total) + " all-in</span></li>" +
          "<li><span>Paid</span><span>Nothing</span></li>" +
        "</ul>" +
        '<div class="next-steps"><h2>What a real product would still have to do here</h2><ol>' +
          "<li>Check availability against the host's live calendar, which this demo has no concept of.</li>" +
          "<li>Send the request to a verified host, who would accept or decline within a stated time.</li>" +
          "<li>Authorise a payment method at request time and capture it on acceptance, with a written cancellation policy.</li>" +
          "<li>Issue a contract, a receipt and the local visitor tax line that the price panel lists as not included.</li>" +
        "</ol></div>" +
        '<div class="actions">' +
          '<a class="btn" href="#/">Browse the sample listings</a>' +
          '<a class="btn ghost" href="#/listing/' + esc(c.listing.id) + '">Look at the listing again</a>' +
        "</div>" +
      "</div></div>";
  }

  /* ---------------- about + fallback ---------------- */

  function viewAbout() {
    main.innerHTML =
      '<div class="wrap"><div class="about">' +
        '<p class="kicker" style="font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);font-weight:600;margin:0 0 12px">About this demo</p>' +
        "<h1>What this is, and what it is not</h1>" +
        '<div class="callout" data-test="about-notice"><p><strong>Demonstration build.</strong> Sample data only. Nothing can be booked, no payment is taken, and no information you type is stored or sent anywhere.</p></div>' +
        "<h2>What works</h2><ul>" +
          "<li>Browsing twelve listings, with text search across name, town, type and description.</li>" +
          "<li>Filters that really filter: town, type, guest count, an all-in nightly price ceiling, and eight must-have requirements.</li>" +
          "<li>A listing detail view with the full price breakdown, the features checklist and the arrival window.</li>" +
          "<li>A booking request form that validates, checks your arrival time against the host's check-in window, and ends on a confirmation screen.</li>" +
          "<li>An empty state that explains which filter removed the last listing.</li>" +
        "</ul>" +
        "<h2>What is deliberately absent</h2><ul>" +
          "<li>No accounts, no sign-in, no saved searches, no stored bookings. Reloading clears everything.</li>" +
          "<li>No server, no network requests, no analytics, no cookies.</li>" +
          "<li>No payments, no card fields, no payouts, no invoices.</li>" +
          "<li>No availability calendar, no real photos, no maps, no reviews, no messaging.</li>" +
          "<li>No real people or places. The towns (Vellhaven, Ferrow Quay, Larch Hollow, Ostmere), the hosts and the prices are invented, and the towns do not correspond to anywhere.</li>" +
        "</ul>" +
        "<h2>Why the prices look the way they do</h2>" +
        "<p>Every price is shown all-in: room, cleaning, service and estimated tax in one number, with the split still visible. A separate panel says what is <em>not</em> included. That is a deliberate design position, not an accident of the prototype.</p>" +
        "<h2>How to read the honest drawback</h2>" +
        "<p>Each listing carries one plainly written drawback. In this sample they are hand-written. In a product they would have to come from a process that cannot be gamed by the host, which is a harder problem than it looks.</p>" +
        '<p style="margin-top:26px"><a class="btn ghost" href="#/">Back to the listings</a></p>' +
      "</div></div>";
  }

  function viewMissing() {
    main.innerHTML = '<div class="wrap"><div class="empty" style="margin-top:40px"><h2>That listing is not in the sample</h2>' +
      "<p>There are twelve invented listings. This address does not point at one of them.</p>" +
      '<div class="actions"><a class="btn" href="#/">Back to the listings</a></div></div></div>';
  }

  /* ---------------- router ---------------- */

  function route() {
    var raw = (location.hash || "#/").replace(/^#\/?/, "");
    var parts = raw.split("/");
    var view = parts[0] || "";
    var arg = decodeURIComponent(parts[1] || "");

    if (view === "listing" && arg) { viewListing(arg); }
    else if (view === "book" && arg) { viewBook(arg); }
    else if (view === "confirmed" && arg) { viewConfirm(arg); }
    else if (view === "about") { viewAbout(); }
    else if (view === "") { viewBrowse(); }
    else { viewMissing(); }

    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }

  window.addEventListener("hashchange", route);
  route();
})();
