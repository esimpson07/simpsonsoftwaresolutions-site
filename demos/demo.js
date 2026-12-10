/* Shared behavior for the demo sites.
   Everything here runs in the browser only. Nothing is sent anywhere. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var money = function (n) { return "$" + n.toFixed(2); };

  /* Status message */
  var toast = document.createElement("div");
  toast.className = "ss-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  document.body.appendChild(toast);
  var toastTimer;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("on"); }, 3600);
  }

  /* Links and buttons that are not wired to anything in a demo */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-msg]");
    if (el) { e.preventDefault(); say(el.getAttribute("data-msg")); return; }
    var a = e.target.closest('a[href="#"]');
    if (a && !a.hasAttribute("data-job")) { e.preventDefault(); say("Demo only: this link isn't connected."); }
  });

  /* Toggle groups: one button pressed at a time.
     The first pressed button's style is the "on" style; any other button's style is "off". */
  $$("[data-toggle]").forEach(function (group) {
    var buttons = $$("button", group);
    var on = buttons.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; })[0] || buttons[0];
    var off = buttons.filter(function (b) { return b !== on; })[0];
    if (!off) return;
    var onStyle = on.getAttribute("style"), offStyle = off.getAttribute("style");
    buttons.forEach(function (b) {
      b.type = "button";
      b.setAttribute("aria-pressed", String(b === on));
      b.addEventListener("click", function () {
        buttons.forEach(function (x) {
          x.setAttribute("aria-pressed", String(x === b));
          x.setAttribute("style", x === b ? onStyle : offStyle);
        });
        var target = group.getAttribute("data-filter");
        if (target) {
          var v = b.getAttribute("data-value") || "all";
          $$(target).forEach(function (item) {
            var cats = (item.getAttribute("data-cat") || "").split(" ");
            item.hidden = !(v === "all" || cats.indexOf(v) > -1);
          });
        }
        if (group.hasAttribute("data-announce")) say(b.textContent.trim() + " selected");
      });
    });
  });

  /* Search box that filters rows */
  $$("[data-search]").forEach(function (input) {
    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      $$(input.getAttribute("data-search")).forEach(function (row) {
        row.hidden = q !== "" && row.textContent.toLowerCase().indexOf(q) === -1;
      });
    });
  });

  /* Forms: check required fields, then show a success message. No data leaves the page. */
  $$("form[data-demo-form]").forEach(function (form) {
    form.noValidate = false;
    $$("input, select, textarea", form).forEach(function (f) {
      if (f.type === "file" || f.hasAttribute("data-optional")) return;
      f.required = true;
      if (!f.type || f.type === "text") {
        var ph = (f.getAttribute("placeholder") || "") + " " + (f.closest("label") ? f.closest("label").textContent : "");
        if (/@|email/i.test(ph)) f.type = "email";
        else if (/phone|mobile/i.test(ph)) { f.type = "tel"; f.setAttribute("autocomplete", "tel"); }
      }
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var msg = form.getAttribute("data-demo-form") || "Thanks, your request is in.";
      var files = $$('input[type="file"]', form).reduce(function (n, f) { return n + f.files.length; }, 0);
      var box = document.createElement("div");
      box.className = "ss-success";
      box.setAttribute("role", "status");
      box.setAttribute("tabindex", "-1");
      box.innerHTML = esc(msg) + (files ? " (" + files + " photo" + (files > 1 ? "s" : "") + " attached)" : "") +
        "<small>Demo only: nothing was sent. On a real site this would go to the business by email or text.</small>";
      form.innerHTML = "";
      form.appendChild(box);
      box.focus();
    });
  });

  /* Photo pickers: preview locally, enforce a max count */
  $$('input[type="file"]').forEach(function (input) {
    input.addEventListener("change", function () {
      var max = +input.getAttribute("data-max") || 10;
      if (input.files.length > max) { say("Please pick up to " + max + " photos."); input.value = ""; return; }
      var holder = input.closest("form") && $("[data-previews]", input.closest("form"));
      if (holder) {
        $$(".ss-thumb-wrap", holder).forEach(function (n) { n.remove(); });
        Array.prototype.forEach.call(input.files, function (f) {
          var wrap = document.createElement("div");
          wrap.className = "ss-thumb-wrap";
          wrap.setAttribute("style", "width:72px;height:72px;border-radius:14px;overflow:hidden;background:#DCE3F5");
          var img = document.createElement("img");
          img.className = "ss-thumb";
          img.alt = f.name;
          img.src = URL.createObjectURL(f);
          wrap.appendChild(img);
          holder.insertBefore(wrap, holder.lastElementChild);
        });
      }
      if (input.files.length) say(input.files.length + " photo" + (input.files.length > 1 ? "s" : "") + " ready to attach");
    });
  });

  /* Order-ahead cart */
  $$("[data-cart]").forEach(function (cart) {
    var lines = $("[data-lines]", cart), items = {};
    var lineStyle = lines.getAttribute("data-line-style") || "display:flex;justify-content:space-between;gap:12px;align-items:center";
    var btnStyle = lines.getAttribute("data-btn-style") || "font:inherit;min-width:44px;min-height:44px;border:1px solid currentColor;background:transparent;color:inherit";
    function render() {
      var total = 0, keys = Object.keys(items).filter(function (k) { return items[k].q > 0; });
      lines.innerHTML = keys.length ? "" : '<p style="margin:0;opacity:.85">' + esc(lines.getAttribute("data-empty") || "Nothing added yet.") + "</p>";
      keys.forEach(function (k) {
        var it = items[k];
        total += it.q * it.p;
        var row = document.createElement("div");
        row.setAttribute("style", lineStyle);
        row.innerHTML = "<span>" + it.q + " × " + esc(k) + "</span><span style=\"display:flex;gap:8px;align-items:center\"><span>" +
          money(it.q * it.p) + '</span><button type="button" style="' + btnStyle + '" aria-label="Remove one ' + esc(k) + '">−</button></span>';
        row.querySelector("button").addEventListener("click", function () { it.q -= 1; render(); });
        lines.appendChild(row);
      });
      $$("[data-total]", document).forEach(function (t) { if (cart.contains(t) || t.closest("[data-cart]") === null) t.textContent = money(total); });
      cart.setAttribute("data-sum", total);
    }
    $$("[data-add]").forEach(function (btn) {
      btn.type = "button";
      btn.addEventListener("click", function () {
        var parts = btn.getAttribute("data-add").split("|"), name = parts[0], price = parseFloat(parts[1]);
        items[name] = items[name] || { q: 0, p: price };
        items[name].q += 1;
        render();
        say(name + " added · " + money(+cart.getAttribute("data-sum")));
      });
    });
    $$("[data-checkout]", cart).forEach(function (btn) {
      btn.type = "button";
      btn.addEventListener("click", function () {
        if (!(+cart.getAttribute("data-sum") > 0)) { say("Add something to your order first."); return; }
        say(btn.getAttribute("data-checkout"));
      });
    });
    render();
  });

  /* Live sample data for the dashboards */
  var live = $$("[data-live]"), counts = $$("[data-count]");
  if (live.length || counts.length) {
    setInterval(function () {
      live.forEach(function (el) {
        var min = +el.getAttribute("data-min"), max = +el.getAttribute("data-max"), dec = +(el.getAttribute("data-dec") || 0);
        var cur = parseFloat(el.textContent.replace(/,/g, "")) || min;
        var next = Math.min(max, Math.max(min, cur + (Math.random() - 0.5) * (max - min) * 0.35));
        el.textContent = next.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
      });
      counts.forEach(function (el) {
        if (Math.random() < +(el.getAttribute("data-count") || 0.5)) {
          var n = parseInt(el.textContent.replace(/,/g, ""), 10) + 1;
          el.textContent = n.toLocaleString("en-US");
        }
      });
      $$("[data-updated]").forEach(function (el) { el.textContent = "updated just now"; });
    }, 2000);
  }
  $$("[data-clock]").forEach(function (el) {
    var tick = function () { el.textContent = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).toUpperCase(); };
    tick(); setInterval(tick, 15000);
  });

  /* CSV export, built in the browser */
  function csvCell(s) { s = String(s).replace(/\s+/g, " ").trim(); return /[",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  $$("[data-export]").forEach(function (btn) {
    btn.type = "button";
    btn.addEventListener("click", function () {
      var sel = btn.getAttribute("data-export"), rows = [];
      $$(sel).forEach(function (el) {
        if (el.tagName === "TABLE") {
          $$("tr", el).forEach(function (tr) { if (!tr.hidden) rows.push($$("th,td", tr).map(function (c) { return csvCell(c.innerText); })); });
        } else if (!el.hidden) {
          rows.push(el.innerText.split("\n").filter(function (s) { return s.trim(); }).map(csvCell));
        }
      });
      var blob = new Blob([rows.map(function (r) { return r.join(","); }).join("\r\n")], { type: "text/csv" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = btn.getAttribute("data-filename") || "export.csv";
      document.body.appendChild(a); a.click(); a.remove();
      say("Downloaded " + a.download + " (sample data)");
    });
  });
  $$("[data-print]").forEach(function (b) { b.type = "button"; b.addEventListener("click", function () { window.print(); }); });

  /* Machine picker (floor map) */
  $$("[data-machine]").forEach(function (btn, i, all) {
    btn.type = "button";
    btn.addEventListener("click", function () {
      var m = JSON.parse(btn.getAttribute("data-machine")), panel = $("[data-machinepanel]");
      all.forEach(function (b) { b.classList.toggle("is-sel", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
      Object.keys(m).forEach(function (k) {
        var f = $('[data-f="' + k + '"]', panel);
        if (f) f.textContent = m[k];
      });
      var st = $('[data-f="status"]', panel);
      if (st && m.color) { st.style.color = m.color; st.style.borderColor = m.color; }
      var g = $("[data-gauge]", panel);
      if (g) g.setAttribute("stroke-dasharray", (m.pct || 0) + " 100");
    });
  });

  /* Job detail panels */
  function fill(panel, job) {
    Object.keys(job).forEach(function (k) {
      var f = $('[data-f="' + k + '"]', panel);
      if (!f) return;
      var v = job[k];
      if (Array.isArray(v)) {
        f.innerHTML = v.map(function (item) {
          var item2 = Array.isArray(item) ? item : [item];
          var tplName = k === "steps" ? "step-" + item2[item2.length - 1] : k;
          var tpl = $('template[data-t="' + tplName + '"]', panel);
          if (!tpl) return "";
          return tpl.innerHTML.replace(/\{(\d)\}/g, function (_, n) { return esc(item2[+n] == null ? "" : item2[+n]); });
        }).join("");
      } else if (k === "pct") {
        f.style.width = v;
      } else {
        f.textContent = v;
      }
    });
  }
  window.ssFill = fill;
  $$("[data-job]").forEach(function (row, i, all) {
    var open = function (e) {
      if (e) e.preventDefault();
      var panel = $("[data-jobpanel]");
      if (!panel) return;
      all.forEach(function (r) { r.classList.toggle("is-sel", r === row); });
      fill(panel, JSON.parse(row.getAttribute("data-job")));
      if (window.innerWidth < 820) panel.scrollIntoView({ block: "start" });
    };
    var trigger = row.matches("a, button") ? row : $("button", row);
    if (trigger) trigger.addEventListener("click", open);
  });

  /* Notes added to a job (kept on this page only) */
  $$("form[data-note]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = $("textarea, input", form), text = input.value.trim();
      if (!text) { input.focus(); return; }
      var list = $("[data-f=\"notes\"]", form.closest("[data-jobpanel]") || document);
      var tpl = $('template[data-t="notes"]', form.closest("[data-jobpanel]") || document);
      if (list && tpl) list.insertAdjacentHTML("beforeend", tpl.innerHTML.replace("{0}", "You · just now").replace("{1}", esc(text)));
      input.value = "";
      say("Note added (demo only, not saved)");
    });
  });

  /* Mock sign-in */
  function show(view) {
    $$("[data-view]").forEach(function (v) { v.hidden = v.getAttribute("data-view") !== view; });
    window.scrollTo(0, 0);
    var h = $('[data-view="' + view + '"] h1, [data-view="' + view + '"] h2');
    if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
  }
  $$("form[data-login]").forEach(function (form) {
    $$("input", form).forEach(function (f) { f.required = true; });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var lookup = form.getAttribute("data-login");
      if (lookup === "repair") {
        var id = $("[name=repair]", form).value.trim().toUpperCase(), last = $("[name=last]", form).value.trim().toLowerCase();
        var match = $$("[data-job]").filter(function (r) {
          var j = JSON.parse(r.getAttribute("data-job"));
          return j.id === id && j.last.toLowerCase() === last;
        })[0];
        var err = $("[data-login-error]", form);
        if (!match) { err.hidden = false; return; }
        err.hidden = true;
        match.querySelector("button").click();
        say("Signed in. Showing repair " + id + ".");
        return;
      }
      show("app");
    });
  });
  $$("[data-signout]").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); show("login"); say("Signed out"); });
  });
})();

/* ZIP code check (sample list only) */
(function () {
  var zones = { "00000": ["same-day", "#2C6B1F"], "11111": ["next-day", "#1B3FA0"] };
  Array.prototype.forEach.call(document.querySelectorAll("form[data-zip]"), function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var zip = form.zip.value, out = form.parentNode.querySelector("[data-zip-result]"), z = zones[zip];
      out.style.color = z ? z[1] : "#7A2A14";
      out.textContent = z ? "Yes, " + zip + " gets " + z[0] + " service (sample result)."
        : zip + " isn't on the sample list. A real site would check the actual service area.";
    });
  });
})();
