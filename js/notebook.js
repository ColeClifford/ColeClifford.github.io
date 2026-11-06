// Lab Notebook sketch. Content comes from /js/data.js (projects, timeline, feed).
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const narrowQuery = window.matchMedia("(max-width: 699px)");

  // Small element helper
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v == null || v === false) return;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    });
    children.flat().forEach((c) => {
      if (c == null) return;
      el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return el;
  }

  // ===== Title block + footer dates =====
  const today = new Date();
  document.getElementById("tb-date").textContent = today.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  document.getElementById("year").textContent = today.getFullYear();
  // v1 was 2016, the first year of neural nets in production
  document.getElementById("tb-project").textContent = `me (v${today.getFullYear() - 2016}, still training)`;

  // ===== Masthead: pinned, slimmer once past the cover, marks the entry you're on =====
  (function masthead() {
    const mast = document.getElementById("masthead");
    const sheetNo = document.getElementById("tb-sheet");
    const links = [...mast.querySelectorAll(".nav a")];
    const setHeight = () => {
      // Measure the full (unscrolled) height so entries never slide under it
      const was = mast.classList.contains("is-scrolled");
      mast.classList.remove("is-scrolled");
      document.documentElement.style.setProperty("--mast-h", `${mast.offsetHeight}px`);
      mast.classList.toggle("is-scrolled", was);
    };
    setHeight();
    window.addEventListener("resize", setHeight);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(setHeight);

    const cover = document.getElementById("top");
    const sections = [cover, ...document.querySelectorAll(".entry")];
    const onScroll = () => {
      mast.classList.toggle("is-scrolled", window.scrollY > cover.offsetHeight * 0.4);
      const mid = window.innerHeight * 0.45;
      let current = sections[0];
      sections.forEach((s) => {
        if (s.getBoundingClientRect().top <= mid) current = s;
      });
      links.forEach((a) => a.setAttribute("aria-current", String(a.getAttribute("href") === `#${current.id}`)));
      sheetNo.textContent = `${sections.indexOf(current) + 1} / ${sections.length}`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  })();

  // ===== About: doodles scattered around the text, drawn in the first time About is on screen =====
  (function doodles() {
    const about = document.getElementById("about");
    const wrap = document.getElementById("doodles");
    if (!wrap) return;
    const items = [...wrap.querySelectorAll(".doodle")];
    const wide = window.matchMedia("(min-width: 761px)");
    wide.addEventListener("change", () => place());
    const overlaps = (a, b, pad) =>
      a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;

    const rand = (a, b) => a + Math.random() * (b - a);

    // A loose ring around the text: each doodle gets its own slice of the circle, then a random
    // nudge in angle, distance, size and tilt. On phones there's no room at the sides, so they
    // sit in two loose rows, above and below the text.
    function place() {
      const narrow = !wide.matches;
      about.classList.toggle("has-ring", narrow);
      wrap.classList.add("is-placed");
      const box = about.getBoundingClientRect();
      const rel = (el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
      };
      const head = rel(about.querySelector(".entry__head")), body = rel(about.querySelector(".about"));
      const x0 = Math.min(head.x, body.x), x1 = Math.max(head.x + head.w, body.x + body.w);
      const text = { x: x0, y: head.y, w: x1 - x0, h: body.y + body.h - head.y };
      const cx = text.x + text.w / 2, cy = text.y + text.h / 2;
      const mastH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--mast-h")) || 110;
      const minX = 12 - box.left, maxX = window.innerWidth - 12 - box.left;
      const minY = mastH + 8, maxY = about.offsetHeight - 12;
      const base = narrow ? Math.min(96, window.innerWidth * 0.23) : Math.min(190, Math.max(110, window.innerWidth * 0.085));
      const n = items.length, taken = [];

      items.forEach((d, i) => {
        const w = base * rand(0.85, 1.15), h = w * 0.75;
        let spot = null;
        for (let k = 0; k < 80 && !spot; k++) {
          const loose = 1 + k / 40; // widen the search slowly if the first tries collide
          let x, y;
          if (narrow) {
            const top = i < n / 2, col = top ? i : i - Math.ceil(n / 2), cols = top ? Math.ceil(n / 2) : Math.floor(n / 2);
            x = minX + ((col + 0.5) / cols) * (maxX - minX) - w / 2 + rand(-14, 14) * loose;
            y = top ? text.y - h - rand(6, 26) * loose : text.y + text.h + rand(6, 26) * loose;
          } else {
            const ang = -Math.PI / 2 + (i / n) * Math.PI * 2 + rand(-0.32, 0.32) * loose;
            const gap = rand(14, 46) * loose;
            // A squarish ring (superellipse) hugs the text box's corners instead of clipping them
            const sq = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.35);
            x = cx + sq(Math.cos(ang)) * (text.w / 2 + w / 2 + gap) - w / 2;
            y = cy + sq(Math.sin(ang)) * (text.h / 2 + h / 2 + gap) - h / 2;
          }
          x = Math.min(maxX - w, Math.max(minX, x));
          y = Math.min(maxY - h, Math.max(minY, y));
          const c = { x, y, w, h };
          if (!overlaps(c, text, 10) && !taken.some((t) => overlaps(c, t, 8))) spot = c;
        }
        if (!spot) {
          d.style.display = "none"; // nowhere clear at this size: hide rather than cover the text
          return;
        }
        taken.push(spot);
        d.style.display = "";
        d.style.left = `${spot.x.toFixed(0)}px`;
        d.style.top = `${spot.y.toFixed(0)}px`;
        d.style.setProperty("--w", `${w.toFixed(0)}px`);
        d.style.setProperty("--r", `${rand(-12, 12).toFixed(1)}deg`);
      });
    }
    place();
    let t = 0;
    window.addEventListener("resize", () => {
      clearTimeout(t);
      t = setTimeout(place, 150);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);

    if (reduceMotion.matches || !("IntersectionObserver" in window)) return;
    const r = about.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return; // already on screen: leave them drawn
    document.documentElement.classList.add("doodle-wait");
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      document.documentElement.classList.remove("doodle-wait");
      io.disconnect();
    }, { threshold: 0.4 });
    io.observe(about);
  })();

  // ===== Link labels =====
  const LINK_LABELS = {
    site: "site",
    product: "product",
    slides: "slides",
    producthunt: "Product Hunt",
    github: "GitHub",
    medium: "Medium",
    betakit: "BetaKit",
    arxiv: "arXiv",
    openreview: "OpenReview",
    project: "project page",
    app: "App Store",
  };
  // Pages that live on this site, keyed by project title
  const LOCAL_PAGES = {
    "Cards by Cole": "/projects/cards-by-cole/",
  };

  function projectLinks(project) {
    const items = Object.entries(project.links).map(([key, url]) => ({
      label: LINK_LABELS[key] || key,
      url,
    }));
    if (LOCAL_PAGES[project.title]) {
      items.unshift({ label: "about the app", url: LOCAL_PAGES[project.title] });
    }
    return items;
  }

  // ===== Projects net =====
  (function initNet() {
    const net = document.getElementById("net");
    const svg = document.getElementById("net-svg");
    const gInk = document.getElementById("edges-ink");
    const gHl = document.getElementById("edges-hl");
    const tagCol = document.getElementById("net-tags");
    const projCol = document.getElementById("net-projects");
    const readout = document.getElementById("net-readout");
    const clearBtn = document.getElementById("net-clear");
    const caption = document.getElementById("net-caption");
    const detail = document.getElementById("project-detail");
    const SVG_NS = "http://www.w3.org/2000/svg";
    const gMesh = document.getElementById("edges-mesh");
    const gHidden = document.getElementById("hidden-nodes");

    // Categories, busiest first
    const countOf = (tag) => projects.filter((p) => p.tags.includes(tag)).length;
    const tags = [...new Set(projects.flatMap((p) => p.tags))].sort(
      (a, b) => countOf(b) - countOf(a) || a.localeCompare(b),
    );

    // Order projects by the mean position of their tags to cut down on crossings
    const tagIndex = new Map(tags.map((t, i) => [t, i]));
    const ordered = projects
      .map((p, i) => ({
        p,
        i,
        bary: p.tags.reduce((s, t) => s + tagIndex.get(t), 0) / p.tags.length,
      }))
      .sort((a, b) => a.bary - b.bary || a.i - b.i)
      .map((o) => o.p);

    const state = {
      hover: null, // { type: "tag"|"project", id }
      pinned: null, // tag name
      selected: ordered.find((p) => p.title === "Pickford") || ordered[0],
      lastKey: "",
    };

    // Nodes
    const tagNodes = new Map();
    const projNodes = new Map();

    tags.forEach((tag) => {
      const dot = h("span", { class: "node__dot", "aria-hidden": "true" });
      const btn = h(
        "button",
        {
          type: "button",
          class: "node node--tag",
          "aria-pressed": "false",
          "aria-label": `${tag}, ${countOf(tag)} projects`,
        },
        h("span", { class: "node__label" }, tag, h("span", { class: "node__count", text: String(countOf(tag)) })),
        dot,
      );
      bindHover(btn, { type: "tag", id: tag });
      btn.addEventListener("click", () => {
        state.pinned = state.pinned === tag ? null : tag;
        render(true);
      });
      tagCol.appendChild(btn);
      tagNodes.set(tag, { btn, dot });
    });

    ordered.forEach((project) => {
      const dot = h("span", { class: "node__dot", "aria-hidden": "true" });
      const btn = h(
        "button",
        { type: "button", class: "node node--project", "aria-controls": "project-detail" },
        dot,
        h("span", { class: "node__label", text: project.title }),
      );
      bindHover(btn, { type: "project", id: project.title });
      btn.addEventListener("click", () => {
        state.selected = project;
        renderDetail();
        render(false);
      });
      projCol.appendChild(btn);
      projNodes.set(project.title, { btn, dot });
    });

    clearBtn.addEventListener("click", () => {
      state.pinned = null;
      render(true);
    });

    // Edges: one per (tag, project) pair where the project carries the tag
    const edges = [];
    tags.forEach((tag) => {
      ordered.forEach((project) => {
        if (!project.tags.includes(tag)) return;
        const ink = document.createElementNS(SVG_NS, "path");
        const hl = document.createElementNS(SVG_NS, "path");
        gInk.appendChild(ink);
        gHl.appendChild(hl);
        edges.push({ tag, project: project.title, ink, hl, len: 0 });
      });
    });

    // Hidden layers: each category feeds the first-layer unit nearest its height, and each project
    // is fed by the second-layer unit nearest its height, so every path still means "tagged with".
    const H = Math.max(4, Math.min(7, Math.round(Math.max(tags.length, ordered.length) * 0.55)));
    const spread = (i, n) => (n < 2 ? 0 : Math.round((i * (H - 1)) / (n - 1)));
    const projIndex = new Map(ordered.map((p, i) => [p.title, i]));
    edges.forEach((e) => {
      e.k1 = spread(tagIndex.get(e.tag), tags.length);
      e.k2 = spread(projIndex.get(e.project), ordered.length);
    });
    const hidden = [[], []]; // SVG circles per layer
    const mesh = [];
    for (let l = 0; l < 2; l++)
      for (let k = 0; k < H; k++) {
        const c = document.createElementNS(SVG_NS, "circle");
        c.setAttribute("class", "hnode");
        c.setAttribute("r", "7");
        gHidden.appendChild(c);
        hidden[l].push(c);
      }
    for (let a = 0; a < H; a++)
      for (let b = 0; b < H; b++) {
        const m = document.createElementNS(SVG_NS, "path");
        gMesh.appendChild(m);
        mesh.push({ a, b, el: m });
      }

    caption.textContent =
      `fig 2. a three-layer net: ${tags.length} inputs, two hidden layers of ${H}, ${ordered.length} outputs. ` +
      `Every lit path means the project is tagged with the category.`;

    function bindHover(btn, focus) {
      btn.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        state.hover = focus;
        render(true);
      });
      btn.addEventListener("pointerleave", (e) => {
        if (e.pointerType !== "mouse") return;
        state.hover = null;
        render(true);
      });
      btn.addEventListener("focus", () => {
        if (!btn.matches(":focus-visible")) return;
        state.hover = focus;
        render(true);
      });
      btn.addEventListener("blur", () => {
        if (state.hover && state.hover.id === focus.id) {
          state.hover = null;
          render(true);
        }
      });
    }

    function centerOf(el, box) {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
    }

    // Deterministic wiggle per edge so curves don't look machine-made
    function jitter(i, scale) {
      const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      return (s - Math.floor(s) - 0.5) * scale;
    }

    function layout() {
      const box = net.getBoundingClientRect();
      if (!box.width) return;
      svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      const narrow = narrowQuery.matches;

      // A smooth curve between two points, leaving and arriving along the net's main axis
      const seg = (a, b, i) => {
        if (narrow) {
          const dy = (b.y - a.y) * 0.5;
          return `C${a.x + jitter(i, 16)} ${a.y + dy} ${b.x + jitter(i + 7, 16)} ${b.y - dy} ${b.x} ${b.y}`;
        }
        const dx = (b.x - a.x) * 0.5;
        return `C${a.x + dx} ${a.y + jitter(i, 18)} ${b.x - dx} ${b.y + jitter(i + 7, 18)} ${b.x} ${b.y}`;
      };

      // Hidden units sit at a third and two thirds of the way across, spread along the other axis
      let hpos = null;
      {
        const ends = [...tagNodes.values(), ...projNodes.values()].map((n) => centerOf(n.dot, box));
        const tagC = centerOf(tagNodes.get(tags[0]).dot, box);
        const projC = centerOf(projNodes.get(ordered[0].title).dot, box);
        const along = narrow ? ends.map((p) => p.x) : ends.map((p) => p.y);
        const lo = Math.min(...along), hi = Math.max(...along);
        hpos = [1 / 3, 2 / 3].map((f) =>
          Array.from({ length: H }, (_, k) => {
            const t = lo + ((k + 0.5) * (hi - lo)) / H;
            return narrow
              ? { x: t, y: tagC.y + (projC.y - tagC.y) * f }
              : { x: tagC.x + (projC.x - tagC.x) * f, y: t };
          })
        );
        hidden.forEach((layer, l) =>
          layer.forEach((c, k) => {
            c.setAttribute("cx", hpos[l][k].x.toFixed(1));
            c.setAttribute("cy", hpos[l][k].y.toFixed(1));
          })
        );
        mesh.forEach((m, i) => {
          const a = hpos[0][m.a], b = hpos[1][m.b];
          m.el.setAttribute("d", `M${a.x} ${a.y} ${seg(a, b, i + 300)}`);
        });
      }

      edges.forEach((e, i) => {
        const a = centerOf(tagNodes.get(e.tag).dot, box);
        const b = centerOf(projNodes.get(e.project).dot, box);
        const d = hpos
          ? `M${a.x} ${a.y} ${seg(a, hpos[0][e.k1], i)} ${seg(hpos[0][e.k1], hpos[1][e.k2], i + 50)} ${seg(hpos[1][e.k2], b, i + 100)}`
          : `M${a.x} ${a.y} ${seg(a, b, i)}`;
        e.ink.setAttribute("d", d);
        e.hl.setAttribute("d", d);
        e.len = e.hl.getTotalLength();
        settle(e);
      });
    }

    // Show a highlight fully drawn, with no animation
    function settle(e) {
      e.hl.style.transition = "none";
      e.hl.style.strokeDasharray = "none";
      e.hl.style.strokeDashoffset = "0";
    }

    // Draw the highlighter along an edge: forward from the tag, or back from the project
    function pulse(e, dir, delay) {
      e.hl.style.transition = "none";
      e.hl.style.strokeDasharray = `${e.len} ${e.len}`;
      e.hl.style.strokeDashoffset = String(dir > 0 ? e.len : -e.len);
      void net.offsetWidth;
      e.hl.style.transition = `stroke-dashoffset 480ms cubic-bezier(.4,.1,.3,1) ${delay}ms`;
      e.hl.style.strokeDashoffset = "0";
    }

    function currentFocus() {
      if (state.hover) return state.hover;
      if (state.pinned) return { type: "tag", id: state.pinned };
      return null;
    }

    function render(animate) {
      const f = currentFocus();
      const key = f ? `${f.type}:${f.id}` : "";
      const changed = key !== state.lastKey;
      state.lastKey = key;

      const litTags = new Set();
      const litProjects = new Set();
      if (f && f.type === "tag") {
        litTags.add(f.id);
        projects.filter((p) => p.tags.includes(f.id)).forEach((p) => litProjects.add(p.title));
      } else if (f && f.type === "project") {
        litProjects.add(f.id);
        projects.find((p) => p.title === f.id).tags.forEach((t) => litTags.add(t));
      }

      net.classList.toggle("has-focus", !!f);
      net.classList.toggle("fire-fwd", !!f && f.type === "tag");
      net.classList.toggle("fire-back", !!f && f.type === "project");

      tagNodes.forEach(({ btn }, tag) => {
        btn.classList.toggle("is-lit", litTags.has(tag));
        btn.classList.toggle("is-dim", !!f && !litTags.has(tag));
        btn.classList.toggle("is-pinned", state.pinned === tag);
        btn.setAttribute("aria-pressed", String(state.pinned === tag));
      });
      projNodes.forEach(({ btn }, title) => {
        btn.classList.toggle("is-lit", litProjects.has(title));
        btn.classList.toggle("is-dim", !!f && !litProjects.has(title));
        const sel = state.selected && state.selected.title === title;
        btn.classList.toggle("is-selected", !!sel);
        btn.setAttribute("aria-current", sel ? "true" : "false");
      });

      const dir = f && f.type === "project" ? -1 : 1;
      let n = 0;
      const litHidden = [new Set(), new Set()];
      edges.forEach((e) => {
        const lit = !!f && (f.type === "tag" ? e.tag === f.id : e.project === f.id);
        e.ink.classList.toggle("is-lit", lit);
        e.hl.classList.toggle("is-lit", lit);
        if (lit) {
          litHidden[0].add(e.k1);
          litHidden[1].add(e.k2);
        }
        if (!lit) return;
        if (changed && animate && !reduceMotion.matches) pulse(e, dir, n++ * 45);
        else if (changed) settle(e);
      });

      hidden.forEach((layer, l) =>
        layer.forEach((c, k) => {
          c.classList.toggle("is-lit", litHidden[l].has(k));
          // the pulse reaches the near layer first
          c.style.transitionDelay = `${(dir > 0 ? (l ? 0.26 : 0.13) : l ? 0.13 : 0.26).toFixed(2)}s`;
        })
      );
      gMesh.classList.toggle("is-quiet", !!f);

      // Readout
      if (!f) {
        readout.textContent = "→ pick a category on the left";
      } else if (f.type === "tag") {
        const count = litProjects.size;
        readout.textContent = `${f.id} → ${count} project${count === 1 ? "" : "s"}`;
      } else {
        readout.textContent = `${f.id} ← ${[...litTags].join(", ")}`;
      }
      clearBtn.hidden = !state.pinned;
    }

    function renderDetail() {
      const p = state.selected;
      detail.replaceChildren();
      if (!p) return;
      const links = projectLinks(p);
      detail.append(
        h("span", { class: "sticky__kicker", text: "selected output" }),
        h("h3", { text: p.title }),
        h("p", { text: p.description }),
        h(
          "ul",
          { class: "links" },
          links.length
            ? links.map((l) => {
                const external = /^https?:/.test(l.url);
                return h(
                  "li",
                  {},
                  h("a", {
                    href: l.url,
                    target: external ? "_blank" : null,
                    rel: external ? "noopener" : null,
                    text: `${l.label} ↗`,
                  }),
                );
              })
            : h("li", { class: "none", text: "no public links yet" }),
        ),
      );
    }

    renderDetail();
    render(false);
    layout();

    // Redraw edges whenever the net reflows
    let raf = 0;
    const relayout = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(layout);
    };
    if ("ResizeObserver" in window) new ResizeObserver(relayout).observe(net);
    window.addEventListener("resize", relayout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  })();

  // ===== Experience: revision history =====
  (function renderRevs() {
    const body = document.getElementById("revs-body");
    const total = timeline.length;
    timeline.forEach((item, i) => {
      const letter = String.fromCharCode(65 + (total - 1 - i));
      body.appendChild(
        h(
          "tr",
          { class: i === 0 ? "is-current" : null },
          h("td", {}, h("span", { class: "rev-letter", text: letter })),
          h("td", { class: "rev-date", text: item.date }),
          h(
            "td",
            {},
            h("span", { class: "rev-org", text: item.org }),
            h("span", { class: "rev-role", text: item.role }),
          ),
          h("td", { text: item.description }),
        ),
      );
    });
  })();

  // ===== Screens that pull =====
  // Scrolling stops at the edge of each entry. Scrolling further pulls the page against a spring:
  // the next entry peeks in and a tab fills up. Let go past the line and the page turns to the next
  // entry; let go before it and the page springs back. Entries taller than the screen scroll freely.
  (function screens() {
    const sheet = document.querySelector(".sheet");
    const screens = [...document.querySelectorAll(".cover, .entry")];
    const tab = document.getElementById("pull-tab");
    const tabNum = tab.querySelector(".pull-tab__num");
    const tabName = tab.querySelector(".pull-tab__name");
    const tabHint = tab.querySelector(".pull-tab__hint");
    const tabLine = tab.querySelector(".pull-tab__line");

    const names = screens.map((s) => {
      const num = s.querySelector(".entry__num");
      const h = s.querySelector("h2");
      return { num: num ? num.textContent : "Cover", name: h ? h.textContent.trim() : "top of the page" };
    });

    const DEAD = 14; // px of pull before the tab shows, so trackpad jitter can't flash it
    let pull = 0; // signed: + toward the next entry, - toward the previous one
    let from = 0; // screen being pulled away from
    let locked = false;
    let releaseTimer = 0;
    let hideTimer = 0;

    const vh = () => window.innerHeight;
    const threshold = () => Math.min(260, Math.max(150, vh() * 0.24));
    const maxScroll = () => document.documentElement.scrollHeight - vh();
    function geometry() {
      const y = window.scrollY;
      return screens.map((s, i) => {
        const top = s.getBoundingClientRect().top + y;
        const end = i === screens.length - 1 ? maxScroll() : top + Math.max(0, s.offsetHeight - vh());
        return { top, end };
      });
    }
    function currentIndex(g, y) {
      let i = 0;
      while (i < g.length - 1 && y >= g[i + 1].top - 1) i++;
      return i;
    }

    // Rubber band: easy at first, stiffer the further you pull
    const band = (p) => Math.sign(p) * Math.min(vh() * 0.42, 150 * Math.log1p(Math.abs(p) / 110));

    function paint(animate) {
      const off = reduceMotion.matches ? 0 : band(pull);
      const ease = animate ? "transform .55s cubic-bezier(.25,1.5,.45,1), background-position .55s cubic-bezier(.25,1.5,.45,1)" : "none";
      sheet.style.transition = ease;
      document.body.style.transition = ease;
      sheet.style.transform = off ? `translateY(${(-off).toFixed(1)}px)` : "";
      document.body.style.backgroundPosition = off ? `0 ${(-off).toFixed(1)}px` : "";

      const prog = Math.min(1, Math.abs(pull) / threshold());
      const ready = prog >= 1;
      const target = names[from + Math.sign(pull)];
      // Keep the last direction while the tab fades or the page turns, so an upward pull never
      // flashes the downward tab at the bottom of the screen
      if (pull) tab.classList.toggle("is-up", pull < 0);
      tab.classList.toggle("is-ready", ready);
      tab.style.setProperty("--p", prog.toFixed(3));
      clearTimeout(hideTimer);
      if (Math.abs(pull) < DEAD) {
        // Fade out rather than vanish, so a pause mid-pull doesn't flicker
        tab.classList.add("is-leaving");
        hideTimer = setTimeout(() => (tab.hidden = true), 320);
      } else {
        tab.classList.remove("is-leaving");
        tab.hidden = false;
      }
      if (target) {
        tabNum.textContent = target.num;
        tabName.textContent = target.name;
      }
      tabHint.textContent = ready ? "let go to turn the page" : pull > 0 ? "keep pulling" : "keep pulling up";
      tabLine.style.strokeDashoffset = (1 - prog).toFixed(3);
    }

    function release() {
      clearTimeout(releaseTimer);
      if (!pull) return;
      if (Math.abs(pull) >= threshold()) turn(Math.sign(pull));
      else {
        pull = 0;
        paint(true);
      }
    }
    // Wheel events don't say when the hand stops. Past the line, a short pause means "let go";
    // short of it, wait longer so a slow, steady scroll keeps the pull alive.
    const releaseSoon = () => {
      clearTimeout(releaseTimer);
      releaseTimer = setTimeout(release, Math.abs(pull) >= threshold() ? 200 : 700);
    };

    // Turn the page: hand the visual offset over to real scroll, then glide to the next entry
    function turn(dir) {
      const startY = window.scrollY + (reduceMotion.matches ? 0 : band(pull));
      pull = 0;
      locked = true;
      paint(false); // drop the offset before measuring, or every top is off by it
      clearTimeout(hideTimer);
      tab.classList.remove("is-leaving");
      const g = geometry();
      const to = from + dir;
      const targetY = dir > 0 ? g[to].top : g[to].end;
      tab.hidden = false;
      tab.classList.add("is-turning");
      window.scrollTo({ top: startY, behavior: "instant" });
      const t0 = performance.now(), dur = reduceMotion.matches ? 0 : 620;
      const step = (now) => {
        const u = dur ? Math.min(1, (now - t0) / dur) : 1;
        const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        window.scrollTo({ top: startY + (targetY - startY) * e, behavior: "instant" });
        if (u < 1) requestAnimationFrame(step);
        else {
          tab.classList.remove("is-turning");
          tab.hidden = true;
          // Swallow the tail of trackpad momentum so it doesn't start a new pull
          setTimeout(() => (locked = false), 450);
        }
      };
      requestAnimationFrame(step);
    }

    // Feed a scroll delta in. Returns true if it was taken as pull (so native scroll is stopped).
    function feed(dy) {
      if (locked) return true;
      if (pull) {
        if (Math.sign(dy) !== Math.sign(pull)) {
          // Changed direction: let go of the pull and scroll normally the other way
          pull = 0;
          clearTimeout(releaseTimer);
          paint(true);
          return false;
        }
        pull += dy;
        paint(false);
        releaseSoon();
        return true;
      }
      const g = geometry(), y = window.scrollY, i = currentIndex(g, y);
      if (dy > 0 && i < screens.length - 1 && y + dy > g[i].end) {
        window.scrollTo({ top: g[i].end, behavior: "instant" });
        from = i;
        pull = y + dy - g[i].end;
      } else if (dy < 0 && i > 0 && y + dy < g[i].top) {
        window.scrollTo({ top: g[i].top, behavior: "instant" });
        from = i;
        pull = y + dy - g[i].top;
      } else return false;
      paint(false);
      releaseSoon();
      return true;
    }

    window.addEventListener(
      "wheel",
      (e) => {
        if (e.ctrlKey) return;
        const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? vh() : 1);
        if (feed(dy)) e.preventDefault();
      },
      { passive: false }
    );

    let touchY = null;
    window.addEventListener("touchstart", (e) => (touchY = e.touches[0].clientY), { passive: true });
    window.addEventListener(
      "touchmove",
      (e) => {
        if (touchY == null) return;
        const y = e.touches[0].clientY, dy = touchY - y;
        touchY = y;
        if (feed(dy)) {
          e.preventDefault();
          clearTimeout(releaseTimer); // wait for the finger to lift
        }
      },
      { passive: false }
    );
    window.addEventListener("touchend", () => {
      touchY = null;
      release();
    });

    // Keys and the scrollbar can still land between entries; settle those onto the nearest one.
    window.addEventListener("scrollend", () => {
      if (locked || pull) return;
      const g = geometry(), y = window.scrollY, i = currentIndex(g, y);
      if (i < screens.length - 1 && y > g[i].end + 1 && y < g[i + 1].top - 1) {
        const target = y - g[i].end < g[i + 1].top - y ? g[i].end : g[i + 1].top;
        window.scrollTo({ top: target, behavior: reduceMotion.matches ? "auto" : "smooth" });
      }
    });
  })();

  // ===== Feed: sticky notes, one colour per kind =====
  (function renderNotes() {
    const wrap = document.getElementById("feed-notes");
    const legend = document.getElementById("feed-legend");
    const tilts = [-2.2, 1.6, -0.8, 2.4, -1.6, 0.9];
    [...new Set(feed.map((f) => f.type))].forEach((k) =>
      legend.appendChild(h("li", { class: "legend__item", "data-kind": k, text: k }))
    );
    feed.slice(0, 6).forEach((item, i) => wrap.appendChild(noteEl(item, tilts[i % tilts.length], { year: true })));
  })();

  // A sticky note that is one big link, and says where it goes
  function noteEl(item, tilt, opts) {
    const date = new Date(item.date + "T00:00:00").toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: opts && opts.year ? "numeric" : undefined,
    });
    const host = new URL(item.url).hostname.replace(/^www\./, "");
    return h(
      "article",
      { class: "sticky note", "data-kind": item.type, style: `--tilt:${tilt}deg` },
      h("div", { class: "note__meta" }, h("span", { text: item.type }), h("span", { text: date })),
      h("h3", { class: "note__title" }, h("a", { href: item.url, target: "_blank", rel: "noopener", text: item.title })),
      h("p", { text: item.description }),
      h("p", { class: "note__to", "aria-hidden": "true" }, h("span", { text: `→ ${host}` }), h("span", { text: "↗" }))
    );
  }
})();
