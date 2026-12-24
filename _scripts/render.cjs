// Run node _scripts/render.cjs after editing js/data.js. No dependencies or server required.
// --check reports stale HTML without writing files.
const fs = require("node:fs");
const path = require("node:path");
const { projects, timeline, feed, workLinks, workHash } = require("../js/data.js");
const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

function work(item) {
  const size = item.title.length > 14 ? "long wide" : item.title.length > 9 ? "long" : "";
  return `<article id="${workHash(item).slice(1)}">
  <div class="eyebrow">${escape(item.figure.label)}</div>
  <h2${size ? ` class="${size}"` : ""}>${escape(item.title)}</h2>
  <p>${escape(item.description)}</p>
  <div class="links">${workLinks(item)}</div>
</article>`;
}

function job(item) {
  return `<article class="job">
  <span class="meta">${escape(item.date)}</span>
  <div><h3>${escape(item.org)}</h3><small>${escape(item.role)}</small></div>
  <p>${escape(item.description)}</p>
</article>`;
}

function entry(item) {
  return `<a class="entry" href="${escape(item.url)}" target="_blank" rel="noopener">
  <time class="meta" datetime="${item.date}">${dateFormat.format(new Date(item.date))}</time>
  <div class="title"><h2>${escape(item.title)}</h2><p>${escape(item.description)}</p></div>
  <span class="kind">${escape(item.type)}</span>
</a>`;
}

function render(file, blocks) {
  const target = path.resolve(__dirname, "..", file);
  const original = fs.readFileSync(target, "utf8");
  let html = original;
  for (const [name, lines] of Object.entries(blocks)) {
    const start = `<!-- render:${name} -->`;
    const end = `<!-- /render:${name} -->`;
    const a = html.indexOf(start);
    const b = html.indexOf(end);
    if (a < 0 || b < a) throw new Error(`Missing ${name} markers in ${file}`);
    const pad = html.slice(html.lastIndexOf("\n", a) + 1, a);
    const content = lines.join("\n").split("\n").map(line => pad + line).join("\n");
    html = html.slice(0, a + start.length) + "\n" + content + "\n" + pad + html.slice(b);
  }
  if (html === original) return;
  if (process.argv.includes("--check")) throw new Error(`Run node _scripts/render.cjs to update ${file}`);
  fs.writeFileSync(target, html);
}

render("index.html", {
  research: projects.filter(item => item.group === "research").map(work),
  projects: projects.filter(item => item.group === "projects").map(work),
  roles: timeline.map(job),
});
render("feed/index.html", { archive: feed.map(entry) });
