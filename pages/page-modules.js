import { jobs, stories } from "../data/site-data.js";
import { button, jobCard } from "../components/common.js";
import { resumeMatchWidget } from "../widgets/resume-match-widget.js";
import {
  getJobDescriptionVersion,
  renderVersionSwitcher
} from "./job-description-versions.js";

const assetPrefix = () => {
  if (!window.location.pathname.includes("/pages/")) return "";
  const relativePath = window.location.pathname.split("/pages/")[1] || "";
  const depth = relativePath.split("/").filter(Boolean).length - 1;
  return depth > 0 ? `../${"../".repeat(depth)}` : "../";
};
const asset = (file) => `${assetPrefix()}assets/illustrations/${file}`;
const lucideIcon = (name) => `<i data-lucide="${name}" aria-hidden="true"></i>`;

function getJobContext() {
  const selectedJobId = new URLSearchParams(window.location.search).get("job");
  const job = jobs.find((item) => item.id === selectedJobId) || jobs[0];
  const overview = [
    "In this role, you will help people get clear answers, feel welcomed, and move through each interaction with confidence. You will work closely with teammates who share priorities, coach through new situations, and keep daily work organized.",
    "The work is practical, people-centered, and supported by clear routines. You will have space to learn role-specific systems, ask questions, and build confidence through guided practice."
  ];
  const responsibilities = [
    "Welcome people with clear information and warm follow-through.",
    "Use team routines to escalate questions and improve experiences.",
    "Partner with peers to keep daily work predictable and respectful.",
    "Learn role-specific systems through guided practice."
  ];
  const dayRhythm = [
    ["Start", "Review priorities, confirm support needs, and prepare for the day."],
    ["Midday", "Handle questions, document patterns, and escalate when needed."],
    ["Wrap", "Share handoff notes and prepare for what comes next."]
  ];
  const mustHave = ["Clear, patient communication.", "Reliable follow-through.", "Comfort learning basic digital tools."];
  const preferred = ["Service, support, operations, care, retail, hospitality, or community experience.", "Interest in coaching, process improvement, or leadership."];
  const recommendationTabs = ["Browsing Based", "Recently Viewed", "New Opportunities", "Be the First"];
  const recommendationTags = ["Browsing Based", "Recently Viewed", "New Opportunities", "Be the First", "Recently Viewed", "New Opportunities"];
  const similarJobs = jobs
    .filter((item) => item.id !== job.id)
    .slice(0, 6)
    .map((item, index) => ({
      ...item,
      tags: [recommendationTags[index], ...(item.tags || [])]
    }));

  return {
    job,
    overview,
    responsibilities,
    dayRhythm,
    mustHave,
    preferred,
    recommendationTabs,
    similarJobs
  };
}

function renderActionStrip({ placement = "default" } = {}) {
  const placementClass = placement === "bottom" ? " job-action-strip--bottom" : "";
  return `
    <section class="job-action-strip${placementClass}" aria-label="Job actions">
      <div class="container job-action-strip__inner">
        <div class="job-action-strip__actions">
          <button class="btn btn--ghost btn--small" type="button" data-share>${lucideIcon("share-2")} <span>Share</span></button>
          ${button("Apply Now", "#apply", "primary", "btn--small")}
          <button class="btn btn--primary btn--small" type="button">${lucideIcon("heart")} Save job</button>
        </div>
      </div>
    </section>
  `;
}

function renderJobDescriptionCard({ overview, responsibilities, dayRhythm, mustHave, preferred }) {
  return `
    <article class="job-description-card is-collapsed" id="apply" data-job-description-card tabindex="-1">
      <div class="job-description-card__content" data-job-description-content>
        <section class="job-detail-section" id="summary">
          <h2 class="phw-g-h2-dark">Job Description</h2>
          <h3>Job Requirements</h3>
          ${overview.map((paragraph) => `<p>${paragraph}</p>`).join("")}
        </section>
        <section class="job-detail-section" id="responsibilities">
          <h2>Responsibilities</h2>
          <ul>${responsibilities.map((item) => `<li>${item}</li>`).join("")}</ul>
        </section>
        <section class="job-detail-section">
          <h2>Day in the life</h2>
          <ul>${dayRhythm.map(([title, copy]) => `<li><strong>${title}:</strong> ${copy}</li>`).join("")}</ul>
        </section>
        <section class="job-detail-section" id="education">
          <h2>Qualifications</h2>
          <h3>Must have</h3>
          <ul>${mustHave.map((item) => `<li>${item}</li>`).join("")}</ul>
          <h3>Preferred</h3>
          <ul>${preferred.map((item) => `<li>${item}</li>`).join("")}</ul>
        </section>
        <section class="job-detail-section" id="skills">
          <h2>Benefits and support</h2>
          <ul>${["Health, PTO, learning, and wellbeing support", "Clear onboarding and guided practice", "Team routines that make support easy to find", "Growth paths for future opportunities"].map((item) => `<li>${item}</li>`).join("")}</ul>
        </section>
        <section class="job-detail-section">
          <h2>Team introductions</h2>
          <p>See how support, coaching, and collaboration show up around the work.</p>
          <ul>${stories.map((story) => `<li><strong>${story.name}, ${story.role}:</strong> “${story.quote}”</li>`).join("")}</ul>
        </section>
      </div>
      <div class="job-description-card__actions">
        <button class="btn btn--secondary btn--small" type="button" aria-expanded="false" data-job-description-toggle>
          <span>Read Full Job Description</span>
          ${lucideIcon("chevron-down")}
        </button>
      </div>
    </article>
  `;
}

function renderRecommendations({ recommendationTabs, similarJobs }) {
  return `
    <section class="job-detail-recommendations" aria-labelledby="similar-job-title">
      <div class="job-detail-recommendations__inner">
        <h2 id="similar-job-title" class="phw-g-h2-dark">Job Recommendations for You</h2>
        <div data-filter-scope>
          <div class="tabs" role="tablist" aria-label="Similar job recommendation filters">
            ${recommendationTabs.map((tab, index) => `<button class="tab" type="button" role="tab" aria-selected="${index === 0 ? "true" : "false"}" data-tab-filter="${index === 0 ? "All" : tab}">${tab}</button>`).join("")}
          </div>
          <div class="job-detail-recommendations__grid">
            ${similarJobs.map((item, index) => jobCard(item, true).replace(
              '<article class="job-card"',
              `<article class="job-card" data-similar-job-card${index > 2 ? ' data-similar-extra="true" hidden' : ""}`
            )).join("")}
          </div>
        </div>
        <button class="btn btn--secondary" type="button" data-similar-jobs-more>View More</button>
      </div>
    </section>
  `;
}

function renderBenefitsWidget() {
  return `
    <section class="job-detail-benefits-widget" aria-labelledby="job-detail-benefits-title">
      <div class="container">
        <div class="job-detail-benefits-widget__header">
          <p class="eyebrow">Benefits</p>
          <h2 id="job-detail-benefits-title" class="phw-g-h2-dark">Benefits that support this role day to day.</h2>
        </div>
        <div class="job-detail-benefits-grid">
          ${[
            ["Growth", "Build confidence through coaching, guided practice, and clear next steps.", "trending-up"],
            ["Support", "Work with teammates who help clarify priorities, handoffs, and daily expectations.", "heart-handshake"],
            ["Flexibility", "Review schedule, location, and work model details before deciding if this role fits.", "calendar-clock"]
          ].map(([title, copy, iconName]) => `
            <article class="job-detail-benefit-card">
              <span class="card__icon">${lucideIcon(iconName)}</span>
              <h3>${title}</h3>
              <p>${copy}</p>
            </article>
          `).join("")}
        </div>
      </div>
    </section>
  `;
}

function jobDescriptionPageV1(context) {
  const { job, overview, responsibilities, dayRhythm, mustHave, preferred, recommendationTabs, similarJobs } = context;

  return `
    <main class="job-description-page job-description-page--v1" data-jd-version="v1">
      <section class="job-detail-hero">
        <div class="container job-detail-hero__layout">
          <div class="job-detail-hero__content">
            <p class="job-detail-hero__urgency-nudge" data-urgency-nudge hidden></p>
            <div class="job-detail-hero__meta" aria-label="Job details">
              <span>${lucideIcon("map-pin")}${job.location}</span>
              <span>${lucideIcon("briefcase")}${job.department}</span>
              <span>${lucideIcon("clock")}${job.schedule}</span>
              <span>${lucideIcon("hash")}P-${job.id}</span>
            </div>
            <h1 class="phw-g-h1-primary">${job.title}</h1>
            <button class="btn btn--primary btn--small job-detail-hero__description-cta" type="button" data-view-job-description>
              <span>View Job Description</span>
              ${lucideIcon("chevron-down")}
            </button>
          </div>
          <figure class="job-detail-hero__media">
            <img src="${asset("page-life-culture-team.png")}" alt="Team members collaborating in a bright workplace">
          </figure>
        </div>
      </section>
      ${renderActionStrip()}
      <section class="section job-detail-main-section">
        <div class="container">
          ${renderJobDescriptionCard({ overview, responsibilities, dayRhythm, mustHave, preferred })}
          ${renderRecommendations({ recommendationTabs, similarJobs })}
        </div>
      </section>
      ${resumeMatchWidget()}
      ${renderBenefitsWidget()}
    </main>
  `;
}

function jobDescriptionPageV2(context) {
  const { job, overview, responsibilities, dayRhythm, mustHave, preferred, recommendationTabs, similarJobs } = context;

  return `
    <main class="job-description-page job-description-page--v2" data-jd-version="v2">
      <section class="job-detail-hero">
        <div class="container job-detail-hero__layout">
          <div class="job-detail-hero__content">
            <p class="job-detail-hero__urgency-nudge" data-urgency-nudge hidden></p>
            <div class="job-detail-hero__meta" aria-label="Job details">
              <span>${lucideIcon("map-pin")}${job.location}</span>
              <span>${lucideIcon("briefcase")}${job.department}</span>
              <span>${lucideIcon("clock")}${job.schedule}</span>
              <span>${lucideIcon("hash")}P-${job.id}</span>
            </div>
            <h1 class="phw-g-h1-primary">${job.title}</h1>
            ${renderJobDescriptionCard({ overview, responsibilities, dayRhythm, mustHave, preferred })}
          </div>
          <figure class="job-detail-hero__media">
            <img src="${asset("page-life-culture-team.png")}" alt="Team members collaborating in a bright workplace">
          </figure>
        </div>
      </section>
      <section class="section job-detail-main-section">
        <div class="container">
          ${renderRecommendations({ recommendationTabs, similarJobs })}
        </div>
      </section>
      ${resumeMatchWidget()}
      ${renderBenefitsWidget()}
      ${renderActionStrip({ placement: "bottom" })}
    </main>
  `;
}

const versionRenderers = {
  v1: jobDescriptionPageV1,
  v2: jobDescriptionPageV2
};

export function jobDescriptionPage() {
  const version = getJobDescriptionVersion();
  const context = getJobContext();
  const renderPage = versionRenderers[version] || versionRenderers.v1;

  return `${renderVersionSwitcher(version)}${renderPage(context)}`;
}
