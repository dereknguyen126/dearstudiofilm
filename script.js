(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const cfg = window.DEAR_STUDIO || {};

  /* ---------- Silent previews ---------- */
  const loops = [...document.querySelectorAll("video[data-loop]")];
  const motionBtn = $("#motion");
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const visible = new Set();
  const sync = () => {
    const stop = paused || player.open;
    loops.forEach(v => (!stop && visible.has(v)) ? v.play().catch(() => {}) : v.pause());
    motionBtn.textContent = paused ? "Play previews" : "Pause previews";
  };

  /* ---------- Film player ---------- */
  const player = $("#player"), screen = $("#screen");
  document.querySelectorAll("[data-vimeo]").forEach(b => b.addEventListener("click", () => {
    $("#player-title").textContent = b.dataset.title;
    const frame = document.createElement("iframe");
    frame.src = `https://player.vimeo.com/video/${b.dataset.vimeo}?autoplay=1&title=0&byline=0&portrait=0&dnt=1`;
    frame.title = b.dataset.title;
    frame.allow = "autoplay; fullscreen; picture-in-picture";
    screen.replaceChildren(frame);
    player.showModal();
    sync();
  }));
  $("#close").addEventListener("click", () => player.close());
  $("#player-enquire").addEventListener("click", () => player.close());
  player.addEventListener("click", e => { if (e.target === player) player.close(); });
  player.addEventListener("close", () => {
    screen.replaceChildren(); sync();
  });

  motionBtn.removeAttribute("aria-pressed");
  motionBtn.addEventListener("click", () => { paused = !paused; sync(); });
  const io = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? visible.add(e.target) : visible.delete(e.target));
    sync();
  }, { threshold: 0.2 });
  loops.forEach(v => io.observe(v));
  sync();

  /* ---------- The enquiry writes itself as a letter ---------- */
  const form = $("#form"), letter = $("#letter"), status = $("#status"), send = $("#send");
  const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a.at(-1);

  const read = () => {
    const d = new FormData(form), g = k => (d.get(k) || "").trim();
    let when = g("when");
    if (when === "date") {
      const [y, m, day] = g("date").split("-").map(Number);
      when = y ? "by " + new Date(y, m - 1, day).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" }) : "";
    }
    return { type: g("type"), goal: g("goal"), business: g("business"), link: g("link"), platforms: d.getAll("platform"), when, story: g("story"), budget: g("budget"), name: g("name"), email: g("email") };
  };

  // Paragraphs of [text, isBlank] pieces. Blanks show on the page but are left out of what gets sent.
  const compose = a => {
    const p = [[["Dear Studio,"]]];
    p.push(a.type ? [[`I’d like to make ${a.type}.`]] : [["I’d like to make…", 1]]);
    p.push(a.goal ? [[`I’d like it to ${a.goal}.`]] : [["I’d like it to…", 1]]);
    p.push(a.platforms.length ? [[`People will watch it on ${list(a.platforms)}.`]] : [["People will watch it on…", 1]]);
    p.push(a.when ? [[`I need it ${a.when}.`]] : [["I need it…", 1]]);
    if (a.business || a.link) p.push([[a.business && a.link ? `My business is ${a.business} (${a.link}).` : a.business ? `My business is ${a.business}.` : `You can find me at ${a.link}`]]);
    if (a.story) p.push([[a.story]]);
    if (a.budget) p.push([[`My budget is around ${a.budget}.`]]);
    p.push([["What would you suggest?"]]);
    p.push([[a.name || "Your name", !a.name], ["\n"], [a.email || "Your email", !a.email]]);
    return p;
  };
  const asText = a => compose(a).map(p => p.filter(([, blank]) => !blank).map(([t]) => t).join("").trim()).filter(Boolean).join("\n\n");

  const render = () => {
    letter.replaceChildren(...compose(read()).map(parts => {
      const el = document.createElement("p");
      parts.forEach(([t, blank]) => {
        const s = document.createElement("span");
        if (blank) s.className = "blank";
        s.textContent = t; el.append(s);
      });
      return el;
    }));
  };

  const dateField = $("#date-field");
  form.addEventListener("input", e => {
    dateField.hidden = form.elements.when.value !== "date";
    if (e.target.hasAttribute("aria-invalid")) check(e.target);
    status.textContent = "";
    render();
  });
  form.addEventListener("reset", () => setTimeout(() => { dateField.hidden = true; render(); }));

  const check = el => {
    const ok = el.checkValidity();
    ok ? el.removeAttribute("aria-invalid") : el.setAttribute("aria-invalid", "true");
    $("#err-" + el.name).textContent = ok ? "" : el.name === "name" ? "Add your name so I know who’s writing."
      : el.value ? "That email doesn’t look complete." : "Add an email so I can reply.";
    return ok;
  };

  const mode = cfg.formEndpoint ? "form" : cfg.email ? "email" : "instagram";
  if (mode === "email") $("#send-note").textContent = "Opens in your mail app, ready to send.";
  if (mode === "instagram") {
    send.textContent = "Copy letter and open Instagram";
    $("#send-note").textContent = `Paste it into a message to @${cfg.instagram} and press send.`;
  }

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const bad = [form.elements.name, form.elements.email].filter(el => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    if (form.elements._gotcha.value) return;
    const a = read(), text = asText(a);

    if (mode === "form") {
      send.disabled = true; status.textContent = "Sending…";
      try {
        const r = await fetch(cfg.formEndpoint, {
          method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ _subject: `Film enquiry from ${a.name}`, name: a.name, email: a.email, type: a.type, goal: a.goal, business: a.business, link: a.link, platforms: a.platforms.join(", "), when: a.when, story: a.story, budget: a.budget, message: text }),
        });
        if (!r.ok) throw new Error(r.status);
        form.reset();
        status.textContent = "Enquiry sent. I’ll reply by email.";
      } catch {
        status.textContent = `That didn’t send. Try again, or message @${cfg.instagram} on Instagram.`;
      }
      send.disabled = false;
    } else if (mode === "email") {
      location.href = `mailto:${cfg.email}?subject=${encodeURIComponent("Film enquiry from " + a.name)}&body=${encodeURIComponent(text)}`;
    } else {
      const url = `https://ig.me/m/${cfg.instagram}`;
      let copied = true;
      try { await navigator.clipboard.writeText(text); } catch { copied = false; }
      const link = Object.assign(document.createElement("a"), { href: url, target: "_blank", rel: "noopener", textContent: "Open Instagram" });
      status.replaceChildren(copied ? "Letter copied. " : "Your browser blocked copying. Select the letter above, copy it, then ", link);
      if (copied) window.open(url, "_blank", "noopener");
    }
  });

  render();
})();
