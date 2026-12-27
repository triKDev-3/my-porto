let DATA = null;
const AUTH_KEY = "portfolio_admin_auth";
const DRAFT_KEY = "portfolio_draft";

async function init() {
  if (window.lucide) lucide.createIcons();
  if (sessionStorage.getItem(AUTH_KEY) === "1") {
    await bootApp();
  }
  document.getElementById("login-pass")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") doLogin();
  });
}

async function loadRemoteData() {
  const res = await fetch("../data/content.json?_=" + Date.now());
  if (!res.ok) throw new Error("HTTP " + res.status);
  return await res.json();
}

async function loadData() {
  const draft = localStorage.getItem(DRAFT_KEY);
  if (draft) {
    try {
      DATA = JSON.parse(draft);
      return;
    } catch (_) {}
  }
  DATA = await loadRemoteData();
}

async function bootApp() {
  await loadData();
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  fillForms();
  renderListEditors();
  refreshMediaPreviews();
  if (window.lucide) lucide.createIcons();
}

async function doLogin() {
  const pass = (document.getElementById("login-pass")?.value || "").trim();
  const err = document.getElementById("login-error");
  if (!pass) {
    if (err) {
      err.textContent = "Saisis le mot de passe";
      err.classList.remove("hidden");
    }
    return;
  }
  if (err) err.classList.add("hidden");
  try {
    const res = await fetch("/.netlify/functions/admin-auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pass }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.ok) {
      sessionStorage.setItem(AUTH_KEY, "1");
      await bootApp();
      return;
    }
    if (err) {
      if (data.error === "not_configured") {
        err.textContent = "Auth non configuree (ADMIN_PASSWORD sur Netlify)";
      } else {
        err.textContent = "Mot de passe incorrect";
      }
      err.classList.remove("hidden");
    }
  } catch (e) {
    console.warn("Login failed", e);
    if (err) {
      err.textContent = "Impossible de joindre le serveur d auth";
      err.classList.remove("hidden");
    }
  }
}

function doLogout() {
  sessionStorage.removeItem(AUTH_KEY);
  location.reload();
}

function clearLocalDraft() {
  localStorage.removeItem(DRAFT_KEY);
  toast("Brouillon local efface");
}

function switchTab(name) {
  document.querySelectorAll(".tab-panel").forEach((p) => p.classList.add("hidden"));
  document.getElementById("tab-" + name)?.classList.remove("hidden");
  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === name);
  });
  if (name === "media") refreshMediaPreviews();
}

function fillForms() {
  const p = DATA.profile || {};
  const s = DATA.settings || {};
  const c = DATA.contact || {};
  setVal("f-name", p.name);
  setVal("f-siteTitle", s.siteTitle);
  setVal("f-role-fr", p.role?.fr);
  setVal("f-role-en", p.role?.en);
  setVal("f-badge-fr", p.badge?.fr);
  setVal("f-badge-en", p.badge?.en);
  setVal("f-heroDesc-fr", p.heroDesc?.fr);
  setVal("f-heroDesc-en", p.heroDesc?.en);
  setVal("f-about-fr", p.about?.fr);
  setVal("f-about-en", p.about?.en);
  setVal("f-email", c.email);
  setVal("f-phone", c.phone);
  setVal("f-address", c.address);
  setVal("f-github", c.github);
  setVal("f-whatsapp", c.whatsapp);
  setVal("f-linkedin", c.linkedin);
  setVal("f-contactDesc-fr", c.desc?.fr);
  setVal("f-contactDesc-en", c.desc?.en);
  setVal("f-cvPath", s.cvPath);
  setVal("f-formspree", s.formspree);
  setVal("f-portrait", s.portraitPath);
  setVal("f-aboutImg", s.aboutImagePath);
  setVal("f-logo", s.logoPath);
  const av = document.getElementById("f-available");
  if (av) av.checked = s.available !== false;
}

function setVal(id, v) {
  const el = document.getElementById(id);
  if (el) el.value = v ?? "";
}

function mediaSrc(path) {
  if (!path) return "";
  if (path.startsWith("data:") || path.startsWith("http") || path.startsWith("blob:")) return path;
  return "../" + path.replace(/^\//, "");
}

function refreshMediaPreviews() {
  const s = DATA?.settings || {};
  const portrait = document.getElementById("prev-portrait");
  const about = document.getElementById("prev-about");
  const logo = document.getElementById("prev-logo");
  if (portrait) portrait.src = mediaSrc(s.portraitPath || val("f-portrait"));
  if (about) about.src = mediaSrc(s.aboutImagePath || val("f-aboutImg"));
  if (logo) logo.src = mediaSrc(s.logoPath || val("f-logo"));
  const cvPath = s.cvPath || val("f-cvPath");
  const link = document.getElementById("cv-preview-link");
  const label = document.getElementById("cv-label");
  if (link && cvPath) {
    link.href = mediaSrc(cvPath);
    link.classList.remove("hidden");
    if (label) label.textContent = cvPath.startsWith("data:") ? "PDF (local)" : "PDF";
  }
}

function handleMediaFile(ev, settingsKey, previewId, inputId) {
  const file = ev.target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    toast("Choisis une image (JPG, PNG, WebP)");
    return;
  }
  if (file.size > 2.5 * 1024 * 1024) {
    toast("Image trop lourde (> 2,5 Mo). Compresse-la ou utilise un chemin img/ sur GitHub.");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = reader.result;
    DATA.settings = DATA.settings || {};
    DATA.settings[settingsKey] = dataUrl;
    const input = document.getElementById(inputId);
    if (input) input.value = dataUrl;
    const prev = document.getElementById(previewId);
    if (prev) prev.src = dataUrl;
    toast("Image chargee — Sauver brouillon pour previsualiser");
  };
  reader.readAsDataURL(file);
}

function handleCvFile(ev) {
  const file = ev.target.files?.[0];
  if (!file) return;
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    toast("Choisis un fichier PDF");
    return;
  }
  if (file.size > 4 * 1024 * 1024) {
    toast("PDF trop lourd (> 4 Mo). Uploade-le dans img/ sur GitHub et mets le chemin.");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = reader.result;
    DATA.settings = DATA.settings || {};
    DATA.settings.cvPath = dataUrl;
    setVal("f-cvPath", dataUrl);
    const link = document.getElementById("cv-preview-link");
    if (link) {
      link.href = dataUrl;
      link.classList.remove("hidden");
    }
    const label = document.getElementById("cv-label");
    if (label) label.textContent = "PDF (local)";
    toast("CV charge — Sauver brouillon pour previsualiser");
  };
  reader.readAsDataURL(file);
}

function collectScalar() {
  DATA.profile = DATA.profile || {};
  DATA.settings = DATA.settings || {};
  DATA.contact = DATA.contact || {};
  DATA.profile.name = val("f-name");
  DATA.settings.siteTitle = val("f-siteTitle");
  DATA.profile.role = { fr: val("f-role-fr"), en: val("f-role-en") };
  DATA.profile.badge = { fr: val("f-badge-fr"), en: val("f-badge-en") };
  DATA.profile.heroTitle = DATA.profile.heroTitle || { fr: "Salut, je suis", en: "Hi, I am" };
  DATA.profile.heroDesc = { fr: val("f-heroDesc-fr"), en: val("f-heroDesc-en") };
  DATA.profile.about = { fr: val("f-about-fr"), en: val("f-about-en") };
  DATA.contact.email = val("f-email");
  DATA.contact.phone = val("f-phone");
  DATA.contact.address = val("f-address");
  DATA.contact.github = val("f-github");
  DATA.contact.whatsapp = val("f-whatsapp");
  DATA.contact.linkedin = val("f-linkedin");
  DATA.contact.desc = { fr: val("f-contactDesc-fr"), en: val("f-contactDesc-en") };
  DATA.settings.cvPath = val("f-cvPath");
  DATA.settings.formspree = val("f-formspree");
  DATA.settings.portraitPath = val("f-portrait");
  DATA.settings.aboutImagePath = val("f-aboutImg");
  DATA.settings.logoPath = val("f-logo");
  DATA.settings.available = document.getElementById("f-available")?.checked !== false;
  DATA.settings.availableLabel = DATA.settings.availableLabel || { fr: "Disponible", en: "Available" };
  if (DATA.settings) delete DATA.settings.adminPassword;
  DATA.skills = collectSkills();
  DATA.education = collectEducation();
  DATA.experiences = collectExperiences();
  DATA.projects = collectProjects();
}

function val(id) {
  return document.getElementById(id)?.value?.trim() ?? "";
}

function renderListEditors() {
  renderSkillsEditor();
  renderEducationEditor();
  renderExperiencesEditor();
  renderProjectsEditor();
  if (window.lucide) lucide.createIcons();
}

function renderSkillsEditor() {
  const box = document.getElementById("skills-editor");
  if (!box) return;
  const colors = ["amber", "purple", "emerald", "orange", "blue", "rose"];
  box.innerHTML = (DATA.skills || [])
    .map((sk, i) => {
      const opts = colors
        .map((c) => "<option value=\"" + c + "\" " + (sk.color === c ? "selected" : "") + ">" + c + "</option>")
        .join("");
      return (
        '<div class="admin-card p-5 space-y-3" data-skill-idx="' +
        i +
        '">' +
        '<div class="flex justify-between items-center">' +
        '<p class="text-sm font-semibold text-slate-300">Competence #' +
        (i + 1) +
        "</p>" +
        '<button onclick="removeSkill(' +
        i +
        ')" class="text-rose-400 hover:text-rose-300 text-xs flex items-center gap-1"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Supprimer</button>' +
        "</div>" +
        '<div class="grid grid-cols-1 md:grid-cols-3 gap-3">' +
        '<div><label class="lbl">Titre FR</label><input class="field sk-title-fr" value="' +
        escAttr(sk.title?.fr || "") +
        '" /></div>' +
        '<div><label class="lbl">Titre EN</label><input class="field sk-title-en" value="' +
        escAttr(sk.title?.en || "") +
        '" /></div>' +
        '<div><label class="lbl">Icone Lucide</label><input class="field sk-icon" value="' +
        escAttr(sk.icon || "code") +
        '" placeholder="layout-template" /></div>' +
        "</div>" +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
        '<div><label class="lbl">Couleur</label><select class="field sk-color">' +
        opts +
        "</select></div>" +
        '<div><label class="lbl">Items (un par ligne)</label><textarea class="field sk-items" rows="3">' +
        esc((sk.items || []).join("\n")) +
        "</textarea></div></div></div>"
      );
    })
    .join("");
}

function collectSkills() {
  return [...document.querySelectorAll("[data-skill-idx]")].map((el) => ({
    id: "sk-" + Math.random().toString(36).slice(2, 7),
    title: { fr: el.querySelector(".sk-title-fr")?.value || "", en: el.querySelector(".sk-title-en")?.value || "" },
    icon: el.querySelector(".sk-icon")?.value || "code",
    color: el.querySelector(".sk-color")?.value || "blue",
    items: (el.querySelector(".sk-items")?.value || "").split("\n").map((s) => s.trim()).filter(Boolean),
  }));
}

function addSkill() {
  collectScalar();
  DATA.skills = DATA.skills || [];
  DATA.skills.push({ id: "new", title: { fr: "Nouvelle", en: "New" }, icon: "code", color: "blue", items: ["Item"] });
  renderSkillsEditor();
  if (window.lucide) lucide.createIcons();
}

function removeSkill(i) {
  collectScalar();
  DATA.skills.splice(i, 1);
  renderSkillsEditor();
  if (window.lucide) lucide.createIcons();
}

function renderEducationEditor() {
  const box = document.getElementById("education-editor");
  if (!box) return;
  box.innerHTML = (DATA.education || [])
    .map((e, i) => {
      return (
        '<div class="admin-card p-5 space-y-3" data-edu-idx="' +
        i +
        '">' +
        '<div class="flex justify-between items-center">' +
        '<p class="text-sm font-semibold text-slate-300">Formation #' +
        (i + 1) +
        "</p>" +
        '<button onclick="removeEducation(' +
        i +
        ')" class="text-rose-400 hover:text-rose-300 text-xs flex items-center gap-1"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Supprimer</button></div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
        '<div><label class="lbl">Titre FR</label><input class="field ed-title-fr" value="' +
        escAttr(e.title?.fr || e.title || "") +
        '" /></div>' +
        '<div><label class="lbl">Titre EN</label><input class="field ed-title-en" value="' +
        escAttr(e.title?.en || "") +
        '" /></div>' +
        '<div class="md:col-span-2"><label class="lbl">Etablissement / lieu</label><input class="field ed-place" value="' +
        escAttr(e.place || "") +
        '" /></div>' +
        '<div><label class="lbl">Dates</label><input class="field ed-date" value="' +
        escAttr(typeof e.date === "string" ? e.date : e.date?.fr || "") +
        '" /></div></div></div>'
      );
    })
    .join("");
}

function collectEducation() {
  return [...document.querySelectorAll("[data-edu-idx]")].map((el) => ({
    id: "ed-" + Math.random().toString(36).slice(2, 7),
    title: { fr: el.querySelector(".ed-title-fr")?.value || "", en: el.querySelector(".ed-title-en")?.value || "" },
    place: el.querySelector(".ed-place")?.value || "",
    date: el.querySelector(".ed-date")?.value || "",
  }));
}

function addEducation() {
  collectScalar();
  DATA.education = DATA.education || [];
  DATA.education.push({ title: { fr: "Nouvelle formation", en: "New education" }, place: "", date: "" });
  renderEducationEditor();
  if (window.lucide) lucide.createIcons();
}

function removeEducation(i) {
  collectScalar();
  DATA.education.splice(i, 1);
  renderEducationEditor();
  if (window.lucide) lucide.createIcons();
}

function renderExperiencesEditor() {
  const box = document.getElementById("experiences-editor");
  if (!box) return;
  box.innerHTML = (DATA.experiences || [])
    .map((e, i) => {
      return (
        '<div class="admin-card p-5 space-y-3" data-exp-idx="' +
        i +
        '">' +
        '<div class="flex justify-between items-center">' +
        '<p class="text-sm font-semibold text-slate-300">Experience #' +
        (i + 1) +
        "</p>" +
        '<button onclick="removeExperience(' +
        i +
        ')" class="text-rose-400 hover:text-rose-300 text-xs flex items-center gap-1"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Supprimer</button></div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
        '<div><label class="lbl">Poste FR</label><input class="field xp-title-fr" value="' +
        escAttr(e.title?.fr || "") +
        '" /></div>' +
        '<div><label class="lbl">Poste EN</label><input class="field xp-title-en" value="' +
        escAttr(e.title?.en || "") +
        '" /></div>' +
        '<div class="md:col-span-2"><label class="lbl">Entreprise / lieu</label><input class="field xp-place" value="' +
        escAttr(e.place || "") +
        '" /></div>' +
        '<div><label class="lbl">Dates FR</label><input class="field xp-date-fr" value="' +
        escAttr(e.date?.fr || (typeof e.date === "string" ? e.date : "") || "") +
        '" /></div>' +
        '<div><label class="lbl">Dates EN</label><input class="field xp-date-en" value="' +
        escAttr(e.date?.en || "") +
        '" /></div>' +
        '<div><label class="lbl">Description FR</label><textarea class="field xp-desc-fr" rows="2">' +
        esc(e.description?.fr || "") +
        "</textarea></div>" +
        '<div><label class="lbl">Description EN</label><textarea class="field xp-desc-en" rows="2">' +
        esc(e.description?.en || "") +
        "</textarea></div></div></div>"
      );
    })
    .join("");
}

function collectExperiences() {
  return [...document.querySelectorAll("[data-exp-idx]")].map((el) => ({
    id: "xp-" + Math.random().toString(36).slice(2, 7),
    title: { fr: el.querySelector(".xp-title-fr")?.value || "", en: el.querySelector(".xp-title-en")?.value || "" },
    place: el.querySelector(".xp-place")?.value || "",
    date: { fr: el.querySelector(".xp-date-fr")?.value || "", en: el.querySelector(".xp-date-en")?.value || "" },
    description: { fr: el.querySelector(".xp-desc-fr")?.value || "", en: el.querySelector(".xp-desc-en")?.value || "" },
  }));
}

function addExperience() {
  collectScalar();
  DATA.experiences = DATA.experiences || [];
  DATA.experiences.push({
    title: { fr: "Nouveau poste", en: "New role" },
    place: "",
    date: { fr: "", en: "" },
    description: { fr: "", en: "" },
  });
  renderExperiencesEditor();
  if (window.lucide) lucide.createIcons();
}

function removeExperience(i) {
  collectScalar();
  DATA.experiences.splice(i, 1);
  renderExperiencesEditor();
  if (window.lucide) lucide.createIcons();
}

function renderProjectsEditor() {
  const box = document.getElementById("projects-editor");
  if (!box) return;
  box.innerHTML = (DATA.projects || [])
    .map((pr, i) => {
      return (
        '<div class="admin-card p-5 space-y-3" data-pr-idx="' +
        i +
        '">' +
        '<div class="flex justify-between items-center">' +
        '<p class="text-sm font-semibold text-slate-300">Projet #' +
        (i + 1) +
        "</p>" +
        '<button onclick="removeProject(' +
        i +
        ')" class="text-rose-400 hover:text-rose-300 text-xs flex items-center gap-1"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Supprimer</button></div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
        '<div><label class="lbl">Nom</label><input class="field pr-name" value="' +
        escAttr(pr.name || "") +
        '" /></div>' +
        '<div><label class="lbl">Icone Lucide</label><input class="field pr-icon" value="' +
        escAttr(pr.icon || "folder") +
        '" /></div>' +
        '<div><label class="lbl">Type FR</label><input class="field pr-type-fr" value="' +
        escAttr(pr.type?.fr || "") +
        '" /></div>' +
        '<div><label class="lbl">Type EN</label><input class="field pr-type-en" value="' +
        escAttr(pr.type?.en || "") +
        '" /></div>' +
        '<div><label class="lbl">Description FR</label><textarea class="field pr-desc-fr" rows="2">' +
        esc(pr.description?.fr || "") +
        "</textarea></div>" +
        '<div><label class="lbl">Description EN</label><textarea class="field pr-desc-en" rows="2">' +
        esc(pr.description?.en || "") +
        "</textarea></div>" +
        '<div><label class="lbl">Tags (virgules)</label><input class="field pr-tags" value="' +
        escAttr((pr.tags || []).join(", ")) +
        '" /></div>' +
        '<div><label class="lbl">Lien (URL)</label><input class="field pr-link" value="' +
        escAttr(pr.link || "") +
        '" /></div>' +
        '<div class="md:col-span-2"><label class="lbl">Gradient Tailwind</label><input class="field pr-grad" value="' +
        escAttr(pr.gradient || "") +
        '" /></div></div></div>'
      );
    })
    .join("");
}

function collectProjects() {
  return [...document.querySelectorAll("[data-pr-idx]")].map((el) => ({
    id: "pr-" + Math.random().toString(36).slice(2, 7),
    name: el.querySelector(".pr-name")?.value || "",
    icon: el.querySelector(".pr-icon")?.value || "folder",
    type: { fr: el.querySelector(".pr-type-fr")?.value || "", en: el.querySelector(".pr-type-en")?.value || "" },
    description: { fr: el.querySelector(".pr-desc-fr")?.value || "", en: el.querySelector(".pr-desc-en")?.value || "" },
    tags: (el.querySelector(".pr-tags")?.value || "").split(",").map((s) => s.trim()).filter(Boolean),
    link: el.querySelector(".pr-link")?.value || "",
    gradient: el.querySelector(".pr-grad")?.value || "from-blue-500/20 via-purple-500/10",
  }));
}

function addProject() {
  collectScalar();
  DATA.projects = DATA.projects || [];
  DATA.projects.push({
    name: "Nouveau projet",
    type: { fr: "Projet", en: "Project" },
    description: { fr: "", en: "" },
    tags: [],
    link: "",
    icon: "folder",
    gradient: "from-blue-500/20 via-purple-500/10",
  });
  renderProjectsEditor();
  if (window.lucide) lucide.createIcons();
}

function removeProject(i) {
  collectScalar();
  DATA.projects.splice(i, 1);
  renderProjectsEditor();
  if (window.lucide) lucide.createIcons();
}

function saveDraft() {
  collectScalar();
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(DATA));
    toast("Brouillon enregistre — visible sur le site (meme navigateur)");
  } catch (e) {
    toast("Espace localStorage insuffisant (medias trop lourds). Utilise des chemins img/ + export JSON.");
  }
}

function previewDraft() {
  saveDraft();
  window.open("../", "_blank");
}

function exportJSON() {
  collectScalar();
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(DATA));
  } catch (_) {}
  const blob = new Blob([JSON.stringify(DATA, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "content.json";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("content.json telecharge — remplace data/content.json sur GitHub");
}

function toast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 3500);
}

function esc(str) {
  return String(str ?? "")
    .replace(/\x26/g, "\x26amp;")
    .replace(/\x3c/g, "\x26lt;")
    .replace(/\x3e/g, "\x26gt;")
    .replace(/\x22/g, "\x26quot;");
}

function escAttr(str) {
  return esc(str);
}

document.addEventListener("DOMContentLoaded", init);
