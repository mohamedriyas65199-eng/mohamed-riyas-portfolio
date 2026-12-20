(function () {
  "use strict";

  const API = API_BASE_URL + "/api";

  const container = document.getElementById("project-content");
  if (!container) return;

  function renderMessage(heading, body) {
    container.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "project-empty";

    const h1 = document.createElement("h1");
    h1.className = "project-heading";
    h1.textContent = heading;

    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = body;

    wrap.appendChild(h1);
    wrap.appendChild(p);
    container.appendChild(wrap);
  }

  function renderProject(project) {
    container.innerHTML = "";

    document.title = project.title + " — Mohamed Riyas A";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && project.tagline) {
      metaDesc.setAttribute("content", project.tagline);
    }

    const header = document.createElement("header");
    header.className = "project-header";

    const metaRow = document.createElement("p");
    metaRow.className = "project-meta-line";
    metaRow.textContent = project.featured
      ? String(project.year) + " — Featured Project"
      : String(project.year);

    const title = document.createElement("h1");
    title.className = "project-heading";
    title.textContent = project.title;

    const tagline = document.createElement("p");
    tagline.className = "project-tagline";
    tagline.textContent = project.tagline;

    header.appendChild(metaRow);
    header.appendChild(title);
    header.appendChild(tagline);

    if (Array.isArray(project.tech_stack) && project.tech_stack.length > 0) {
      const tags = document.createElement("ul");
      tags.className = "work-tags project-tags";
      project.tech_stack.forEach(function (tech) {
        const li = document.createElement("li");
        li.className = "tag";
        li.textContent = tech;
        tags.appendChild(li);
      });
      header.appendChild(tags);
    }

    const actions = document.createElement("div");
    actions.className = "project-actions";

    const githubHref = project.github_url || "https://github.com/mohamedriyas65199-eng";
    const githubLink = document.createElement("a");
    githubLink.className = "btn btn-primary";
    githubLink.href = githubHref;
    githubLink.target = "_blank";
    githubLink.rel = "noopener noreferrer";
    githubLink.textContent = project.github_url ? "View on GitHub →" : "GitHub Profile →";
    actions.appendChild(githubLink);

    if (project.live_url) {
      const liveLink = document.createElement("a");
      liveLink.className = "text-link";
      liveLink.href = project.live_url;
      liveLink.target = "_blank";
      liveLink.rel = "noopener noreferrer";
      liveLink.textContent = "Live demo →";
      actions.appendChild(liveLink);
    }

    header.appendChild(actions);
    container.appendChild(header);

    const body = document.createElement("div");
    body.className = "project-body";

    const descSection = document.createElement("section");
    descSection.className = "project-section";
    const descLabel = document.createElement("p");
    descLabel.className = "section-label";
    descLabel.innerHTML = '<span class="label-num">01</span> &mdash; Overview';
    const descText = document.createElement("p");
    descText.className = "project-description";
    descText.textContent = project.description;
    descSection.appendChild(descLabel);
    descSection.appendChild(descText);
    body.appendChild(descSection);

    if (Array.isArray(project.highlights) && project.highlights.length > 0) {
      const hlSection = document.createElement("section");
      hlSection.className = "project-section";
      const hlLabel = document.createElement("p");
      hlLabel.className = "section-label";
      hlLabel.innerHTML = '<span class="label-num">02</span> &mdash; Key Highlights';

      const hlList = document.createElement("ul");
      hlList.className = "highlight-list";
      project.highlights.forEach(function (itemText) {
        const li = document.createElement("li");
        li.textContent = itemText;
        hlList.appendChild(li);
      });

      hlSection.appendChild(hlLabel);
      hlSection.appendChild(hlList);
      body.appendChild(hlSection);
    }

    container.appendChild(body);
  }

  async function loadProject() {
    const params = new URLSearchParams(window.location.search);
    const slug = (params.get("slug") || "").trim();

    if (!slug) {
      renderMessage("Project not specified", "Select a project from the home page to view its details.");
      return;
    }

    try {
      const response = await fetch(API + "/projects/" + encodeURIComponent(slug) + "/");
      if (response.status === 404) {
        renderMessage("Project not found", "No project matches the requested URL.");
        return;
      }
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }
      const data = await response.json();
      renderProject(data);
    } catch (_err) {
      renderMessage(
        "Unable to load project",
        "Make sure the Django API server is running and try again."
      );
    }
  }

  loadProject();
})();
