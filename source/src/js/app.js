import { Templates } from "./templates.js";
import { normalizePhoto } from "./photo.js";
/* ============================================================
   app.js — state management, dynamic form sections, rendering
   ============================================================ */

export function initializeBuilder(){
  "use strict";

  const STORAGE_CURRENT = "rb_current_v1";
  const STORAGE_SAVES = "rb_saves_v1";

  // Display number shown to people (gallery order 1..6) -> internal template id
  const DISPLAY_NUM = { 2:1, 3:2, 4:3, 5:4, 6:5, 1:6 };
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

  function emptyState(){
    return {
      personal: { fullName:"", title:"", email:"", phone:"", github:"", linkedin:"", location:"", photo:null, about:"" },
      skills: [],
      education: [],
      languages: [],
      projects: [],
      experience: [],
      certifications: [],
      selectedTemplate: 2
    };
  }

  // Sample content used ONLY to fill the template gallery thumbnails, so a
  // person can actually compare the 5 designs before typing anything of
  // their own. It never touches the person's real data or the main preview.
  const SAMPLE_STATE = {
    personal: {
      fullName: "Aarya Sharma",
      title: "Full Stack Web Developer",
      email: "hello@reallygreatsite.com",
      phone: "+1 234 567 890",
      github: "aaryasharma",
      linkedin: "aaryasharma",
      location: "New York, USA",
      photo: "images/sample-photo.jpg",
      about: "Motivated and detail-oriented engineering graduate with strong problem-solving abilities and a passion for technology and innovation. Skilled in teamwork, communication and analytical thinking through academic projects and internships."
    },
    skills: [
      { id:"s1", name:"Problem Solving" }, { id:"s2", name:"Team Collaboration" },
      { id:"s3", name:"Communication" }, { id:"s4", name:"MS Office" },
      { id:"s5", name:"Programming Basics" }, { id:"s6", name:"Time Management" }
    ],
    education: [
      { id:"e1", degree:"Bachelor of Technology (B.Tech)", institution:"University College", startYear:"2020", endYear:"2024", grade:"8.6 CGPA", description:"" },
      { id:"e2", degree:"Higher Secondary Education", institution:"City Public School", startYear:"2018", endYear:"2020", grade:"88%", description:"" }
    ],
    languages: [
      { id:"l1", language:"English", proficiency:"Fluent" },
      { id:"l2", language:"Hindi", proficiency:"Native" }
    ],
    projects: [
      { id:"p1", name:"Sales Analytics Dashboard", description:"Built an interactive dashboard to visualize regional sales trends and forecast demand.", tech:"Python, Power BI, SQL", url:"github.com/sample/sales-dashboard", start:"Jan 2024", end:"Mar 2024" },
      { id:"p2", name:"Portfolio Website", description:"Designed and developed a responsive personal portfolio to showcase academic projects.", tech:"HTML, CSS, JavaScript", url:"github.com/sample/portfolio", start:"2023", end:"2023" }
    ],
    experience: [
      { id:"x1", title:"Software Engineering Intern", company:"Thynk Unlimited", location:"Remote", start:"Jun 2024", end:"Present", description:"Assisted in developing and testing internal tools, collaborated with cross-functional teams, and contributed to a 15% improvement in workflow efficiency." },
      { id:"x2", title:"Technical Training Program", company:"Larana, Inc.", location:"On-site", start:"2023", end:"2024", description:"Completed hands-on technical training covering programming fundamentals, communication skills and project delivery workshops." }
    ],
    certifications: [
      { id:"c1", name:"Foundations of Data Science", org:"Coursera", date:"2024", credId:"", credUrl:"" },
      { id:"c2", name:"Agile & Scrum Fundamentals", org:"LinkedIn Learning", date:"2023", credId:"", credUrl:"" }
    ],
    selectedTemplate: 1
  };

  let state = loadCurrent() || emptyState();
  // per-item local UI collapse state (not persisted): itemId -> true(collapsed)
  const collapsedItems = new Set();
  // which top-level sections are open
  const openSections = new Set(["personal"]);

  function loadCurrent(){
    try{
      const raw = localStorage.getItem(STORAGE_CURRENT);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      // basic shape guard
      if (!parsed || !parsed.personal) return null;
      return Object.assign(emptyState(), parsed);
    }catch(e){ return null; }
  }

  function persistCurrent(){
    try{ localStorage.setItem(STORAGE_CURRENT, JSON.stringify(state)); }
    catch(e){ /* storage full or unavailable — ignore silently */ }
  }

  function getSaves(){
    try{ return JSON.parse(localStorage.getItem(STORAGE_SAVES) || "[]"); }
    catch(e){ return []; }
  }
  function setSaves(saves){
    try{ localStorage.setItem(STORAGE_SAVES, JSON.stringify(saves)); }catch(e){}
  }

  /* ---------------- ITEM CONFIGS ---------------- */
  const ITEM_LIMITS = { skills:10, education:5, languages:5, projects:5, experience:5, certifications:5 };

  const ITEM_CONFIGS = {
    education: {
      listId: "educationList",
      limit: ITEM_LIMITS.education,
      newItem: () => ({ id: uid(), degree:"", institution:"", startYear:"", endYear:"", grade:"", description:"" }),
      fields: [
        { key:"degree", label:"Degree / Course", ph:"e.g. B.Tech in Computer Science", full:true },
        { key:"institution", label:"Institution", ph:"e.g. IIT Delhi" },
        { key:"startYear", label:"Start Year", ph:"e.g. 2022" },
        { key:"endYear", label:"End Year", ph:"e.g. 2026" },
        { key:"grade", label:"Grade / CGPA", ph:"e.g. 8.9 CGPA" },
        { key:"description", label:"Description", ph:"Relevant coursework, achievements... (short)", area:true, full:true, maxlen:180 },
      ],
      title: (it) => it.degree || "New Education",
      sub: (it) => it.institution || "Untitled institution",
    },
    languages: {
      listId: "languagesList",
      limit: ITEM_LIMITS.languages,
      newItem: () => ({ id: uid(), language:"", proficiency:"" }),
      fields: [
        { key:"language", label:"Language", ph:"e.g. English" },
        { key:"proficiency", label:"Proficiency", ph:"e.g. Fluent / Native / Basic" },
      ],
      title: (it) => it.language || "New Language",
      sub: (it) => it.proficiency || "",
    },
    projects: {
      listId: "projectsList",
      limit: ITEM_LIMITS.projects,
      newItem: () => ({ id: uid(), name:"", description:"", tech:"", url:"", start:"", end:"" }),
      fields: [
        { key:"name", label:"Project Name", ph:"e.g. Credit Card Financial Dashboard", full:true },
        { key:"tech", label:"Technologies", ph:"e.g. React, Node.js, MongoDB" },
        { key:"url", label:"GitHub / Project URL", ph:"e.g. github.com/you/project" },
        { key:"start", label:"Start Date", ph:"e.g. Jan 2025" },
        { key:"end", label:"End Date", ph:"e.g. Mar 2025" },
        { key:"description", label:"Description", ph:"What did you build and what was the impact? (short)", area:true, full:true, maxlen:200 },
      ],
      title: (it) => it.name || "New Project",
      sub: (it) => it.tech || "",
    },
    experience: {
      listId: "experienceList",
      limit: ITEM_LIMITS.experience,
      newItem: () => ({ id: uid(), title:"", company:"", location:"", start:"", end:"", description:"" }),
      fields: [
        { key:"title", label:"Job Title", ph:"e.g. Software Engineering Intern" },
        { key:"company", label:"Company", ph:"e.g. Acme Corp" },
        { key:"location", label:"Location", ph:"e.g. Remote / Kolkata" },
        { key:"start", label:"Start Date", ph:"e.g. Jun 2025" },
        { key:"end", label:"End Date", ph:"e.g. Present" },
        { key:"description", label:"Description / Achievements", ph:"Key responsibilities and achievements... (short)", area:true, full:true, maxlen:220 },
      ],
      title: (it) => it.title || "New Experience",
      sub: (it) => it.company || "",
    },
    certifications: {
      listId: "certificationsList",
      limit: ITEM_LIMITS.certifications,
      newItem: () => ({ id: uid(), name:"", org:"", date:"", credId:"", credUrl:"" }),
      fields: [
        { key:"name", label:"Certificate Name", ph:"e.g. Oracle Cloud AI Foundations", full:true },
        { key:"org", label:"Issuing Organization", ph:"e.g. Oracle" },
        { key:"date", label:"Issue Date", ph:"e.g. 2025" },
        { key:"credId", label:"Credential ID (optional)", ph:"e.g. ABC-123" },
        { key:"credUrl", label:"Credential URL (optional)", ph:"e.g. credential link", full:true },
      ],
      title: (it) => it.name || "New Certification",
      sub: (it) => it.org || "",
    },
  };

  /* ---------------- RENDER: PERSONAL ---------------- */
  function bindPersonalInputs(){
    const map = {
      "p-fullName":"fullName", "p-title":"title", "p-email":"email", "p-phone":"phone",
      "p-github":"github", "p-linkedin":"linkedin", "p-location":"location",
    };
    Object.entries(map).forEach(([id, key]) => {
      const el = document.getElementById(id);
      el.value = state.personal[key] || "";
      el.oninput = () => {
        state.personal[key] = el.value;
        scheduleSave();
        renderPreview();
      };
    });

    const about = document.getElementById("p-about");
    about.value = state.personal.about || "";
    document.getElementById("aboutCount").textContent = about.value.length;
    about.oninput = () => {
      state.personal.about = about.value;
      document.getElementById("aboutCount").textContent = about.value.length;
      scheduleSave();
      renderPreview();
    };

    renderPhotoPreview();
    document.getElementById("photoInput").onchange = handlePhotoUpload;
    document.getElementById("removePhotoBtn").onclick = () => {
      state.personal.photo = null;
      renderPhotoPreview();
      scheduleSave();
      renderPreview();
    };
  }

  function renderPhotoPreview(){
    const box = document.getElementById("photoPreview");
    const removeBtn = document.getElementById("removePhotoBtn");
    if (state.personal.photo){
      box.innerHTML = `<img src="${state.personal.photo}" alt="Profile photo preview" />`;
      removeBtn.hidden = false;
    } else {
      box.innerHTML = `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#94a3c4" stroke-width="1.6"><circle cx="12" cy="8" r="3.4"/><path d="M5 20c1.2-4.3 4.3-6.4 7-6.4s5.8 2.1 7 6.4"/></svg>`;
      removeBtn.hidden = true;
    }
  }

  function handlePhotoUpload(e){
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")){
      showToast("Please choose an image file.");
      return;
    }
    if (file.size > 4 * 1024 * 1024){
      showToast("Image is too large — please choose one under 4MB.");
      return;
    }
    normalizePhoto(file)
      .then((normalized) => {
        state.personal.photo = normalized;
        renderPhotoPreview();
        scheduleSave();
        renderPreview();
      })
      .catch(() => showToast("Couldn't read this photo. Please choose a JPG, PNG or WebP image."));
    e.target.value = "";
  }

  /* ---------------- RENDER: SKILLS (chips) ---------------- */
  function syncAddLimit(type, count, limit){
    const atLimit = count >= limit;
    document.querySelectorAll(`[data-add="${type}"]`).forEach(el => {
      el.classList.toggle("is-disabled", atLimit);
      el.title = atLimit ? `Maximum ${limit} reached` : "";
      if (el.tagName === "BUTTON") el.disabled = atLimit;
    });
  }

  function renderSkills(){
    const list = document.getElementById("skillsList");
    list.innerHTML = state.skills.map(s => `
      <div class="chip" data-id="${s.id}">
        <input type="text" value="${Templates.esc(s.name)}" placeholder="e.g. JavaScript" data-skill-input="${s.id}" />
        <button class="chip-del" type="button" data-skill-del="${s.id}" aria-label="Remove skill">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>`).join("");

    list.querySelectorAll("[data-skill-input]").forEach(input => {
      input.addEventListener("input", () => {
        const id = input.getAttribute("data-skill-input");
        const skill = state.skills.find(s => s.id === id);
        if (skill){ skill.name = input.value; scheduleSave(); renderPreview(); }
      });
    });
    list.querySelectorAll("[data-skill-del]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-skill-del");
        state.skills = state.skills.filter(s => s.id !== id);
        renderSkills();
        scheduleSave();
        renderPreview();
      });
    });
    syncAddLimit("skills", state.skills.length, ITEM_LIMITS.skills);
  }

  function addSkill(){
    if (state.skills.length >= ITEM_LIMITS.skills){
      showToast(`Maximum ${ITEM_LIMITS.skills} skills — keep it focused on your strongest ones.`);
      return;
    }
    const skill = { id: uid(), name:"" };
    state.skills.push(skill);
    renderSkills();
    openSection("skills");
    scheduleSave();
    renderPreview();
    requestAnimationFrame(() => {
      const input = document.querySelector(`[data-skill-input="${skill.id}"]`);
      if (input) input.focus();
    });
  }

  /* ---------------- RENDER: DYNAMIC ITEM LISTS ---------------- */
  function renderItemList(type){
    const config = ITEM_CONFIGS[type];
    const container = document.getElementById(config.listId);
    const items = state[type];

    container.innerHTML = items.map((item, idx) => {
      const collapsed = collapsedItems.has(item.id);
      const fieldsHtml = config.fields.map(f => `
        <label class="field ${f.full ? "full" : ""}">
          <span>${f.label}</span>
          ${f.area
            ? `<textarea rows="3" placeholder="${f.ph}" ${f.maxlen ? `maxlength="${f.maxlen}"` : ""} data-item-field="${item.id}|${f.key}">${Templates.esc(item[f.key])}</textarea>`
            : `<input type="text" value="${Templates.esc(item[f.key])}" placeholder="${f.ph}" data-item-field="${item.id}|${f.key}" />`}
        </label>`).join("");

      const title = config.title(item);
      const sub = config.sub(item);

      return `
        <div class="item-card" data-item-id="${item.id}">
          <div class="item-card-head">
            <span class="item-drag-num">${idx + 1}</span>
            <span class="item-title-preview">${Templates.esc(title)}${sub ? `<small>${Templates.esc(sub)}</small>` : ""}</span>
            <span class="item-actions">
              <button class="item-icon-btn" type="button" data-item-toggle="${item.id}" aria-label="Collapse">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" style="${collapsed ? "" : "transform:rotate(180deg)"}"><path d="M6 9l6 6 6-6"/></svg>
              </button>
              <button class="item-icon-btn danger" type="button" data-item-delete="${type}|${item.id}" aria-label="Delete">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-9 0 1 12a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-12"/></svg>
              </button>
            </span>
          </div>
          <div class="item-card-body ${collapsed ? "collapsed" : ""}">
            ${fieldsHtml}
          </div>
        </div>`;
    }).join("");

    // bind field inputs
    container.querySelectorAll("[data-item-field]").forEach(el => {
      el.addEventListener("input", () => {
        const [id, key] = el.getAttribute("data-item-field").split("|");
        const item = state[type].find(i => i.id === id);
        if (!item) return;
        item[key] = el.value;
        scheduleSave();
        renderPreview();
        updateItemHeaderOnly(type, id);
      });
    });

    container.querySelectorAll("[data-item-toggle]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-item-toggle");
        if (collapsedItems.has(id)) collapsedItems.delete(id); else collapsedItems.add(id);
        renderItemList(type);
      });
    });

    container.querySelectorAll("[data-item-delete]").forEach(btn => {
      btn.addEventListener("click", () => {
        const [t, id] = btn.getAttribute("data-item-delete").split("|");
        state[t] = state[t].filter(i => i.id !== id);
        collapsedItems.delete(id);
        renderItemList(t);
        scheduleSave();
        renderPreview();
      });
    });

    syncAddLimit(type, state[type].length, config.limit);
  }

  // lightweight header refresh so title/sub update live without full re-render (keeps focus in inputs)
  function updateItemHeaderOnly(type, id){
    const config = ITEM_CONFIGS[type];
    const item = state[type].find(i => i.id === id);
    if (!item) return;
    const card = document.querySelector(`#${config.listId} [data-item-id="${id}"]`);
    if (!card) return;
    const titleEl = card.querySelector(".item-title-preview");
    const title = config.title(item);
    const sub = config.sub(item);
    titleEl.innerHTML = `${Templates.esc(title)}${sub ? `<small>${Templates.esc(sub)}</small>` : ""}`;
  }

  function addItem(type){
    const config = ITEM_CONFIGS[type];
    if (state[type].length >= config.limit){
      showToast(`Maximum ${config.limit} reached — keep your resume to one tidy page.`);
      return;
    }
    const item = config.newItem();
    state[type].push(item);
    renderItemList(type);
    openSection(type);
    scheduleSave();
    renderPreview();
    requestAnimationFrame(() => {
      const card = document.querySelector(`#${config.listId} [data-item-id="${item.id}"]`);
      if (card) card.scrollIntoView({ behavior:"smooth", block:"nearest" });
      const firstInput = card && card.querySelector("input,textarea");
      if (firstInput) firstInput.focus();
    });
  }

  /* ---------------- SECTION COLLAPSE ---------------- */
  function openSection(name){
    openSections.add(name);
    syncSectionOpenStates();
  }
  function toggleSection(name){
    if (openSections.has(name)) openSections.delete(name); else openSections.add(name);
    syncSectionOpenStates();
  }
  function syncSectionOpenStates(){
    document.querySelectorAll(".section-card").forEach(card => {
      const name = card.getAttribute("data-section");
      card.classList.toggle("open", openSections.has(name));
    });
  }

  function initSectionBodies(){
    // wrap body inner content for smooth collapse (grid-template-rows trick needs a single block child)
    document.querySelectorAll(".section-body").forEach(body => {
      if (body.querySelector(".section-body-inner")) return;
      const wrapper = document.createElement("div");
      wrapper.className = "section-body-inner";
      while (body.firstChild) wrapper.appendChild(body.firstChild);
      body.appendChild(wrapper);
    });
  }

  function bindSectionToggles(){
    document.querySelectorAll("[data-toggle]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        toggleSection(btn.getAttribute("data-toggle"));
      });
    });
    document.querySelectorAll("[data-add]").forEach(el => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        const type = el.getAttribute("data-add");
        if (type === "skills") addSkill(); else addItem(type);
      });
    });
    syncSectionOpenStates();
  }

  /* ---------------- RESPONSIVE SCALE-TO-FIT ---------------- */
  // Scales a resume page to exactly fill its container's width, instead of
  // relying on a fixed transform value that only looks right at one size.
  function measureFit(containerEl, wrapEl, pageEl, { padding = 0, maxScale = 1 } = {}){
    if (!containerEl || !wrapEl || !pageEl) return null;
    const available = containerEl.clientWidth - padding;
    if (available <= 0) return null;
    let scale = available / 794;
    if (maxScale) scale = Math.min(scale, maxScale);
    scale = Math.max(scale, 0.05);
    return { wrapEl, pageEl, scale, height: Math.round(pageEl.scrollHeight * scale) };
  }
  function applyFit(m){
    if (!m) return;
    m.pageEl.style.transform = `scale(${m.scale})`;
    m.wrapEl.style.width = Math.round(794 * m.scale) + "px";
    m.wrapEl.style.height = m.height + "px";
  }
  // Read every measurement first, then write: avoids forced synchronous reflows.
  function fitMany(items){
    items.map(i => measureFit(...i)).forEach(applyFit);
    items.forEach(i => { i[1] && i[1].setAttribute("data-fit", "1"); i[2] && i[2].setAttribute("data-fit", "1"); }); // reveal only after it is scaled (no layout shift)
  }
  function mainPreviewFit(){
    return [document.querySelector(".preview-viewport"), document.getElementById("scaleWrap"), document.getElementById("resumePreview"), { padding: 36, maxScale: 1 }];
  }
  function thumbnailFits(){
    return [...document.querySelectorAll(".template-thumb-frame")].map(frame =>
      [frame, frame.querySelector(".template-thumb-scale"), frame.querySelector(".resume-page"), { padding: 24, maxScale: 1 }]);
  }
  function fitMainPreview(){ fitMany([mainPreviewFit()]); }
  function fitAllThumbnails(){ fitMany(thumbnailFits()); }

  let refitQueued = false;
  function refitAll(){
    if (refitQueued) return;
    refitQueued = true;
    requestAnimationFrame(() => {
      fitMany([mainPreviewFit(), ...thumbnailFits()]);
      refitQueued = false;
    });
  }

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(refitAll, 100);
  });

  /* ---------------- PREVIEW ---------------- */
  function renderPreview(){
    const el = document.getElementById("resumePreview");
    el.className = "resume-page template-" + state.selectedTemplate;
    el.innerHTML = Templates.render(state.selectedTemplate, state);
    refitAll();
  }

  let galleryRenderToken = 0, galleryFirstRender = true;
  function renderTemplateGallery(){
    const META = [
      { id:2, name:"Modern Creative", desc:"Stylish sidebar layout with skill indicators and icons." },
      { id:3, name:"Executive Classic", desc:"Traditional, formal serif style for corporate roles." },
      { id:4, name:"Creative Gradient", desc:"Colorful gradient cards for students, devs and designers." },
      { id:5, name:"Dark Professional", desc:"Bold dark theme with a premium tech aesthetic." },
      { id:6, name:"Elegant Light", desc:"Warm, airy pastel design with soft rounded accents." },
      { id:1, name:"Minimal Professional", desc:"Clean, simple and elegant. ATS-friendly single column." },
    ];
    const grid = document.getElementById("templateGrid");
    grid.innerHTML = META.map(t => `
      <div class="template-card ${state.selectedTemplate === t.id ? "active" : ""}" data-template-card="${t.id}">
        <div class="template-thumb-frame">
          <div class="template-thumb-scale" id="thumb-wrap-${t.id}" aria-hidden="true">
            <div class="resume-page template-${t.id}" id="thumb-${t.id}"></div>
          </div>
          <span class="active-check">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg>
          </span>
        </div>
        <div class="template-info">
          <span class="t-num">Template ${DISPLAY_NUM[t.id]}</span>
          <h3>${t.name}</h3>
          <p>${t.desc}</p>
          <button class="btn ${state.selectedTemplate === t.id ? "btn-secondary" : "btn-primary"} btn-sm" type="button" data-use-template="${t.id}">
            ${state.selectedTemplate === t.id ? "Currently Selected" : "Use This Template"}
          </button>
        </div>
      </div>`).join("");

    // Render the six thumbnails one per task so the main thread is never blocked for long.
    const renderToken = ++galleryRenderToken;
    let thumbIndex = 0;
    const renderNextThumb = () => {
      if (renderToken !== galleryRenderToken) return;
      if (thumbIndex >= META.length) return;
      const t = META[thumbIndex++];
      const thumbState = Object.assign({}, SAMPLE_STATE, { selectedTemplate: t.id });
      const page = document.getElementById(`thumb-${t.id}`);
      page.innerHTML = Templates.render(t.id, thumbState);
      // measure/scale in a separate task so markup parsing and layout never pile into one long task
      setTimeout(() => {
        if (renderToken !== galleryRenderToken) return;
        const frame = page.closest(".template-thumb-frame");
        fitMany([[frame, frame.querySelector(".template-thumb-scale"), page, { padding: 24, maxScale: 1 }]]);
        setTimeout(renderNextThumb, 0);
      }, 0);
    };

    grid.querySelectorAll("[data-use-template]").forEach(btn => {
      btn.addEventListener("click", () => selectTemplate(Number(btn.getAttribute("data-use-template"))));
    });
    grid.querySelectorAll("[data-template-card]").forEach(card => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("[data-use-template]")) return;
        selectTemplate(Number(card.getAttribute("data-template-card")));
      });
    });

    // First render: cards appear immediately, thumbnails fill in right after page load (keeps the page fast).
    // Later renders (user picked a template): immediate.
    let started = false;
    const go = () => { if (started) return; started = true; renderNextThumb(); };
    if (galleryFirstRender) {
      galleryFirstRender = false;
      const later = () => setTimeout(go, 250);
      if (document.readyState === "complete") later(); else window.addEventListener("load", later, { once: true });
      setTimeout(go, 3000); // safety net
    } else go();
  }

  function selectTemplate(id){
    state.selectedTemplate = id;
    document.getElementById("templateSwitcher").value = String(id);
    renderPreview();
    renderTemplateGallery();
    scheduleSave();
  }

  /* ---------------- SAVE / LOAD / TOAST ---------------- */
  let saveTimer = null;
  function scheduleSave(){
    clearTimeout(saveTimer);
    saveTimer = setTimeout(persistCurrent, 350);
  }

  function showToast(msg){
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("show"), 2400);
  }

  function renderAll(){
    bindPersonalInputs();
    renderSkills();
    ["education","languages","projects","experience","certifications"].forEach(renderItemList);
    document.getElementById("templateSwitcher").value = String(state.selectedTemplate);
    renderPreview();
    renderTemplateGallery();
  }

  /* ---------------- SAVED RESUMES DRAWER ---------------- */
  function renderSavedList(){
    const wrap = document.getElementById("savedResumesList");
    const saves = getSaves();
    if (!saves.length){
      wrap.innerHTML = `<div class="drawer-empty">No saved resumes yet.<br>Fill in the form and tap "Save Resume".</div>`;
      return;
    }
    wrap.innerHTML = saves.map(s => `
      <div class="saved-item" data-save-id="${s.id}">
        <div class="saved-item-info">
          <strong>${Templates.esc(s.name)}</strong>
          <small>Saved ${new Date(s.savedAt).toLocaleDateString()} · Template ${DISPLAY_NUM[s.state.selectedTemplate] || s.state.selectedTemplate}</small>
        </div>
        <div class="saved-item-actions">
          <button class="item-icon-btn" type="button" data-load-save="${s.id}" aria-label="Load">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
          </button>
          <button class="item-icon-btn danger" type="button" data-delete-save="${s.id}" aria-label="Delete">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>
      </div>`).join("");

    wrap.querySelectorAll("[data-load-save]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-load-save");
        const found = getSaves().find(s => s.id === id);
        if (!found) return;
        state = Object.assign(emptyState(), found.state);
        collapsedItems.clear();
        renderAll();
        closeDrawer();
        showToast("Resume loaded.");
        scheduleSave();
      });
    });
    wrap.querySelectorAll("[data-delete-save]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-delete-save");
        setSaves(getSaves().filter(s => s.id !== id));
        renderSavedList();
      });
    });
  }

  function openDrawer(){
    document.getElementById("myResumesDrawer").classList.add("show");
    document.getElementById("drawerOverlay").classList.add("show");
    renderSavedList();
  }
  function closeDrawer(){
    document.getElementById("myResumesDrawer").classList.remove("show");
    document.getElementById("drawerOverlay").classList.remove("show");
  }

  /* ---------------- GLOBAL BUTTONS ---------------- */
  function bindGlobalButtons(){
    const menuButton = document.getElementById("navMenuBtn");
    const navigation = document.querySelector(".main-nav");
    const closeMenu = () => {
      navigation.classList.remove("show-mobile");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open menu");
    };
    document.getElementById("buildMyResumeBtn").addEventListener("click", () => {
      document.getElementById("builder").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    });
    navigation.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
    document.getElementById("myResumesBtn").addEventListener("click", openDrawer);
    document.getElementById("closeDrawerBtn").addEventListener("click", closeDrawer);
    document.getElementById("drawerOverlay").addEventListener("click", closeDrawer);

    document.getElementById("newResumeBtn").addEventListener("click", () => {
      if (!confirm("Start a new blank resume? Your current unsaved changes will be replaced.")) return;
      state = emptyState();
      collapsedItems.clear();
      renderAll();
      closeDrawer();
      persistCurrent();
      showToast("Started a new resume.");
    });

    document.getElementById("saveResumeBtn").addEventListener("click", () => {
      const defaultName = state.personal.fullName ? `${state.personal.fullName}'s Resume` : "Untitled Resume";
      const name = prompt("Save this resume as:", defaultName);
      if (name === null) return;
      const saves = getSaves();
      saves.unshift({ id: uid(), name: name.trim() || defaultName, savedAt: Date.now(), state: JSON.parse(JSON.stringify(state)) });
      setSaves(saves.slice(0, 30));
      showToast("Resume saved.");
    });

    document.getElementById("templateSwitcher").addEventListener("change", (e) => {
      selectTemplate(Number(e.target.value));
    });

    document.getElementById("scrollToTemplates").addEventListener("click", () => {
      document.getElementById("templates").scrollIntoView({ behavior:"smooth" });
    });

    document.getElementById("navMenuBtn").addEventListener("click", () => {
      const expanded = navigation.classList.toggle("show-mobile");
      menuButton.setAttribute("aria-expanded", String(expanded));
      menuButton.setAttribute("aria-label", expanded ? "Close menu" : "Open menu");
    });
  }

  /* ---------------- INIT ---------------- */
  function initialize(){
    initSectionBodies();
    bindSectionToggles();
    bindGlobalButtons();
    renderAll();
    persistCurrent();
    refitAll();
    if (document.fonts && document.fonts.ready){
      document.fonts.ready.then(refitAll);
    }
  }
  initialize();

  // expose for pdf.js
  window.addEventListener("pagehide", persistCurrent);
  window.ResumeApp = {
    getState: () => state,
    showToast,
  };
}
