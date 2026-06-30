import { header, footer, resumeMatchModal } from "../components/common.js";
import { jobDescriptionPage } from "../pages/page-modules.js";

const routes = {
  "/": { active: "search-results.html", render: jobDescriptionPage },
  "/index.html": { active: "search-results.html", render: jobDescriptionPage },
  "/pages/job-description.html": { active: "search-results.html", render: jobDescriptionPage }
};

const normalizePath = () => {
  const path = window.location.pathname.endsWith("/") ? `${window.location.pathname}index.html` : window.location.pathname;
  const basePath = ["/job-description-standalone", "/job-description-page"].find((root) => path.startsWith(root));
  return basePath ? path.slice(basePath.length) || "/" : path;
};

function render() {
  const route = routes[normalizePath()] || routes["/"];
  const app = document.querySelector("#app");
  app.setAttribute("tabindex", "-1");
  app.innerHTML = `${header(route.active)}${route.render()}${footer()}${resumeMatchModal()}`;
  bindInteractions();
}

function bindInteractions() {
  const toggle = document.querySelector(".menu-toggle");
  const mobileDrawer = document.querySelector("#mobile-drawer");
  toggle?.addEventListener("click", () => {
    const isOpen = document.body.classList.toggle("drawer-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
    if (mobileDrawer) mobileDrawer.hidden = !isOpen;
  });

  bindHeaderMenus();
  bindResumeMatchModal();
  renderLucideIcons();

  document.querySelectorAll("[data-save]").forEach((button) => {
    const id = button.dataset.save;
    const saved = new Set(JSON.parse(localStorage.getItem("career-template-saved") || "[]"));
    button.setAttribute("aria-pressed", String(saved.has(id)));
    button.classList.toggle("is-active", saved.has(id));
    button.textContent = saved.has(id) ? "♥" : "♡";
    button.addEventListener("click", () => {
      const current = new Set(JSON.parse(localStorage.getItem("career-template-saved") || "[]"));
      current.has(id) ? current.delete(id) : current.add(id);
      localStorage.setItem("career-template-saved", JSON.stringify([...current]));
      button.setAttribute("aria-pressed", String(current.has(id)));
      button.classList.toggle("is-active", current.has(id));
      button.textContent = current.has(id) ? "♥" : "♡";
      updateSavedJobLinks();
    });
  });

  document.querySelectorAll("[data-share]").forEach((button) => {
    button.addEventListener("click", async () => {
      const url = window.location.href;
      if (navigator.share) {
        await navigator.share({ title: document.title, url });
      } else {
        await navigator.clipboard?.writeText(url);
        const label = button.querySelector("span");
        if (label) {
          label.textContent = "Copied";
          setTimeout(() => (label.textContent = "Share"), 1200);
        }
      }
    });
  });

  bindTabs();
  bindJobDescriptionToggle();
  bindViewJobDescription();
  bindSimilarJobsMore();
  updateSavedJobLinks();
}

async function renderLucideIcons() {
  if (!document.querySelector("[data-lucide]")) return;
  await loadScript("https://unpkg.com/lucide@latest/dist/umd/lucide.min.js");
  window.lucide?.createIcons({ attrs: { "stroke-width": 2 } });
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      existing.addEventListener("load", resolve, { once: true });
      if (window.lucide) resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

function bindResumeMatchModal() {
  const modal = document.querySelector("[data-resume-match-modal]");
  if (!modal) return;

  const openButtons = document.querySelectorAll("[data-resume-match-open]");
  const closeButtons = modal.querySelectorAll("[data-resume-match-close]");
  const fileInput = modal.querySelector("[data-resume-match-file]");
  const fileName = modal.querySelector("[data-resume-match-file-name]");
  const consent = modal.querySelector("[data-resume-match-consent]");
  const submit = modal.querySelector("[data-resume-match-submit]");
  const dropzone = modal.querySelector("[data-resume-dropzone]");
  let previouslyFocused = null;

  const updateSubmit = () => {
    if (!submit || !fileInput || !consent) return;
    submit.disabled = !fileInput.files.length || !consent.checked;
  };

  const updateFileName = () => {
    if (!fileName || !fileInput) return;
    fileName.textContent = fileInput.files[0]?.name || "PDF, DOC, DOCX, and TXT files are supported, up to 1MB.";
    updateSubmit();
  };

  const openModal = (trigger) => {
    previouslyFocused = trigger;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    modal.querySelector("[data-resume-match-close]")?.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    previouslyFocused?.focus();
  };

  openButtons.forEach((button) => button.addEventListener("click", () => openModal(button)));
  closeButtons.forEach((button) => button.addEventListener("click", closeModal));
  fileInput?.addEventListener("change", updateFileName);
  consent?.addEventListener("change", updateSubmit);
  submit?.addEventListener("click", closeModal);

  dropzone?.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropzone.classList.add("is-dragging");
  });
  dropzone?.addEventListener("dragleave", () => dropzone.classList.remove("is-dragging"));
  dropzone?.addEventListener("drop", (event) => {
    event.preventDefault();
    dropzone.classList.remove("is-dragging");
    if (!fileInput || !event.dataTransfer?.files.length) return;
    fileInput.files = event.dataTransfer.files;
    updateFileName();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) closeModal();
  });
}

function bindHeaderMenus() {
  const dropdownTriggers = [...document.querySelectorAll("[data-dropdown-trigger]")];
  const mobileTriggers = [...document.querySelectorAll("[data-mobile-submenu-trigger]")];
  const mobileDrawer = document.querySelector("#mobile-drawer");
  const menuToggle = document.querySelector(".menu-toggle");

  const closeDropdowns = () => {
    dropdownTriggers.forEach((trigger) => {
      const menu = document.querySelector(`[data-dropdown-menu="${trigger.dataset.dropdownTrigger}"]`);
      trigger.setAttribute("aria-expanded", "false");
      if (menu) menu.hidden = true;
    });
  };

  const closeMobileDrawer = () => {
    document.body.classList.remove("drawer-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    if (mobileDrawer) mobileDrawer.hidden = true;
  };

  dropdownTriggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.stopPropagation();
      const menu = document.querySelector(`[data-dropdown-menu="${trigger.dataset.dropdownTrigger}"]`);
      const willOpen = trigger.getAttribute("aria-expanded") !== "true";
      closeDropdowns();
      trigger.setAttribute("aria-expanded", String(willOpen));
      if (menu) menu.hidden = !willOpen;
    });
  });

  mobileTriggers.forEach((mobileTrigger) => {
    mobileTrigger.addEventListener("click", () => {
      const target = document.querySelector(`#${mobileTrigger.getAttribute("aria-controls")}`);
      const willOpen = mobileTrigger.getAttribute("aria-expanded") !== "true";
      mobileTrigger.setAttribute("aria-expanded", String(willOpen));
      if (target) target.hidden = !willOpen;
    });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".nav-menu") && !event.target.closest(".utility-menu")) closeDropdowns();
    if (document.body.classList.contains("drawer-open") && !event.target.closest(".mobile-drawer") && !event.target.closest(".menu-toggle")) {
      closeMobileDrawer();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeDropdowns();
      closeMobileDrawer();
    }
  });

  document.querySelectorAll(".mobile-drawer a, .mobile-drawer .btn").forEach((control) => control.addEventListener("click", closeMobileDrawer));
  document.querySelectorAll("#language-menu button").forEach((button) => {
    button.addEventListener("click", () => {
      const label = button.closest(".utility-menu")?.querySelector("[data-dropdown-trigger='language'] span:nth-child(2)");
      if (label) label.textContent = button.lang.toUpperCase();
      closeDropdowns();
    });
  });
}

function updateSavedJobLinks() {
  const savedIds = JSON.parse(localStorage.getItem("career-template-saved") || "[]");
  const count = savedIds.length;
  const label = count > 0 ? `♡ Saved Jobs (${count})` : "♡ Saved Jobs";
  const compact = count > 0 ? `Saved <span class="utility-count">${count}</span>` : "Saved Jobs";
  document.querySelectorAll("[data-saved-link]").forEach((link) => {
    link.innerHTML = link.hasAttribute("data-saved-mobile") ? compact : label;
  });
}

function bindTabs() {
  document.querySelectorAll("[data-tab-filter]").forEach((tab) => {
    tab.addEventListener("click", () => {
      const group = tab.closest(".tabs");
      group.querySelectorAll(".tab").forEach((item) => item.setAttribute("aria-selected", "false"));
      tab.setAttribute("aria-selected", "true");
      const value = tab.dataset.tabFilter;
      const normalizedValue = value.toLowerCase();
      const scope = tab.closest("[data-filter-scope]") || document;
      scope.querySelectorAll("[data-job-card]").forEach((card) => {
        const searchable = `${card.textContent} ${card.dataset.tags || ""}`.toLowerCase();
        const isUnrevealedSimilar = card.dataset.similarExtra === "true" && card.dataset.similarRevealed !== "true";
        const visible = value === "All" || value === "Featured" || searchable.includes(normalizedValue);
        card.hidden = !visible || isUnrevealedSimilar;
      });
    });
  });
}

function expandJobDescriptionCard(card) {
  if (!card) return;
  const toggle = card.querySelector("[data-job-description-toggle]");
  const label = toggle?.querySelector("span");
  card.classList.remove("is-collapsed");
  toggle?.setAttribute("aria-expanded", "true");
  if (label) label.textContent = "Show Less";
}

function bindViewJobDescription() {
  document.querySelectorAll("[data-view-job-description]").forEach((button) => {
    button.addEventListener("click", () => {
      const card = document.querySelector("[data-job-description-card]");
      expandJobDescriptionCard(card);
      card?.scrollIntoView({ behavior: "smooth", block: "start" });
      card?.focus({ preventScroll: true });
    });
  });
}

function bindJobDescriptionToggle() {
  document.querySelectorAll("[data-job-description-card]").forEach((card) => {
    const toggle = card.querySelector("[data-job-description-toggle]");
    const label = toggle?.querySelector("span");
    if (!toggle || !label) return;

    toggle.addEventListener("click", () => {
      const isExpanded = !card.classList.toggle("is-collapsed");
      toggle.setAttribute("aria-expanded", String(isExpanded));
      label.textContent = isExpanded ? "Show Less" : "Read Full Job Description";
    });
  });
}

function bindSimilarJobsMore() {
  document.querySelectorAll("[data-similar-jobs-more]").forEach((button) => {
    button.addEventListener("click", () => {
      const section = button.closest(".job-detail-recommendations");
      const cardsToReveal = [...(section?.querySelectorAll("[data-similar-extra='true']:not([data-similar-revealed='true'])") || [])].slice(0, 3);
      cardsToReveal.forEach((card) => {
        card.dataset.similarRevealed = "true";
      });
      const activeTab = section?.querySelector("[data-tab-filter][aria-selected='true']");
      activeTab?.click();
      if (!section?.querySelector("[data-similar-extra='true']:not([data-similar-revealed='true'])")) {
        button.hidden = true;
      }
    });
  });
}

render();
