// All content comes from the local portfolio data.
function workLinks(work) {
  const labels = {
    site: "Website",
    product: "Product",
    slides: "Slides",
    producthunt: "Product Hunt",
    github: "GitHub",
    medium: "Article",
    betakit: "BetaKit",
    arxiv: "arXiv",
    openreview: "OpenReview",
    project: work.group === "research" ? "Project page" : "Overview",
    paper: "Paper",
    app: "App Store",
  };
  return Object.entries(work.links)
    .map(
      ([key, url]) =>
        `<a href="${url}" ${url.startsWith("https:") ? 'target="_blank" rel="noopener"' : ""}>${labels[key] || key}</a>`,
    )
    .join("");
}

(() => {
  const number = (i) => String(i + 1).padStart(2, "0");
  const showcases = new Map();
  for (const section of document.querySelectorAll(".feature")) {
    const works = projects.filter((item) => item.group === section.id);
    const story = section.querySelector(".story");
    const choices = section.querySelector(".choices");
    const toggle = section.querySelector(".gallery-toggle");
    const position = section.querySelector(".position");
    const label = section.getAttribute("aria-label");
    let current = 0;
    choices.setAttribute("aria-label", label + " gallery");
    choices.style.setProperty("--count", works.length);
    const picture = (work) => illustration(work.figure.name, "thumbnail-" + work.figure.name);
    choices.innerHTML = works
      .map(
        (work) =>
          `<button><span class="mini">${picture(work)}</span><span>${work.title}</span></button>`,
      )
      .join("");
    const buttons = Array.from(choices.children);
    function gallery(open) {
      story.hidden = open;
      section.classList.toggle("gallery", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.querySelector("span").textContent = open ? "Back to work" : `View all ${works.length}`;
    }
    function show(i, save = true) {
      current = (i + works.length) % works.length;
      const item = works[current];
      gallery(false);
      buttons.forEach((b, j) => b.setAttribute("aria-pressed", String(j === current)));
      position.textContent = `${number(current)} / ${number(works.length - 1)}`;
      story.querySelector(".eyebrow").textContent = item.figure.label;
      const title = story.querySelector("h2");
      title.textContent = item.title;
      title.classList.toggle("long", item.title.length > 9);
      title.classList.toggle("wide", item.title.length > 14);
      story.querySelector("p").textContent = item.description;
      story.querySelector(".links").innerHTML = workLinks(item);
      story.querySelector(".art").innerHTML = illustration(item.figure.name);
      story.querySelector("figcaption").innerHTML =
        `<span>Fig. ${number(current)}</span> ${item.figure.caption}`;
      if (save) {
        history.replaceState(null, "", workHash(item));
        story.classList.add("swap");
      }
    }
    story.addEventListener("animationend", () => story.classList.remove("swap"));
    toggle.addEventListener("click", () => {
      gallery(!story.hidden);
      if (story.hidden) buttons[current].focus({ preventScroll: true });
    });
    buttons.forEach((button, i) =>
      button.addEventListener("click", () => {
        const fromGrid = story.hidden;
        show(i);
        if (fromGrid) toggle.focus({ preventScroll: true });
      }),
    );
    section.querySelectorAll("[data-step]").forEach((b) => {
      b.addEventListener("click", () => show(current + Number(b.dataset.step)));
    });
    document.addEventListener("keydown", (event) => {
      if (section.hidden || event.altKey || event.ctrlKey || event.metaKey) return;
      if (story.hidden && event.key === "Escape") {
        gallery(false);
        toggle.focus();
        return;
      }
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const delta = event.key === "ArrowRight" ? 1 : -1;
      if (story.hidden) {
        const i = buttons.indexOf(document.activeElement);
        buttons[((i < 0 ? current : i) + delta + buttons.length) % buttons.length].focus();
      } else {
        show(current + delta);
        if (choices.contains(document.activeElement)) buttons[current].focus();
      }
    });
    let start;
    story.addEventListener(
      "touchstart",
      (event) => {
        start = event.touches.length === 1 ? event.touches[0] : null;
      },
      { passive: true },
    );
    story.addEventListener("touchend", (event) => {
      if (!start) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.clientX,
        dy = touch.clientY - start.clientY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > 1.8 * Math.abs(dy)) show(current - Math.sign(dx));
      start = null;
    });
    showcases.set(section, () => {
      const index = works.findIndex((work) => workHash(work) === location.hash);
      show(index < 0 ? current : index, false);
    });
  }
  document.getElementById("roles").innerHTML = timeline
    .map(
      (job) =>
        `<article class="job"><span class="meta">${job.date}</span><div><h3>${job.org}</h3><small>${job.role}</small></div><p>${job.description}</p></article>`,
    )
    .join("");

  const links = Array.from(document.querySelectorAll(".menu a"));
  const sections = links.map((link) => document.querySelector(link.hash));
  function route() {
    const page = location.hash.split("/")[0];
    const index = Math.max(
      0,
      links.findIndex((link) => link.hash === page),
    );
    sections.forEach((section, i) => {
      section.hidden = i !== index;
      if (i === index) links[i].setAttribute("aria-current", "page");
      else links[i].removeAttribute("aria-current");
    });
    showcases.get(sections[index])?.();
    document.title = links[index].textContent + " · Cole Clifford";
  }
  // Selecting the current section again closes its gallery even without a hash change.
  document.querySelector(".mast").addEventListener("click", (event) => {
    if (event.target.closest("a")?.hash === location.hash) route();
  });
  window.addEventListener("hashchange", route);
  route();
})();
