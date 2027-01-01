(() => {
  const cfg = window.DEAR_STUDIO || {}, form = document.getElementById("more"), KEY = "dear-studio-answers";
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) if (v !== undefined && v !== false) k in n && k !== "form" ? (n[k] = v) : n.setAttribute(k, v);
    n.append(...kids.filter(Boolean)); return n;
  };
  const all = window.DS_QUESTIONS.flatMap(s => s.items);
  const read = () => {
    const d = new FormData(form), a = {};
    all.forEach(q => { a[q.k] = q.type === "many" ? d.getAll(q.k) : (d.get(q.k) || "").trim(); });
    return a;
  };
  const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } },
    set(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch {} },
    clear() { try { localStorage.removeItem(KEY); } catch {} } };
  const saved = store.get();

  const field = q => {
    const id = "q-" + q.k, hint = q.hint && el("p", { className: "hint", id: id + "-hint", textContent: q.hint });
    const err = el("em", { id: id + "-err" }), desc = [hint && id + "-hint", id + "-err"].filter(Boolean).join(" ");
    const title = q.q + (q.req ? "" : " (optional)");
    if (q.options) {
      const chips = el("div", { className: "chips" }, ...q.options.map(o => el("label", {},
        el("input", { type: q.type === "one" ? "radio" : "checkbox", name: q.k, value: o, checked: [].concat(saved[q.k] || []).includes(o) }), el("span", { textContent: o }))));
      return el("fieldset", { className: "q", "aria-describedby": desc }, el("legend", { textContent: title }), hint, chips, err);
    }
    const input = el(q.type === "long" ? "textarea" : "input", { id, name: q.k, "aria-describedby": desc, autocomplete: q.auto || "off" });
    if (q.type === "long") input.rows = 3; else input.type = q.type === "email" ? "email" : "text";
    input.value = saved[q.k] || "";
    return el("div", { className: "q" }, el("label", { htmlFor: id, textContent: title }), hint, input, err);
  };
  const status = el("p", { id: "more-status", role: "status" });
  const online = !!cfg.formEndpoint;
  const send = el("button", { className: "btn cream", type: "submit", textContent: online ? "Send my answers" : "Copy my answers" });
  form.append(...window.DS_QUESTIONS.map(s => el("section", { className: "card" }, el("h2", { textContent: s.title }), ...s.items.map(field))),
    el("label", { className: "trap", "aria-hidden": "true" }, "Leave this empty", el("input", { type: "text", name: "_gotcha", tabIndex: -1, autocomplete: "off" })),
    el("section", { className: "finish" }, el("h2", { textContent: "That’s everything" }),
      el("p", { textContent: online ? "I’ll read every answer, then send you a creative brief to approve." : "Copy your answers, then paste them into your reply to my email. I’ll send back a creative brief to approve." }), send, status));

  const errorFor = (q, a) => {
    const v = a[q.k];
    if (q.req && !v.length) return q.type === "one" ? "Choose the closest one." : "I need this one to write your brief.";
    if (q.type === "email" && v && !form.elements[q.k].checkValidity()) return "That email doesn’t look complete.";
    return "";
  };
  const show = (q, msg) => {
    document.getElementById("q-" + q.k + "-err").textContent = msg;
    const i = document.getElementById("q-" + q.k);
    if (i) msg ? i.setAttribute("aria-invalid", "true") : i.removeAttribute("aria-invalid");
  };
  form.addEventListener("input", e => {
    const q = all.find(x => x.k === e.target.name); if (!q) return;
    if (q.max && e.target.checked && form.querySelectorAll(`[name=${q.k}]:checked`).length > q.max) e.target.checked = false;
    const a = read(); store.set(a);
    if (document.getElementById("q-" + q.k + "-err").textContent) show(q, errorFor(q, a));
    status.textContent = "";
  });
  const asText = a => "Dear Studio, here are my answers.\n\n" + all.filter(q => a[q.k].length).map(q => `» ${q.label}\n${[].concat(a[q.k]).join(", ")}`).join("\n\n");

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const a = read(), bad = all.filter(q => { const m = errorFor(q, a); show(q, m); return m; });
    if (bad.length) {
      status.textContent = bad.length === 1 ? "One answer is still missing." : `${bad.length} answers are still missing.`;
      (document.getElementById("q-" + bad[0].k) || form.querySelector(`[name=${bad[0].k}]`)).focus(); return;
    }
    if (form.elements._gotcha.value) return;
    const text = asText(a);
    if (online) {
      send.disabled = true; status.textContent = "Sending…";
      try {
        const r = await fetch(cfg.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ _subject: `Video answers from ${a.business}`, name: a.name, email: a.email, message: text }) });
        if (!r.ok) throw 0;
        store.clear(); status.textContent = "Answers sent. Your creative brief is next."; send.hidden = true;
      } catch { status.textContent = "That didn’t send. Your answers are saved here, so please try again."; }
      send.disabled = false;
    } else {
      try { await navigator.clipboard.writeText(text); status.textContent = "Copied. Now paste them into your reply to my email."; }
      catch {
        document.getElementById("manual")?.remove();
        const t = el("textarea", { id: "manual", readOnly: true, value: text, "aria-label": "Your answers" });
        status.textContent = "Your browser blocked copying. Select and copy the text below."; status.after(t); t.select();
      }
    }
  });
})();
