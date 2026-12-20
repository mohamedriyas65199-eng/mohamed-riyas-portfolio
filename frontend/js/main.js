(function () {
  "use strict";

  const API = API_BASE_URL + "/api";

  /* ---------- Mobile Navigation ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  if (toggle && mobileNav) {
    function setMenuOpen(isOpen) {
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.textContent = isOpen ? "Close" : "Menu";
      mobileNav.hidden = !isOpen;
      mobileNav.classList.toggle("is-open", isOpen);
    }

    toggle.addEventListener("click", function () {
      const isExpanded = toggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isExpanded);
    });

    mobileNav.addEventListener("click", function (event) {
      if (event.target.closest(".mobile-nav-link")) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 768 && toggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
      }
    });
  }

  /* ---------- Selected Work ---------- */
  const projectsContainer = document.getElementById("projects-list");

  function renderProjects(projects) {
    projectsContainer.innerHTML = "";

    if (!Array.isArray(projects) || projects.length === 0) {
      const empty = document.createElement("p");
      empty.className = "status-note";
      empty.textContent = "No projects published yet.";
      projectsContainer.appendChild(empty);
      return;
    }

    projects.forEach(function (project) {
      const item = document.createElement("article");
      item.className = "work-item";

      const year = document.createElement("span");
      year.className = "work-year";
      year.textContent = String(project.year);

      const content = document.createElement("div");

      const title = document.createElement("h3");
      title.className = "work-title";

      const titleLink = document.createElement("a");
      titleLink.href = "project.html?slug=" + encodeURIComponent(project.slug);
      titleLink.textContent = project.title;
      title.appendChild(titleLink);

      if (project.featured) {
        const badge = document.createElement("span");
        badge.className = "work-featured";
        badge.textContent = "Featured";
        title.appendChild(badge);
      }

      const tagline = document.createElement("p");
      tagline.className = "work-tagline";
      tagline.textContent = project.tagline;

      const tagsList = document.createElement("ul");
      tagsList.className = "work-tags";
      (project.tech_stack || []).forEach(function (tech) {
        const li = document.createElement("li");
        li.className = "tag";
        li.textContent = tech;
        tagsList.appendChild(li);
      });

      content.appendChild(title);
      content.appendChild(tagline);
      content.appendChild(tagsList);

      const action = document.createElement("a");
      action.className = "work-link";
      action.href = "project.html?slug=" + encodeURIComponent(project.slug);
      action.textContent = "Read case study →";

      item.appendChild(year);
      item.appendChild(content);
      item.appendChild(action);
      projectsContainer.appendChild(item);
    });
  }

  async function loadProjects() {
    if (!projectsContainer) return;
    projectsContainer.innerHTML = "";
    const loadingNote = document.createElement("p");
    loadingNote.className = "status-note";
    loadingNote.textContent = "Waking up the server…";
    projectsContainer.appendChild(loadingNote);

    try {
      const response = await fetch(API + "/projects/");
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }
      const data = await response.json();
      renderProjects(data);
    } catch (_err) {
      projectsContainer.innerHTML = "";
      const note = document.createElement("p");
      note.className = "status-note";
      note.textContent = "Unable to load projects. Make sure the backend API server is running.";
      projectsContainer.appendChild(note);
    }
  }

  /* ---------- Skills ---------- */
  const skillsContainer = document.getElementById("skills-list");
  const CATEGORY_ORDER = ["Languages", "Frontend", "Backend", "Database", "Tools"];

  function renderSkills(skills) {
    skillsContainer.innerHTML = "";

    if (!Array.isArray(skills) || skills.length === 0) {
      const empty = document.createElement("p");
      empty.className = "status-note";
      empty.textContent = "No skills listed yet.";
      skillsContainer.appendChild(empty);
      return;
    }

    const grouped = new Map();
    skills.forEach(function (skill) {
      const category = skill.category || "Other";
      if (!grouped.has(category)) {
        grouped.set(category, []);
      }
      grouped.get(category).push(skill);
    });

    const categories = Array.from(grouped.keys()).sort(function (a, b) {
      const ai = CATEGORY_ORDER.indexOf(a);
      const bi = CATEGORY_ORDER.indexOf(b);
      if (ai === -1 && bi === -1) return a.localeCompare(b);
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });

    categories.forEach(function (category) {
      const row = document.createElement("div");
      row.className = "skill-row";

      const label = document.createElement("div");
      label.className = "skill-category";
      label.textContent = category;

      const items = document.createElement("div");
      items.className = "skill-items";
      const sortedNames = grouped
        .get(category)
        .slice()
        .sort(function (a, b) {
          return (a.order || 0) - (b.order || 0);
        })
        .map(function (s) {
          return s.name;
        });
      items.textContent = sortedNames.join(" · ");

      row.appendChild(label);
      row.appendChild(items);
      skillsContainer.appendChild(row);
    });
  }

  async function loadSkills() {
    if (!skillsContainer) return;
    try {
      const response = await fetch(API + "/skills/");
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }
      const data = await response.json();
      renderSkills(data);
    } catch (_err) {
      skillsContainer.innerHTML = "";
      const note = document.createElement("p");
      note.className = "status-note";
      note.textContent = "Unable to load skills. Make sure the backend API server is running.";
      skillsContainer.appendChild(note);
    }
  }

  /* ---------- Contact Form ---------- */
  const contactForm = document.getElementById("contact-form");
  const contactStatus = document.getElementById("contact-status");
  const contactSubmit = document.getElementById("contact-submit");

  function setStatus(message, type) {
    if (!contactStatus) return;
    contactStatus.textContent = message;
    contactStatus.className = "form-status" + (type ? " is-" + type : "");
  }

  function formatApiErrors(data) {
    if (!data || typeof data !== "object") {
      return "Please check your entries and try again.";
    }
    const messages = [];
    Object.keys(data).forEach(function (field) {
      const val = data[field];
      const text = Array.isArray(val) ? val.join(" ") : String(val);
      const label = field.charAt(0).toUpperCase() + field.slice(1);
      messages.push(label + ": " + text);
    });
    return messages.join(" ");
  }

  if (contactForm) {
    contactForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      const payload = {
        name: contactForm.elements.name.value.trim(),
        email: contactForm.elements.email.value.trim(),
        subject: contactForm.elements.subject.value.trim(),
        message: contactForm.elements.message.value.trim(),
      };

      if (!payload.name || !payload.email || !payload.subject || !payload.message) {
        setStatus("Please fill in all fields before sending.", "error");
        return;
      }

      if (contactSubmit) {
        contactSubmit.disabled = true;
        contactSubmit.textContent = "Sending…";
      }
      setStatus("", "");

      try {
        const response = await fetch(API + "/contact/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await response.json().catch(function () {
          return null;
        });

        if (!response.ok) {
          setStatus(formatApiErrors(data), "error");
          return;
        }

        contactForm.reset();
        setStatus("Message sent. Thank you for reaching out.", "success");
      } catch (_err) {
        setStatus(
          "Could not send message. Make sure the backend API server is running.",
          "error"
        );
      } finally {
        if (contactSubmit) {
          contactSubmit.disabled = false;
          contactSubmit.textContent = "Send message";
        }
      }
    });
  }

  /* ---------- Subtle Fade-up on Scroll ---------- */
  const revealNodes = document.querySelectorAll(".reveal");
  if (revealNodes.length > 0) {
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealNodes.forEach(function (el) {
        el.classList.add("is-visible");
      });
    } else {
      const observer = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );
      revealNodes.forEach(function (el) {
        observer.observe(el);
      });
    }
  }

  loadProjects();
  loadSkills();
})();
