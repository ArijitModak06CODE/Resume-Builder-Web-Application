/* ============================================================
   templates.js
   Pure functions: state -> HTML string for each resume template.
   No DOM writes happen here except via the returned string.
   ============================================================ */

export const Templates = (() => {

  function esc(str){
    if (str === undefined || str === null) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function nl2br(str){
    return esc(str).replace(/\n/g, "<br>");
  }

  function dateRange(start, end){
    const s = esc(start || "");
    const e = esc(end || "");
    if (!s && !e) return "";
    if (s && !e) return s;
    if (!s && e) return e;
    return `${s} — ${e}`;
  }

  function hasAnyData(state){
    return !!(
      state.personal.fullName || state.personal.about ||
      state.skills.length || state.education.length || state.languages.length ||
      state.projects.length || state.experience.length || state.certifications.length
    );
  }

  const ICONS = {
    mail: `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>`,
    phone: `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L14 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 2 6a2 2 0 0 1 2-2z"/></svg>`,
    pin: `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 21s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.4"/></svg>`,
    git: `<svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.93 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.83-2.34 4.68-4.57 4.92.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/></svg>`,
    link: `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 8h8v8M8 16L16 8"/></svg>`,
  };

  function contactItems(p){
    const items = [];
    if (p.email) items.push({icon:"mail", text:p.email});
    if (p.phone) items.push({icon:"phone", text:p.phone});
    if (p.location) items.push({icon:"pin", text:p.location});
    if (p.github) items.push({icon:"git", text:p.github});
    if (p.linkedin) items.push({icon:"link", text:p.linkedin});
    return items;
  }

  function photoOrPlaceholder(state, imgClass, phClass){
    if (state.personal.photo){
      return `<img class="${imgClass}" src="${state.personal.photo}" alt="${esc(state.personal.fullName || 'Profile')} photo" width="600" height="600" decoding="async" />`;
    }
    return `<div class="${phClass}"></div>`;
  }

  function firstRoleLine(state){
    if (state.personal.title) return state.personal.title;
    if (state.experience.length) return state.experience[0].title || "";
    if (state.education.length) return state.education[0].degree || "";
    return "";
  }

  // Fake-but-pleasant proficiency levels (1-5) used purely for the visual
  // dot-rating indicators seen in several templates — there is no real
  // "level" field in the data model, so this just cycles a nice pattern.
  function levelFor(i){
    const seq = [5, 4, 5, 4, 3, 5, 4, 3, 4, 5, 3, 4];
    return seq[i % seq.length];
  }
  function dotsHtml(level, total){
    total = total || 5;
    let out = `<span class="rb-dots">`;
    for (let i = 0; i < total; i++){
      out += `<span class="rb-dot${i < level ? " filled" : ""}"></span>`;
    }
    return out + `</span>`;
  }

  /* ---------------- TEMPLATE 1 — MINIMAL PROFESSIONAL ---------------- */
  /* Centered identity block, About banner, two-column Education/Experience
     and Projects/Certifications, checklist-style Skills + Languages row. */
  function render1(state){
    const p = state.personal;
    const contacts = contactItems(p).map(c => `<span>${ICONS[c.icon]}${esc(c.text)}</span>`).join("");

    const about = p.about ? `
      <div class="t1-section">
        <h2 class="t1-h">About Me</h2>
        <p class="t1-summary">${nl2br(p.about)}</p>
      </div>` : "";

    const education = state.education.length ? `
      <div class="t1-section"><h2 class="t1-h">Education</h2>
        ${state.education.map(e => `
          <div class="t1-entry">
            <div class="t1-entry-date">${dateRange(e.startYear, e.endYear)}</div>
            <div class="t1-entry-title">${esc(e.degree)}</div>
            <div class="t1-entry-sub">${esc(e.institution)}${e.grade ? ` · ${esc(e.grade)}` : ""}</div>
            ${e.description ? `<div class="t1-entry-desc">${nl2br(e.description)}</div>` : ""}
          </div>`).join("")}
      </div>` : "";

    const experience = state.experience.length ? `
      <div class="t1-section"><h2 class="t1-h">Experience</h2>
        ${state.experience.map(x => `
          <div class="t1-entry">
            <div class="t1-entry-date">${dateRange(x.start, x.end)}</div>
            <div class="t1-entry-title">${esc(x.title)}</div>
            <div class="t1-entry-sub">${esc(x.company)}${x.location ? `, ${esc(x.location)}` : ""}</div>
            ${x.description ? `<div class="t1-entry-desc">${nl2br(x.description)}</div>` : ""}
          </div>`).join("")}
      </div>` : "";

    const projects = state.projects.length ? `
      <div class="t1-section"><h2 class="t1-h">Projects</h2>
        ${state.projects.map(x => `
          <div class="t1-entry">
            <div class="t1-entry-date">${dateRange(x.start, x.end)}</div>
            <div class="t1-entry-title">${esc(x.name)}</div>
            ${x.tech ? `<div class="t1-entry-sub">${esc(x.tech)}</div>` : ""}
            ${x.description ? `<div class="t1-entry-desc">${nl2br(x.description)}</div>` : ""}
          </div>`).join("")}
      </div>` : "";

    const certifications = state.certifications.length ? `
      <div class="t1-section"><h2 class="t1-h">Certifications</h2>
        ${state.certifications.map(c => `
          <div class="t1-entry">
            <div class="t1-entry-date">${esc(c.date || "")}</div>
            <div class="t1-entry-title">${esc(c.name)}</div>
            ${c.org ? `<div class="t1-entry-sub">${esc(c.org)}</div>` : ""}
          </div>`).join("")}
      </div>` : "";

    const skills = state.skills.length ? `
      <div class="t1-section"><h2 class="t1-h">Skills</h2>
        <div class="t1-checklist">${state.skills.map(s => `<span>${esc(s.name)}</span>`).join("")}</div>
      </div>` : "";

    const languages = state.languages.length ? `
      <div class="t1-section"><h2 class="t1-h">Languages</h2>
        <div class="t1-checklist">${state.languages.map(l => `<span>${esc(l.language)}${l.proficiency ? ` — ${esc(l.proficiency)}` : ""}</span>`).join("")}</div>
      </div>` : "";

    return `
      <div class="t1-wrap">
        <div class="t1-top">
          ${photoOrPlaceholder(state, "t1-photo", "t1-photo-ph")}
          <div class="t1-identity">
            <h1 class="t1-name">${esc(p.fullName) || "Your Name"}</h1>
            ${firstRoleLine(state) ? `<div class="t1-role">${esc(firstRoleLine(state))}</div>` : ""}
            <div class="t1-contacts">${contacts}</div>
          </div>
        </div>
        ${about}
        <div class="t1-cols">
          <div>${education}${projects}${skills}</div>
          <div>${experience}${certifications}${languages}</div>
        </div>
      </div>`;
  }

  /* ---------------- TEMPLATE 2 — MODERN CREATIVE ---------------- */
  /* Solid indigo sidebar with contact/education/skills/languages + small
     decorative diamonds; timeline-style experience & projects in main. */
  function render2(state){
    const p = state.personal;

    const sideContacts = contactItems(p).map(c => `<li>${ICONS[c.icon]}<span>${esc(c.text)}</span></li>`).join("");

    const skillTags = state.skills.length ? `<div class="t2-skills">${state.skills.map(s => `<span class="t2-skill-tag">${esc(s.name)}</span>`).join("")}</div>` : "";

    const langRows = state.languages.map(l => `
      <div class="t2-lang-row"><b>${esc(l.language)}</b><span>${esc(l.proficiency || "")}</span></div>`).join("");

    const summary = p.about ? `<h2 class="t2-main-h">About Me</h2><p class="t2-summary">${nl2br(p.about)}</p>` : "";

    const experience = state.experience.length ? `
      <h2 class="t2-main-h">Experience</h2>
      <div class="t2-timeline">
      ${state.experience.map(x => `
        <div class="t2-entry">
          <div class="t2-entry-top">
            <div><div class="t2-entry-title">${esc(x.title)}</div><div class="t2-entry-sub">${esc(x.company)}${x.location ? ` · ${esc(x.location)}` : ""}</div></div>
            <div class="t2-entry-date">${dateRange(x.start, x.end)}</div>
          </div>
          ${x.description ? `<div class="t2-entry-desc">${nl2br(x.description)}</div>` : ""}
        </div>`).join("")}
      </div>` : "";

    const projects = state.projects.length ? `
      <h2 class="t2-main-h">Projects</h2>
      <div class="t2-timeline">
      ${state.projects.map(x => `
        <div class="t2-entry">
          <div class="t2-entry-top">
            <div><div class="t2-entry-title">${esc(x.name)}</div>${x.url ? `<div class="t2-entry-sub">${esc(x.url)}</div>` : ""}</div>
            <div class="t2-entry-date">${dateRange(x.start, x.end)}</div>
          </div>
          ${x.description ? `<div class="t2-entry-desc">${nl2br(x.description)}</div>` : ""}
          ${x.tech ? `<div class="t2-proj-tech">${x.tech.split(",").map(t => t.trim()).filter(Boolean).map(t => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
        </div>`).join("")}
      </div>` : "";

    const certifications = state.certifications.length ? `
      <h2 class="t2-main-h">Certifications</h2>
      <div class="t2-timeline">
      ${state.certifications.map(c => `
        <div class="t2-entry">
          <div class="t2-entry-top">
            <div><div class="t2-entry-title">${esc(c.name)}</div><div class="t2-entry-sub">${esc(c.org)}</div></div>
            <div class="t2-entry-date">${esc(c.date || "")}</div>
          </div>
        </div>`).join("")}
      </div>` : "";

    return `
      <div class="t2-wrap">
        <aside class="t2-side">
          ${photoOrPlaceholder(state, "t2-photo", "t2-photo-ph")}
          <div class="t2-name">${esc(p.fullName) || "Your Name"}</div>
          ${firstRoleLine(state) ? `<div class="t2-role">${esc(firstRoleLine(state))}</div>` : ""}

          <div class="t2-side-h">Contact</div>
          <ul class="t2-contact-list">${sideContacts}</ul>

          ${state.education.length ? `<div class="t2-side-h">Education</div>${state.education.map(e => `<div class="t2-side-edu"><b>${esc(e.degree)}</b><span>${esc(e.institution)}</span><small>${dateRange(e.startYear, e.endYear)}</small></div>`).join("")}` : ""}
          ${state.skills.length ? `<div class="t2-side-h">Skills</div>${skillTags}` : ""}
          ${state.languages.length ? `<div class="t2-side-h">Languages</div>${langRows}` : ""}

          <div class="t2-diamonds" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
        </aside>
        <main class="t2-main">
          ${summary}
          ${experience}
          ${projects}
          ${certifications}
        </main>
      </div>`;
  }

  /* ---------------- TEMPLATE 3 — EXECUTIVE CLASSIC ---------------- */
  /* Serif identity block with a vertical divider, dot-rated skills and a
     narrow left column beside a wider profile/experience column. */
  function render3(state){
    const p = state.personal;
    const contacts = contactItems(p).map(c => `<span>${esc(c.text)}</span>`).join("");

    const leftSkills = state.skills.length ? `
      <div class="t3-block"><h2 class="t3-h-left">Skills</h2>
        <div class="t3-skill-tags">${state.skills.map(s => `<span class="t3-skill-tag">${esc(s.name)}</span>`).join("")}</div>
      </div>` : "";

    const leftEducation = state.education.length ? `
      <div class="t3-block"><h2 class="t3-h-left">Education</h2>
        ${state.education.map(e => `
          <div class="t3-mini-entry">
            <b>${esc(e.degree)}</b>
            <span>${esc(e.institution)}</span>
            <small>${dateRange(e.startYear, e.endYear)}${e.grade ? ` · ${esc(e.grade)}` : ""}</small>
          </div>`).join("")}
      </div>` : "";

    const leftLanguages = state.languages.length ? `
      <div class="t3-block"><h2 class="t3-h-left">Languages</h2>
        ${state.languages.map(l => `<div class="t3-mini-entry"><b>${esc(l.language)}</b><span>${esc(l.proficiency || "")}</span></div>`).join("")}
      </div>` : "";

    const leftCerts = state.certifications.length ? `
      <div class="t3-block"><h2 class="t3-h-left">Certifications</h2>
        ${state.certifications.map(c => `<div class="t3-mini-entry"><b>${esc(c.name)}</b><span>${esc(c.org)}</span><small>${esc(c.date || "")}</small></div>`).join("")}
      </div>` : "";

    const summary = p.about ? `<div class="t3-block"><h2 class="t3-h-right">Profile</h2><p class="t3-summary-left">${nl2br(p.about)}</p></div>` : "";

    const experience = state.experience.length ? `
      <div class="t3-block"><h2 class="t3-h-right">Experience</h2>
        ${state.experience.map(x => `
          <div class="t3-entry">
            <div class="t3-entry-top">
              <span class="t3-entry-title">${esc(x.title)}</span>
              <span class="t3-entry-date">${dateRange(x.start, x.end)}</span>
            </div>
            <div class="t3-entry-sub">${esc(x.company)}${x.location ? `, ${esc(x.location)}` : ""}</div>
            ${x.description ? `<div class="t3-entry-desc">${nl2br(x.description)}</div>` : ""}
          </div>`).join("")}
      </div>` : "";

    const projects = state.projects.length ? `
      <div class="t3-block"><h2 class="t3-h-right">Projects</h2>
        ${state.projects.map(x => `
          <div class="t3-entry">
            <div class="t3-entry-top">
              <span class="t3-entry-title">${esc(x.name)}</span>
              <span class="t3-entry-date">${dateRange(x.start, x.end)}</span>
            </div>
            ${x.description ? `<div class="t3-entry-desc">${nl2br(x.description)}</div>` : ""}
          </div>`).join("")}
      </div>` : "";

    return `
      <div class="t3-wrap">
        <div class="t3-top">
          ${photoOrPlaceholder(state, "t3-photo", "t3-photo-ph")}
          <div class="t3-vline"></div>
          <div class="t3-identity">
            <h1 class="t3-name">${esc(p.fullName) || "Your Name"}</h1>
            ${firstRoleLine(state) ? `<div class="t3-role">${esc(firstRoleLine(state))}</div>` : ""}
            <div class="t3-contacts">${contacts}</div>
          </div>
        </div>
        <hr class="t3-rule" />
        <div class="t3-body">
          <div class="t3-col-left">${leftSkills}${leftEducation}${leftLanguages}${leftCerts}</div>
          <div class="t3-col-right">${summary}${experience}${projects}</div>
        </div>
      </div>`;
  }

  /* ---------------- TEMPLATE 4 — CREATIVE GRADIENT ---------------- */
  /* Gradient header band with an overlapping photo, then a two-column
     body: About/Education/Skills/Languages left, Experience/Projects/
     Certifications right — each in a soft accent-bordered card. */
  function render4(state){
    const p = state.personal;
    const contacts = contactItems(p).map(c => `<span>${ICONS[c.icon]}${esc(c.text)}</span>`).join("");

    const about = p.about ? `
      <div class="t4-card"><div class="t4-card-h">👤 About Me</div><p class="t4-summary">${nl2br(p.about)}</p></div>` : "";

    const education = state.education.length ? `
      <div class="t4-card alt"><div class="t4-card-h">🎓 Education</div>
        ${state.education.map(e => `
          <div class="t4-entry">
            <div class="t4-entry-top">
              <div><div class="t4-entry-title">${esc(e.degree)}</div><div class="t4-entry-sub">${esc(e.institution)}</div></div>
              <div class="t4-entry-date">${dateRange(e.startYear, e.endYear)}</div>
            </div>
          </div>`).join("")}
      </div>` : "";

    const skills = state.skills.length ? `
      <div class="t4-card alt2"><div class="t4-card-h">🛠 Skills</div>
        <div class="t4-skills">${state.skills.map(s => `<span class="t4-skill">${esc(s.name)}</span>`).join("")}</div>
      </div>` : "";

    const languages = state.languages.length ? `
      <div class="t4-card"><div class="t4-card-h">🌐 Languages</div>
        ${state.languages.map(l => `<div class="t4-lang-chip"><span>${esc(l.language)}</span><span>${esc(l.proficiency || "")}</span></div>`).join("")}
      </div>` : "";

    const experience = state.experience.length ? `
      <div class="t4-card alt"><div class="t4-card-h">💼 Experience</div>
        ${state.experience.map(x => `
          <div class="t4-entry">
            <div class="t4-entry-top">
              <div><div class="t4-entry-title">${esc(x.title)}</div><div class="t4-entry-sub">${esc(x.company)}</div></div>
              <div class="t4-entry-date">${dateRange(x.start, x.end)}</div>
            </div>
            ${x.description ? `<div class="t4-entry-desc">${nl2br(x.description)}</div>` : ""}
          </div>`).join("")}
      </div>` : "";

    const projects = state.projects.length ? `
      <div class="t4-card alt2"><div class="t4-card-h">🚀 Projects</div>
        ${state.projects.map(x => `
          <div class="t4-entry">
            <div class="t4-entry-top">
              <div><div class="t4-entry-title">${esc(x.name)}</div>${x.url ? `<div class="t4-entry-sub">${esc(x.url)}</div>` : ""}</div>
              <div class="t4-entry-date">${dateRange(x.start, x.end)}</div>
            </div>
            ${x.description ? `<div class="t4-entry-desc">${nl2br(x.description)}</div>` : ""}
          </div>`).join("")}
      </div>` : "";

    const certifications = state.certifications.length ? `
      <div class="t4-card"><div class="t4-card-h">📜 Certifications</div>
        ${state.certifications.map(c => `<div class="t4-lang-chip"><span>${esc(c.name)}</span><span>${esc(c.date || "")}</span></div>`).join("")}
      </div>` : "";

    return `
      <div class="t4-wrap">
        <div class="t4-head">
          <div class="t4-head-row">
            ${photoOrPlaceholder(state, "t4-photo", "t4-photo-ph")}
            <div>
              <h1 class="t4-name">${esc(p.fullName) || "Your Name"}</h1>
              ${firstRoleLine(state) ? `<div class="t4-role">${esc(firstRoleLine(state))}</div>` : ""}
              <div class="t4-contacts">${contacts}</div>
            </div>
          </div>
        </div>
        <div class="t4-body">
          <div class="t4-col">${about}${education}${skills}${languages}</div>
          <div class="t4-col">${experience}${projects}${certifications}</div>
        </div>
      </div>`;
  }

  /* ---------------- TEMPLATE 5 — DARK PROFESSIONAL ---------------- */
  /* Dark navy sidebar (contact/education/skills as dot-ratings/languages)
     with a dark main column using a connected timeline for experience. */
  function render5(state){
    const p = state.personal;
    const sideContacts = contactItems(p).map(c => `<li>${ICONS[c.icon]}<span>${esc(c.text)}</span></li>`).join("");

    const summary = p.about ? `<h2 class="t5-main-h">About Me</h2><p class="t5-summary">${nl2br(p.about)}</p>` : "";

    const experience = state.experience.length ? `
      <h2 class="t5-main-h">Experience</h2>
      <div class="t5-timeline">
      ${state.experience.map(x => `
        <div class="t5-entry">
          <div class="t5-entry-top">
            <div><div class="t5-entry-title">${esc(x.title)}</div><div class="t5-entry-sub">${esc(x.company)}${x.location ? ` · ${esc(x.location)}` : ""}</div></div>
            <div class="t5-entry-date">${dateRange(x.start, x.end)}</div>
          </div>
          ${x.description ? `<div class="t5-entry-desc">${nl2br(x.description)}</div>` : ""}
        </div>`).join("")}
      </div>` : "";

    const projects = state.projects.length ? `
      <h2 class="t5-main-h">Projects</h2>
      <div class="t5-timeline">
      ${state.projects.map(x => `
        <div class="t5-entry">
          <div class="t5-entry-top">
            <div><div class="t5-entry-title">${esc(x.name)}</div>${x.url ? `<div class="t5-entry-sub">${esc(x.url)}</div>` : ""}</div>
            <div class="t5-entry-date">${dateRange(x.start, x.end)}</div>
          </div>
          ${x.description ? `<div class="t5-entry-desc">${nl2br(x.description)}</div>` : ""}
          ${x.tech ? `<div class="t5-proj-tech">${x.tech.split(",").map(t => t.trim()).filter(Boolean).map(t => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
        </div>`).join("")}
      </div>` : "";

    const certifications = state.certifications.length ? `
      <h2 class="t5-main-h">Certifications</h2>
      <div class="t5-timeline">
      ${state.certifications.map(c => `
        <div class="t5-entry">
          <div class="t5-entry-top">
            <div><div class="t5-entry-title">${esc(c.name)}</div><div class="t5-entry-sub">${esc(c.org)}</div></div>
            <div class="t5-entry-date">${esc(c.date || "")}</div>
          </div>
        </div>`).join("")}
      </div>` : "";

    return `
      <div class="t5-wrap">
        <aside class="t5-side">
          ${photoOrPlaceholder(state, "t5-photo", "t5-photo-ph")}
          <div class="t5-name">${esc(p.fullName) || "Your Name"}</div>
          ${firstRoleLine(state) ? `<div class="t5-role">${esc(firstRoleLine(state))}</div>` : ""}

          <div class="t5-side-h">Contact</div>
          <ul class="t5-contact-list">${sideContacts}</ul>

          ${state.education.length ? `<div class="t5-side-h">Education</div>${state.education.map(e => `<div class="t5-side-edu"><b>${esc(e.degree)}</b><span>${esc(e.institution)}</span><small>${dateRange(e.startYear, e.endYear)}</small></div>`).join("")}` : ""}
          ${state.skills.length ? `<div class="t5-side-h">Skills</div><div class="t5-skills">${state.skills.map(s => `<span class="t5-skill-tag">${esc(s.name)}</span>`).join("")}</div>` : ""}
          ${state.languages.length ? `<div class="t5-side-h">Languages</div>${state.languages.map(l => `<div class="t5-lang-row"><span>${esc(l.language)}</span><span>${esc(l.proficiency || "")}</span></div>`).join("")}` : ""}
        </aside>
        <main class="t5-main">
          <div class="t5-main-head">
            <div class="t5-main-name">${esc(p.fullName) || "Your Name"}</div>
            ${firstRoleLine(state) ? `<div class="t5-main-role">${esc(firstRoleLine(state))}</div>` : ""}
          </div>
          ${summary}
          ${experience}
          ${projects}
          ${certifications}
        </main>
      </div>`;
  }

  /* ---------------- TEMPLATE 6 — ELEGANT LIGHT ---------------- */
  /* Warm cream background, soft rounded photo, pastel pill section
     labels and dashed dividers — a light, airy alternative to the
     stark-white Minimal template. */
  function render6(state){
    const p = state.personal;
    const contacts = contactItems(p).map(c => `<span>${ICONS[c.icon]}${esc(c.text)}</span>`).join("");

    const about = p.about ? `
      <div class="t6-section">
        <h2 class="t6-h">Profile</h2>
        <p class="t6-summary">${nl2br(p.about)}</p>
      </div>` : "";

    const education = state.education.length ? `
      <div class="t6-section"><h2 class="t6-h">Education</h2>
        ${state.education.map(e => `
          <div class="t6-entry">
            <div class="t6-entry-top">
              <span class="t6-entry-title">${esc(e.degree)}</span>
              <span class="t6-entry-date">${dateRange(e.startYear, e.endYear)}</span>
            </div>
            <div class="t6-entry-sub">${esc(e.institution)}${e.grade ? ` · ${esc(e.grade)}` : ""}</div>
            ${e.description ? `<div class="t6-entry-desc">${nl2br(e.description)}</div>` : ""}
          </div>`).join("")}
      </div>` : "";

    const experience = state.experience.length ? `
      <div class="t6-section"><h2 class="t6-h">Experience</h2>
        ${state.experience.map(x => `
          <div class="t6-entry">
            <div class="t6-entry-top">
              <span class="t6-entry-title">${esc(x.title)}</span>
              <span class="t6-entry-date">${dateRange(x.start, x.end)}</span>
            </div>
            <div class="t6-entry-sub">${esc(x.company)}${x.location ? `, ${esc(x.location)}` : ""}</div>
            ${x.description ? `<div class="t6-entry-desc">${nl2br(x.description)}</div>` : ""}
          </div>`).join("")}
      </div>` : "";

    const projects = state.projects.length ? `
      <div class="t6-section"><h2 class="t6-h">Projects</h2>
        ${state.projects.map(x => `
          <div class="t6-entry">
            <div class="t6-entry-top">
              <span class="t6-entry-title">${esc(x.name)}</span>
              <span class="t6-entry-date">${dateRange(x.start, x.end)}</span>
            </div>
            ${x.tech ? `<div class="t6-entry-sub">${esc(x.tech)}</div>` : ""}
            ${x.description ? `<div class="t6-entry-desc">${nl2br(x.description)}</div>` : ""}
          </div>`).join("")}
      </div>` : "";

    const certifications = state.certifications.length ? `
      <div class="t6-section"><h2 class="t6-h">Certifications</h2>
        ${state.certifications.map(c => `
          <div class="t6-entry">
            <div class="t6-entry-top">
              <span class="t6-entry-title">${esc(c.name)}</span>
              <span class="t6-entry-date">${esc(c.date || "")}</span>
            </div>
            ${c.org ? `<div class="t6-entry-sub">${esc(c.org)}</div>` : ""}
          </div>`).join("")}
      </div>` : "";

    const skills = state.skills.length ? `
      <div class="t6-section"><h2 class="t6-h">Skills</h2>
        <div class="t6-skills">${state.skills.map(s => `<span class="t6-skill">${esc(s.name)}</span>`).join("")}</div>
      </div>` : "";

    const languages = state.languages.length ? `
      <div class="t6-section"><h2 class="t6-h">Languages</h2>
        ${state.languages.map(l => `<div class="t6-lang-row"><span>${esc(l.language)}</span><span>${esc(l.proficiency || "")}</span></div>`).join("")}
      </div>` : "";

    return `
      <div class="t6-wrap">
        <div class="t6-top">
          ${photoOrPlaceholder(state, "t6-photo", "t6-photo-ph")}
          <div class="t6-identity">
            <h1 class="t6-name">${esc(p.fullName) || "Your Name"}</h1>
            ${firstRoleLine(state) ? `<span class="t6-role">${esc(firstRoleLine(state))}</span>` : ""}
            <div class="t6-contacts">${contacts}</div>
          </div>
        </div>
        ${about}
        <div class="t6-cols">
          <div>${education}${projects}${skills}</div>
          <div>${experience}${certifications}${languages}</div>
        </div>
      </div>`;
  }

  const RENDERERS = { 1: render1, 2: render2, 3: render3, 4: render4, 5: render5, 6: render6 };

  function render(templateId, state){
    const fn = RENDERERS[templateId] || render1;
    if (!hasAnyData(state)){
      return fn(state) + `<div class="resume-empty-hint">Start filling in your details on the left — your resume will build itself here.</div>`;
    }
    return fn(state);
  }

  return { render, esc };
})();
