// Lab Notebook feed page: every item in /js/data.js `feed`, grouped by year, filterable by kind.
(function () {
  "use strict";

  const today = new Date();
  document.getElementById("tb-date").textContent = today.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  document.getElementById("year").textContent = today.getFullYear();

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const tilts = [-2.2, 1.6, -0.8, 2.4, -1.6, 0.9];
  const years = document.getElementById("feed-years");
  const kinds = document.getElementById("feed-kinds");

  // Year groups, newest first (feed is already sorted by date)
  const byYear = new Map();
  feed.forEach((item) => {
    const y = item.date.slice(0, 4);
    if (!byYear.has(y)) byYear.set(y, []);
    byYear.get(y).push(item);
  });

  byYear.forEach((items, y) => {
    const group = el("section", "year");
    group.dataset.year = y;
    group.appendChild(el("h3", "year__label", y));
    const notes = el("div", "notes");
    items.forEach((item, i) => {
      // Same note as the notebook's feed entry: one colour per kind, the whole note is the link
      const note = el("article", "sticky note");
      note.style.setProperty("--tilt", `${tilts[i % tilts.length]}deg`);
      note.dataset.kind = item.type;
      const meta = el("div", "note__meta");
      meta.append(
        el("span", null, item.type),
        el("span", null, new Date(item.date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }))
      );
      const title = el("h3", "note__title");
      const a = el("a", null, item.title);
      a.href = item.url;
      a.target = "_blank";
      a.rel = "noopener";
      title.appendChild(a);
      const to = el("p", "note__to");
      to.setAttribute("aria-hidden", "true");
      to.append(el("span", null, `→ ${new URL(item.url).hostname.replace(/^www\./, "")}`), el("span", null, "↗"));
      note.append(meta, title, el("p", null, item.description), to);
      notes.appendChild(note);
    });
    group.appendChild(notes);
    years.appendChild(group);
  });

  // Kind filter
  const types = ["all", ...new Set(feed.map((f) => f.type))];
  types.forEach((t) => {
    const b = el("button", "kind", t === "all" ? `all (${feed.length})` : `${t} (${feed.filter((f) => f.type === t).length})`);
    b.type = "button";
    b.dataset.kind = t;
    b.setAttribute("aria-pressed", String(t === "all"));
    kinds.appendChild(b);
  });
  kinds.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const k = b.dataset.kind;
    kinds.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    years.querySelectorAll(".year").forEach((g) => {
      let shown = 0;
      g.querySelectorAll(".note").forEach((n) => {
        const on = k === "all" || n.dataset.kind === k;
        n.hidden = !on;
        if (on) shown++;
      });
      g.hidden = shown === 0;
    });
  });
})();
