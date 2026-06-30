export const JOB_DESCRIPTION_VERSIONS = [
  {
    id: "v1",
    label: "Version 1",
    description: "Hero CTA, apply bar below hero"
  },
  {
    id: "v2",
    label: "Version 2",
    description: "Job description in hero, sticky apply bar at bottom"
  }
];

export function getJobDescriptionVersion() {
  const version = new URLSearchParams(window.location.search).get("version") || "v1";
  return JOB_DESCRIPTION_VERSIONS.some((item) => item.id === version) ? version : "v1";
}

export function buildVersionUrl(versionId) {
  const params = new URLSearchParams(window.location.search);
  params.set("version", versionId);
  if (!params.get("job")) params.set("job", "job-001");
  return `?${params.toString()}`;
}

export function renderVersionSwitcher(currentVersion) {
  return `
    <nav class="version-switcher" aria-label="Job description layout versions">
      <div class="container version-switcher__inner">
        <div class="version-switcher__options" role="list">
          ${JOB_DESCRIPTION_VERSIONS.map((version) => {
            const isActive = version.id === currentVersion;
            return `
              <a
                class="version-switcher__option${isActive ? " is-active" : ""}"
                role="listitem"
                href="${buildVersionUrl(version.id)}"
                ${isActive ? 'aria-current="page"' : ""}
              >
                ${version.label}
              </a>
            `;
          }).join("")}
        </div>
      </div>
    </nav>
  `;
}
