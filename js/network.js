(() => {
  const map = document.getElementById("map");
  const graph = map.querySelector(".diagram");
  const field = map.querySelector(".wires");
  const topics = map.querySelector(".topics");
  const outputs = map.querySelector(".heads");
  const detail = map.querySelector(".readout");
  const groups = ["research", "projects"];
  const names = [...new Set(projects.flatMap((work) => work.topics))];
  let mode = "all",
    topic = "Vision",
    selection = null;
  const inGroup = (work) => mode === "all" || work.group === mode;
  const active = (work) => (topic ? work.topics.includes(topic) : selection === work);

  // In the combined view keep the four featured examples on each side,
  // bringing in any other matching titles when a topic is selected.
  let visible = [];
  function chooseRows() {
    visible = [];
    for (const group of groups) {
      const items = projects.filter((work) => work.group === group && inGroup(work));
      if (mode !== "all") {
        visible.push(...items);
        continue;
      }
      const featured = items.slice(0, 4);
      const matches = items.filter(active);
      const rows = new Set(matches);
      for (const example of featured) {
        if (rows.size >= featured.length) break;
        rows.add(example);
      }
      visible.push(...items.filter((item) => rows.has(item)));
    }
  }
  function pin(label, input) {
    const text = `<span class="term">${label}</span>`,
      mark = '<span class="pin"></span>';
    return input ? text + mark : mark + text;
  }
  function update() {
    map
      .querySelectorAll(".switcher button")
      .forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.mode === mode)));
    graph.classList.toggle("single", mode !== "all");
    topics.innerHTML = names
      .map((name, i) => {
        const enabled = projects.some((work) => inGroup(work) && work.topics.includes(name));
        const lit = topic ? topic === name : selection.topics.includes(name);
        return `<button data-topic="${i}" aria-pressed="${topic === name}" class="${lit ? "hit" : ""}" ${enabled ? "" : "disabled"}>${pin(name, true)}</button>`;
      })
      .join("");
    outputs.innerHTML = groups
      .filter((group) => mode === "all" || mode === group)
      .map((group) => {
        const label = group === "research" ? "Research" : "Projects";
        const total = projects.filter((work) => work.group === group).length;
        const rows = visible.filter((work) => work.group === group);
        const title =
          mode === "all"
            ? `<button data-mode="${group}" aria-label="View all ${total} ${group === "research" ? "research entries" : "projects"}">${label} <small>${rows.length}/${total}</small></button>`
            : `${label} · ${total}`;
        return `<section class="${group}" aria-label="${label}"><h3 class="heading">${title}</h3>${rows.map((work) => `<button data-work="${projects.indexOf(work)}" aria-pressed="${work === selection}" class="${active(work) ? "hit" : ""}">${pin(work.title, false)}</button>`).join("")}</section>`;
      })
      .join("");
    const matches = visible.filter(active);
    detail.className = `readout ${selection?.group || ""}`;
    if (selection) {
      detail.innerHTML = `<h2><a href="${workHash(selection)}" aria-label="View ${selection.title} illustration">${selection.title}</a></h2><p>${selection.description}</p><div class="links">${workLinks(selection)}</div>`;
    } else {
      detail.innerHTML = `<h2>${topic}</h2><span class="count">${matches.length} connection${matches.length === 1 ? "" : "s"}</span><div class="results">${matches.map((work) => `<button class="${work.group}" data-work="${projects.indexOf(work)}">${work.title}</button>`).join("")}</div>`;
    }
    wire();
  }
  function filter(value) {
    mode = value;
    // Preserve the user's path across filters whenever it still exists.
    if (!projects.some((item) => inGroup(item) && active(item))) {
      topic = null;
      selection = projects.find(inGroup);
    }
    chooseRows();
    update();
  }
  map.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const data = button.dataset;
    let target;
    if (data.mode) {
      filter(data.mode);
      target = map.querySelector(`.switcher [data-mode="${mode}"]`);
    } else if (data.topic !== undefined) {
      topic = names[Number(data.topic)];
      selection = null;
      chooseRows();
      update();
      target = topics.querySelector(`[data-topic="${data.topic}"]`);
    } else {
      topic = null;
      selection = projects[Number(data.work)];
      update();
      target = outputs.querySelector(`[data-work="${data.work}"]`);
    }
    if (event.detail === 0) target?.focus({ preventScroll: true });
  });
  // Draw the shared layers once per layout, then give each output group
  // a separate final layer. Coordinates come from the actual text controls.
  function wire() {
    const box = field.getBoundingClientRect();
    const { width: w, height: h } = box;
    if (!w || !h) return;
    const compact = w < 240;
    const point = (button) => {
      const r = button.querySelector(".pin").getBoundingClientRect();
      return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top];
    };
    const layer = (n, x, y1, y2) =>
      Array.from({ length: n }, (_, i) => [w * x, y1 + ((y2 - y1) * i) / (n - 1)]);
    const scale = (i, n, m) => Math.round((i * (m - 1)) / Math.max(n - 1, 1));
    const src = Array.from(topics.children, point);
    const a = layer(7, 0.23, h * 0.15, h * 0.85);
    const b = layer(5, 0.45, h * 0.25, h * 0.75);
    const routes = (topic ? [topic] : selection.topics).map((name) => {
      const i = names.indexOf(name);
      return [i, scale(i, src.length, a.length), scale(i, src.length, b.length)];
    });
    let faint = "",
      lit = "",
      nodes = "";
    function edge([x, y], [u, v], color, on) {
      const mid = (x + u) / 2;
      const d = `M${x} ${y}C${mid} ${y} ${mid} ${v} ${u} ${v}`;
      const line = `<path d="${d}" stroke="${color}"/>`;
      if (on) lit += line;
      else faint += line;
    }
    function node([x, y], color, on, square = false) {
      const r = compact ? (on ? 3 : 2.1) : on ? 4.7 : 3.6;
      if (on) nodes += `<circle cx="${x}" cy="${y}" r="${2.15 * r}" fill="${color}" opacity=".12"/>`;
      const attrs = `stroke="${color}" stroke-width="1.2" fill="${on ? color : "var(--page)"}"`;
      nodes += square
        ? `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" rx="1" ${attrs}/>`
        : `<circle cx="${x}" cy="${y}" r="${r}" ${attrs}/>`;
    }
    const shared = [src, a, b];
    for (let i = 0; i < 2; i++) {
      shared[i + 1].forEach((end, k) => {
        shared[i].forEach((start, j) => {
          const on = routes.some((route) => route[i] === j && route[i + 1] === k);
          if (on || Math.abs(start[1] - end[1]) < h * (compact ? 0.18 : 0.26))
            edge(start, end, "var(--ink)", on);
        });
        node(
          end,
          "var(--ink)",
          routes.some((route) => route[i + 1] === k),
        );
      });
    }
    for (const group of outputs.children) {
      const square = group.classList.contains("projects");
      const tone = square ? "var(--green)" : "var(--accent)";
      const buttons = Array.from(group.querySelectorAll("[data-work]"));
      const dest = buttons.map(point);
      const items = buttons.map((el) => projects[Number(el.dataset.work)]);
      const top = dest[0][1],
        bottom = dest.at(-1)[1],
        inset = (bottom - top) * 0.13;
      const last = layer(dest.length > 5 ? 5 : 3, 0.7, top + inset, bottom - inset);
      last.forEach((pos, j) => {
        const assigned = (k) => scale(k, items.length, last.length) === j;
        const matches = items.filter((item, k) => assigned(k) && active(item));
        b.forEach((start, i) => {
          const on = routes.some(
            (route) => route[2] === i && matches.some((item) => item.topics.includes(names[route[0]])),
          );
          if (on || Math.abs(start[1] - pos[1]) < h * 0.44) edge(start, pos, tone, on);
        });
        dest.forEach((end, k) => {
          if (Math.abs(scale(k, items.length, last.length) - j) <= 1)
            edge(pos, end, tone, assigned(k) && active(items[k]));
        });
        node(pos, tone, matches.length > 0, square);
      });
    }
    field.innerHTML = `<svg viewBox="0 0 ${w} ${h}" fill="none"><g opacity="var(--mesh)" stroke-width="${compact ? 0.65 : 0.9}">${faint}</g><g stroke-width="${compact ? 1.5 : 2}">${lit}</g>${nodes}</svg>`;
  }
  filter("all");
  const observer = new ResizeObserver(wire);
  [field, topics, outputs].forEach((el) => observer.observe(el));
})();
