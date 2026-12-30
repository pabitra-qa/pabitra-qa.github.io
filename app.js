// Shared shell for every page: sidebar / bottom tabs, top bar, theme button and app galleries
(() => {
  const THEMES = {
    light: ["Light", "#fffdf9", "fa-sun"],
    dark: ["Dark", "#1d1915", "fa-moon"],
  };
  const PAGES = [
    ["index.html", "Home", "fa-house"],
    ["about.html", "About", "fa-user"],
    ["skills.html", "Expertise", "fa-layer-group"],
    ["professional-journey.html", "Journey", "fa-route"],
  ];
  const APPS = [
    ["mf-dashboard.html", "My MF Dashboard", "fa-chart-pie"],
    ["money-trail.html", "My Money Trail", "fa-indian-rupee-sign"],
    ["financial-calculator.html", "Financial Calculator", "fa-calculator"],
  ];
  const current = location.pathname.split("/").pop() || "index.html";
  const title = document.body.dataset.title;
  const brand = `<a class="brand" href="index.html" aria-label="Pabitra Swain, home">
      <svg class="mark" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M40.5 25.5A17 17 0 1 1 29 7.9"/><path d="M15 23l8 8L41 11"/></svg>
      <span class="brand-div"></span><span><b>Pabitra <em>Swain</em></b><small>SDET · QA Automation</small></span></a>`;
  const link = ([href, label, icon], cls = "") =>
    `<a class="${cls}" href="${href}" title="${label}"${href === current || (inApps && href === "apps.html") ? ' aria-current="page"' : ""}><i class="fa-solid ${icon}" aria-hidden="true"></i><span>${label}</span></a>`;
  const inApps = [...APPS.map(([href]) => href), "open-source.html"].includes(
    current,
  );
  document.body.insertAdjacentHTML(
    "afterbegin",
    `<aside class="sidebar">${brand}
      <nav class="nav" aria-label="Main">
        <div class="nav-group">Portfolio</div>${PAGES.map((page) => link(page)).join("")}
        <div class="nav-group">Apps</div>
        ${APPS.map((app) => link(app, "desk")).join("")}
        ${link(["open-source.html", "Open Source", "fa-code-branch"], "desk")}
        ${link(["apps.html", "Apps", "fa-table-cells-large"], "touch")}
        <div class="nav-group">Reach me</div>
        ${link(["connect.html", "Connect", "fa-paper-plane"])}
      </nav>
    </aside>
    <header class="topbar">
      <button type="button" class="icon-btn menu-btn" aria-label="Expand or collapse menu"><i class="fa-solid fa-bars" aria-hidden="true"></i></button>
      ${brand}<h1>${title}</h1>
      <button type="button" class="icon-btn theme-btn"></button>
    </header>`,
  );

  const save = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  };
  const root = document.documentElement;
  // screenshots follow the theme, and phones get phone screenshots
  const phone = matchMedia("(max-width: 640px)");
  const showShots = () =>
    document.querySelectorAll("img[data-shot]").forEach((img) => {
      const src = `shots/${img.dataset.shot}-${root.dataset.theme}${phone.matches ? "-m" : ""}.webp`;
      img.src = src;
      if (img.parentElement.tagName === "A") img.parentElement.href = src;
    });
  const themeButton = document.querySelector(".theme-btn");
  phone.addEventListener("change", showShots);
  const apply = (theme) => {
    const [name, color, icon] = THEMES[theme];
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = color;
    themeButton.innerHTML = `<i class="fa-solid ${icon}" aria-hidden="true"></i>`;
    themeButton.title = `${name} theme`;
    themeButton.setAttribute("aria-label", `${name} theme. Click to switch`);
    showShots();
  };
  apply(root.dataset.theme === "light" ? "light" : "dark");
  themeButton.addEventListener("click", () => {
    const names = Object.keys(THEMES);
    const next = names[(names.indexOf(root.dataset.theme) + 1) % names.length];
    apply(next);
    save("portfolio.theme", next);
  });

  try {
    root.classList.toggle(
      "collapsed",
      localStorage.getItem("portfolio.sidebar") === "collapsed",
    );
  } catch (e) {}
  document.querySelector(".menu-btn").addEventListener("click", () => {
    save(
      "portfolio.sidebar",
      root.classList.toggle("collapsed") ? "collapsed" : "open",
    );
  });

  document.querySelector(".thumbs")?.addEventListener("click", (e) => {
    const picked = e.target.closest("[data-view]");
    if (!picked) return;
    const { appName } = picked.parentElement.dataset;
    const stage = document.querySelector(".stage img");
    stage.dataset.shot = picked.dataset.view;
    stage.alt = `${appName}: ${picked.textContent.trim()} screen`;
    picked.parentElement
      .querySelectorAll("button")
      .forEach((b) => b.setAttribute("aria-pressed", b === picked));
    showShots();
  });

  // years of experience, counted from the first job so "7+ years" and the resume's file name stay current
  const started = new Date(2019, 8, 19);
  const now = new Date();
  const anniversary = new Date(
    now.getFullYear(),
    started.getMonth(),
    started.getDate(),
  );
  const years =
    now.getFullYear() - started.getFullYear() - (now < anniversary ? 1 : 0);
  document.querySelectorAll(".years").forEach((el) => (el.textContent = years));
  document
    .querySelectorAll('a[href^="resume.pdf"]')
    .forEach((a) => (a.download = a.download.replace(/\d+yrs/, `${years}yrs`)));

  // how long each job lasted, worked out from its dates so the current one stays up to date
  document.querySelectorAll(".when[data-from]").forEach((when) => {
    const to = when.dataset.to ? new Date(when.dataset.to) : new Date();
    const months = Math.round(
      (to - new Date(when.dataset.from)) / (30.44 * 24 * 60 * 60 * 1000),
    );
    const part = (n, unit) => (n ? `${n} ${unit}${n > 1 ? "s" : ""}` : "");
    const length = [
      part(Math.floor(months / 12), "yr"),
      part(months % 12, "mo"),
    ]
      .filter(Boolean)
      .join(" ");
    if (length) when.textContent += ` · ${length}`;
  });

  // Journey: companies beside the selected job on wide screens, an accordion on phones
  const companies = [...document.querySelectorAll(".company")];
  const select = (chosen) =>
    companies.forEach((company) => {
      company
        .querySelector("button")
        .setAttribute("aria-expanded", company === chosen);
      company.querySelector(".job").hidden = company !== chosen;
    });
  if (companies.length) {
    const fromLink = () =>
      companies.find((company) => `#${company.id}` === location.hash);
    select(fromLink() || companies[0]);
    addEventListener("hashchange", () => fromLink() && select(fromLink()));
    companies.forEach((company) =>
      company
        .querySelector("button")
        .addEventListener("click", () =>
          select(
            phone.matches && !company.querySelector(".job").hidden
              ? null
              : company,
          ),
        ),
    );
    // the wide layout always shows one job
    phone.addEventListener(
      "change",
      () =>
        !phone.matches &&
        companies.every((c) => c.querySelector(".job").hidden) &&
        select(companies[0]),
    );
  }

  // App pages on phones: dots that follow the swiped screens
  const screens = document.querySelector(".thumbs");
  if (screens) {
    const slides = [...screens.children];
    screens.insertAdjacentHTML(
      "afterend",
      `<div class="dots" aria-hidden="true">${slides.map(() => "<i></i>").join("")}</div>`,
    );
    const dots = [...screens.nextElementSibling.children];
    const mark = () => {
      // the last screen never reaches the left edge, so the end of the scroll counts as the last one
      const atEnd =
        screens.scrollLeft >= screens.scrollWidth - screens.clientWidth - 2;
      const step = slides[1].offsetLeft - slides[0].offsetLeft;
      const index =
        atEnd && screens.scrollLeft > 0
          ? slides.length - 1
          : Math.round(screens.scrollLeft / (step || 1));
      dots.forEach((dot, i) => dot.classList.toggle("on", i === index));
    };
    screens.addEventListener("scroll", mark, { passive: true });
    mark();
  }
})();
