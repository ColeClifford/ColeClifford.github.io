(() => {
  function entry(item) {
    const link = document.createElement("a");
    link.className = "entry";
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener";
    const date = new Date(item.date + "T00:00:00").toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    link.innerHTML = `<time class="meta" datetime="${item.date}">${date}</time><div class="title"><h3>${item.title}</h3></div><span class="kind">${item.type}</span>`;
    return link;
  }
  const recent = document.getElementById("recent");
  if (recent) {
    const compact = matchMedia("(max-height: 600px)");
    function recentItems() {
      recent.replaceChildren(...feed.slice(0, compact.matches ? 2 : 4).map(entry));
    }
    compact.addEventListener("change", recentItems);
    recentItems();
    return;
  }
  const archive = document.getElementById("feed-years");
  const entries = Array.from(archive.children);
  const filters = document.getElementById("feed-kinds");
  const types = ["all", ...new Set(feed.map((item) => item.type))];
  const matches = (item, type) => type === "all" || item.type === type;
  const previous = document.getElementById("previous");
  const next = document.getElementById("next");
  const counter = document.getElementById("page-number");
  let selected = "all",
    pages = [],
    page = 0;
  function render() {
    const visible = new Set(pages[page]);
    entries.forEach(row => { row.hidden = !visible.has(row); });
    counter.textContent = `${page + 1} / ${pages.length}`;
    previous.disabled = page === 0;
    next.disabled = page === pages.length - 1;
  }
  function show(type) {
    if (selected !== type) page = 0;
    selected = type;
    for (const b of filters.children) b.setAttribute("aria-pressed", String(b.dataset.type === type));
    const nodes = entries.filter((row, i) => {
      row.hidden = !matches(feed[i], type);
      return !row.hidden;
    });
    const available = archive.clientHeight;
    let used = 0;
    pages = [[]];
    for (const row of nodes) {
      const height = row.getBoundingClientRect().height;
      if (used > 0 && used + height > available) {
        pages.push([]);
        used = 0;
      }
      pages.at(-1).push(row);
      used += height;
    }
    page = Math.min(page, pages.length - 1);
    render();
  }
  previous.addEventListener("click", () => {
    page--;
    render();
  });
  next.addEventListener("click", () => {
    page++;
    render();
  });
  new ResizeObserver(() => show(selected)).observe(archive);
  types.forEach((type) => {
    const button = document.createElement("button");
    button.dataset.type = type;
    button.textContent = `${type[0].toUpperCase() + type.slice(1)} (${feed.filter((item) => matches(item, type)).length})`;
    button.addEventListener("click", () => show(type));
    filters.append(button);
  });
  show("all");
})();
