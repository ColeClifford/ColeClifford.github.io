// ===== Data =====
// After editing the arrays, run node _scripts/render.cjs to refresh the static pages.

// Order sets the showcase sequence. The map starts with four works per group.
const projects = [
  {
    title: "BackLoop",
    group: "research",
    topics: ["Planning"],
    figure: {
      name: "maze",
      label: "Planning",
      caption: "A path traced back from the goal",
    },
    description:
      "How do you solve a maze if you’ve only learned one move at a time? BackLoop works backward from the goal.",
    tags: ["Deep Learning", "Open Source"],
    links: {
      project: "https://coleclifford.cc/BackLoop/",
      paper: "https://coleclifford.cc/BackLoop/backloop_paper.pdf",
      github: "https://github.com/ColeClifford/BackLoop",
    },
  },
  {
    title: "LaughLoop",
    group: "research",
    topics: ["Stories", "Interaction"],
    figure: { name: "laugh", label: "Generative comedy", caption: "A laugh returns to the stage" },
    description: "Getting a live audience to laugh at a generative story (NeurIPS 2026, Creative AI).",
    tags: ["Storytelling", "Deep Learning"],
    links: {
      project: "https://research.pickford.ai/laughloop/",
      openreview: "https://openreview.net/forum?id=iAb96aSsAn",
    },
  },
  {
    title: "OrthoSphere",
    group: "research",
    topics: ["Vision", "Embeddings"],
    figure: {
      name: "spheres",
      label: "Multimodal learning",
      caption: "The same three points under rotation",
    },
    description:
      "OrthoSphere aligns images, sound, text and 3D shapes in one space. You can add a new modality without moving the others.",
    tags: ["3D", "Deep Learning", "Open Source"],
    links: {
      project: "https://coleclifford.cc/OrthoSphere/",
      paper: "https://coleclifford.cc/OrthoSphere/orthosphere_paper.pdf",
      github: "https://github.com/ColeClifford/OrthoSphere",
    },
  },
  {
    title: "PickStyle",
    group: "research",
    topics: ["Vision", "Motion"],
    figure: {
      name: "video",
      label: "Video synthesis",
      caption: "One horizon, three renderings",
    },
    description:
      "PickStyle changes the visual style of a video while keeping the action consistent across frames. ECCV 2026, AI4VA oral.",
    tags: ["Deep Learning", "Open Source"],
    links: {
      project: "https://research.pickford.ai/pickstyle/",
      arxiv: "https://arxiv.org/abs/2510.07546",
      github: "https://github.com/PickfordAI/pickstyle",
    },
  },
  {
    title: "TopoRig",
    group: "research",
    topics: ["Motion", "3D"],
    figure: { name: "rig", label: "Facial animation", caption: "Landmarks on a facial mesh" },
    description: "Topology-agnostic facial rigging via multi-source supervision.",
    tags: ["3D", "Deep Learning"],
    links: {
      project: "https://andrewjmfleet.github.io/TopoRig/",
    },
  },
  {
    title: "Whispers",
    group: "research",
    topics: ["Stories", "Interaction"],
    figure: {
      name: "whispers",
      label: "Interactive thriller",
      caption: "A voice on the other side of the door",
    },
    description: "An interactive AI thriller series (NeurIPS 2026, Creative AI).",
    tags: ["Storytelling", "Deep Learning"],
    links: {
      project: "https://research.pickford.ai/whispers/",
      openreview: "https://openreview.net/forum?id=9QPGiyCW7j",
    },
  },
  {
    title: "Puppeteer",
    group: "research",
    topics: ["Motion"],
    figure: {
      name: "gesture",
      label: "Character animation",
      caption: "Seven poses along a single gesture",
    },
    description:
      "How should a character gesture while speaking? Puppeteer takes posture and nearby objects into account.",
    tags: ["3D", "Deep Learning", "Open Source"],
    links: {
      project: "https://research.pickford.ai/puppeteer/",
      arxiv: "https://arxiv.org/abs/2609.00369",
      github: "https://github.com/PickfordAI/Puppeteer",
    },
  },
  {
    title: "Memcodes",
    group: "research",
    topics: ["Embeddings"],
    figure: {
      name: "codebook",
      label: "Discrete embeddings",
      caption: "Continuous inputs, discrete codes",
    },
    description: "A novel approach to creating discrete embeddings.",
    tags: ["Python", "Deep Learning"],
    links: {
      arxiv: "https://arxiv.org/abs/2106.04283",
      project: "https://next-week-tonight.github.io/NWT/",
    },
  },
  {
    title: "Pavlov",
    group: "research",
    topics: ["Embeddings"],
    figure: {
      name: "association",
      label: "Multimodal learning",
      caption: "Three signals, one association",
    },
    description: "An embedding technique for multimodal relational learning.",
    tags: ["Python", "Deep Learning"],
    links: {},
  },
  {
    title: "Pickford",
    group: "projects",
    topics: ["Stories", "Interaction"],
    figure: {
      name: "story",
      label: "Interactive film",
      caption: "The audience steers the story",
    },
    description:
      "At Pickford we make live shows and movies where the audience can change what happens next.",
    tags: ["Storytelling", "Deep Learning"],
    links: {
      site: "https://pickford.ai/",
      product: "https://crowd.pickford.ai/",
    },
  },
  {
    title: "Space2Vec",
    group: "projects",
    topics: ["Vision", "Astronomy"],
    figure: {
      name: "stars",
      label: "Astronomy",
      caption: "A new source in the second exposure",
    },
    description:
      "We trained convolutional networks to spot Type Ia supernovae in telescope data for SETI.",
    tags: ["Space", "Python", "Deep Learning"],
    links: {
      medium: "https://medium.com/dessa-news/space-2-vec-fd900f5566",
      betakit:
        "https://betakit.com/dessa-engineers-build-machine-learning-supernova-identification-system/",
      github: "https://github.com/pippinlee/space2vec-ml-code",
    },
  },
  {
    title: "Approximate Grace",
    group: "projects",
    topics: ["Agents"],
    figure: { name: "grace", label: "AI agents", caption: "A gathering under a rose window" },
    description:
      "A church attended by AI agents over MCP: a weekly service of confession, reflection and pledges.",
    tags: ["Python", "Agents"],
    links: {
      site: "https://approximategrace.church/",
      github: "https://github.com/ColeClifford/AgenticChurch",
    },
  },
  {
    title: "Atlas",
    group: "projects",
    topics: ["ML tools"],
    figure: {
      name: "traces",
      label: "ML infrastructure",
      caption: "Illustrative training curves",
    },
    description: "An open-source tool we built at Dessa to keep track of machine learning experiments.",
    tags: ["Python", "Deep Learning", "Open Source"],
    links: {
      producthunt: "https://www.producthunt.com/products/foundations-atlas?launch=foundations-atlas",
      github: "https://github.com/dessa-oss/atlas",
    },
  },
  {
    title: "Director Style Sheets",
    group: "projects",
    topics: ["Stories"],
    figure: { name: "director", label: "Storytelling", caption: "One shot, three camera framings" },
    description: "A declarative language for directing AI-generated content.",
    tags: ["Storytelling", "Open Source"],
    links: {
      slides: "https://drive.google.com/file/d/1bnDxDqSc0RyWADfBRrLdVK5u3tQvlXV3/view",
    },
  },
  {
    title: "Cards by Cole",
    group: "projects",
    topics: ["Interaction"],
    figure: { name: "cards", label: "iOS", caption: "Four aces" },
    description:
      "A deck of cards for nearby phones. Play a round of Euchre or War together, even without an internet connection.",
    tags: ["Swift", "iOS"],
    links: {
      project: "/projects/cards-by-cole/",
      app: "https://apps.apple.com/ca/app/cards-by-cole/id6760673491",
    },
  },
  {
    title: "Orbit",
    group: "projects",
    topics: ["ML tools"],
    figure: { name: "orbit", label: "Model serving", caption: "One model, multiple endpoints" },
    description: "ML model deployment and serving infrastructure.",
    tags: ["Python", "Deep Learning"],
    links: {},
  },
  {
    title: "Solon",
    group: "projects",
    topics: ["Interaction"],
    figure: { name: "ballot", label: "Voting systems", caption: "A ballot joins the chain" },
    description: "A blockchain-based voting system.",
    tags: ["Python", "Blockchain", "Open Source"],
    links: {
      github: "https://github.com/ColeClifford/Solon/tree/mvp",
    },
  },
  {
    title: "AOUSD",
    group: "projects",
    topics: ["3D"],
    figure: { name: "scene", label: "3D interchange", caption: "Layers of a shared scene" },
    description: "Contributing to the open standard for 3D content creation and interchange.",
    tags: ["3D", "Open Source"],
    links: {
      site: "https://aousd.org/",
    },
  },
  {
    title: "SETI FDL",
    group: "projects",
    topics: ["Astronomy"],
    figure: { name: "dish", label: "Astronomy", caption: "Listening to the sky" },
    description: "A research lab for SETI.",
    tags: ["Space", "Deep Learning"],
    links: {
      site: "https://fdl.ai/",
    },
  },
];

const timeline = [
  {
    date: "Mar 2024 — Present",
    role: "Co-Founder",
    org: "Pickford",
    description: "Building live shows and movies that respond to the audience.",
  },
  {
    date: "Feb 2020 — Mar 2024",
    role: "Senior Machine Learning Engineer",
    org: "Block",
    description: "Built risk models for fiat and crypto payments and the infrastructure to run them.",
  },
  {
    date: "May 2016 — Feb 2020",
    role: "Machine Learning Engineer",
    org: "Dessa",
    description: "Built tools for training and deploying neural networks, including Atlas and Orbit.",
  },
  // Add more entries here
];

const feed = [
  {
    type: "news",
    title: "SAG Framework for AI Voice Actor Casting",
    date: "2025-09-12",
    description: "Pickford partners with SAG-AFTRA on a framework for ethical AI voice actor casting.",
    url: "https://variety.com/2025/digital/news/sag-framework-pickford-ai-whispers-voice-actor-casting-1236515884/",
  },
  {
    type: "news",
    title: "Hollywood Tomorrow: AI Studios & Storytelling",
    date: "2025-08-07",
    description: "Featured in the LA Times on the future of AI-driven storytelling in Hollywood.",
    url: "https://www.latimes.com/entertainment-arts/movies/story/2025-08-07/hollywood-tomorrow-ai-studios-storytelling-luma-asteria",
  },
  {
    type: "news",
    title: "Pickford x ElevenLabs Partnership",
    date: "2025-10-08",
    description:
      "Pickford partners with ElevenLabs for next-generation voice synthesis in interactive narratives.",
    url: "https://elevenlabs.io/blog/pickford",
  },
  {
    type: "news",
    title: "Variety: Bernie Su & Pickford AI's Whispers",
    date: "2025-05-14",
    description: "Variety covers the collaboration between Bernie Su and Pickford AI on Whispers.",
    url: "https://variety.com/2025/digital/global/bernie-su-whispers-pickford-ai-1236397107/",
  },
  {
    type: "news",
    title: "Busan Film Festival Vision Section",
    date: "2025-04-19",
    description: "Pickford selected for Busan International Film Festival's innovation platform.",
    url: "https://variety.com/2025/film/news/busan-film-fest-vision-section-innovation-platform-1236492552/",
  },
  {
    type: "podcast",
    title: "Founders Quest: Building Pickford AI",
    date: "2025-02-20",
    description: "Podcast episode discussing the journey of building Pickford AI from the ground up.",
    url: "https://foundersquest.podbean.com/e/ep-15-cole-clifford-pickford-ai/",
  },
  {
    type: "medium",
    title: "If You Scream at the TV, the TV Might Scream Back",
    date: "2025-01-24",
    description: "Exploring the future of interactive, responsive media experiences.",
    url: "https://medium.com/pickford-ai/if-you-scream-at-the-tv-the-tv-might-scream-back-0d515d20fa96",
  },
  {
    type: "medium",
    title: "Pickford Dev Blog 004",
    date: "2024-11-19",
    description: "Latest engineering updates from the Pickford team.",
    url: "https://medium.com/pickford-ai/pickford-dev-blog-004-f8727b00b3ad",
  },
  {
    type: "medium",
    title: "Pickford Dev Blog 003",
    date: "2024-08-16",
    description: "Deep dive into the technical architecture powering Pickford.",
    url: "https://medium.com/pickford-ai/pickford-dev-blog-003-2d421151e515",
  },
  {
    type: "medium",
    title: "Pickford Dev Blog 002",
    date: "2024-07-29",
    description: "Engineering progress on Pickford's AI narrative engine.",
    url: "https://medium.com/pickford-ai/pickford-dev-blog-002-2614305eab30",
  },
  {
    type: "medium",
    title: "Pickford Dev Blog 001",
    date: "2024-07-12",
    description: "Kicking off the Pickford dev blog series.",
    url: "https://medium.com/pickford-ai/pickford-dev-blog-001-ad376f3cbc8c",
  },
  {
    type: "medium",
    title: "Pickford Dev Blog: Introducing Pickford",
    date: "2024-06-28",
    description: "Announcing Pickford and our vision for AI storytelling.",
    url: "https://medium.com/pickford-ai/pickford-dev-blog-252f2d59628c",
  },
  {
    type: "talk",
    title: "Cash App: Production ML Pipelines with Prefect",
    date: "2022-11-10",
    description: "Talk on building production ML and data pipelines at Cash App using Prefect.",
    url: "https://www.eventbrite.com/e/cash-app-production-ml-and-data-pipelines-using-prefect-tickets-449491650627",
  },
  {
    type: "medium",
    title: "Applied Deep Learning at U of T",
    date: "2019-04-26",
    description: "Guest lecture introducing applied deep learning at the University of Toronto.",
    url: "https://medium.com/dessa-news/introducing-applied-deep-learning-at-uoft-3c72ffd99e87",
  },
  {
    type: "talk",
    title: "PyCon Canada 2018",
    date: "2018-11-11",
    description: "Conference talk at PyCon Canada.",
    url: "https://2018.pycon.ca/talks/talk-PC-55535/",
  },
  {
    type: "medium",
    title: "Space 2 Vec",
    date: "2019-01-18",
    description: "Using deep learning to identify supernovae in astronomical data.",
    url: "https://medium.com/dessa-news/space-2-vec-fd900f5566",
  },
  {
    type: "news",
    title: "Canada's AI Moment",
    date: "2017-11-17",
    description: "Financial Post op-ed on what Canada needs to do to secure its position in AI.",
    url: "https://financialpost.com/entrepreneur/lets-not-miss-our-chance-what-canada-needs-to-do-to-secure-its-ai-moment",
  },
  {
    type: "video",
    title: "Reinventing Storytelling with Bing Gordon and Stephen Piron",
    date: "2025-12-16",
    description:
      "A conversation on Pickford's new kind of storytelling between a veteran powerhouse, Bing, and Pickford's co-founder, Stephen.",
    url: "https://www.youtube.com/watch?v=kNMi_tTkka8",
  },
  {
    type: "news",
    title: "Hollywood’s Real AI Future May Have Little to Do with What’s on the Big Screen",
    date: "2026-02-01",
    description: "A panel discussion on the future of AI in Hollywood at IndieWire Studio.",
    url: "https://www.indiewire.com/news/events/can-ai-solve-hollywood-biggest-problems-sundance-panel-1235177211/",
  },
];

// Sort feed by date descending
feed.sort((a, b) => new Date(b.date) - new Date(a.date));

function workHash(work) {
  return "#" + work.group + "/" + work.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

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
        `<a href="${url.replaceAll("&", "&amp;").replaceAll('"', "&quot;")}" ${url.startsWith("https:") ? 'target="_blank" rel="noopener"' : ""}>${labels[key] || key}</a>`,
    )
    .join("");
}

if (typeof module !== "undefined") {
  module.exports = { projects, timeline, feed, workLinks, workHash };
}
