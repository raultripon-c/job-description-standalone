const lucideIcon = (name) => `<i data-lucide="${name}" aria-hidden="true"></i>`;

export function resumeMatchWidget() {
  return `
    <section class="resume-match-section" aria-labelledby="resume-match-title">
      <div class="container">
        <div class="resume-match-card">
          <p class="eyebrow">Recommended</p>
          <h2 id="resume-match-title">Get matched by resume.</h2>
          <p>Upload your resume and see jobs that match your skills, experience, and next step.</p>
          <button class="btn btn--primary resume-match-card__upload" type="button" data-resume-match-open aria-haspopup="dialog">
            ${lucideIcon("upload")}
            <span>Search with resume</span>
          </button>
        </div>
      </div>
    </section>
  `;
}
