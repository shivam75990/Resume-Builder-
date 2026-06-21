(function () {
  'use strict';

  const STORAGE_KEY = 'resumeforge_data';
  const THEME_KEY = 'resumeforge_theme';
  const TEMPLATE_KEY = 'resumeforge_template';
  const ACCENT_KEY = 'resumeforge_accent';
  const DEFAULT_ACCENT = 'indigo';

  // ===== STATE =====
  let state = {
    personal: {
      fullName: '',
      title: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      summary: ''
    },
    education: [],
    skills: [],
    experience: [],
    projects: []
  };

  let theme = 'light';
  let template = 'modern';
  let accent = DEFAULT_ACCENT;

  let educationIdCounter = 0;
  let experienceIdCounter = 0;
  let projectIdCounter = 0;

  // ===== DOM REFS =====
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const formInputs = {
    fullName: $('#fullName'),
    title: $('#title'),
    email: $('#email'),
    phone: $('#phone'),
    location: $('#location'),
    linkedin: $('#linkedin'),
    summary: $('#summary')
  };

  const preview = {
    name: $('#previewName'),
    title: $('#previewTitle'),
    contact: $('#previewContact'),
    summary: $('#previewSummary'),
    summarySection: $('#previewSummarySection'),
    experience: $('#previewExperience'),
    education: $('#previewEducation'),
    projects: $('#previewProjects'),
    skills: $('#previewSkills'),
    experienceSection: $('#previewExperienceSection'),
    educationSection: $('#previewEducationSection'),
    projectsSection: $('#previewProjectsSection'),
    skillsSection: $('#previewSkillsSection')
  };

  const containers = {
    education: $('#educationContainer'),
    experience: $('#experienceContainer'),
    projects: $('#projectsContainer')
  };

  // ===== LOCAL STORAGE =====
  function saveState() {
    try {
      const data = { state, theme, template, accent, counters: { e: educationIdCounter, ex: experienceIdCounter, p: projectIdCounter } };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) { /* storage full or unavailable */ }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (data.state) state = data.state;
        if (data.theme) theme = data.theme;
        if (data.template) template = data.template;
        if (data.accent) accent = data.accent;
        if (data.counters) {
          educationIdCounter = data.counters.e || 0;
          experienceIdCounter = data.counters.ex || 0;
          projectIdCounter = data.counters.p || 0;
        }
      }
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme) theme = savedTheme;
      const savedTemplate = localStorage.getItem(TEMPLATE_KEY);
      if (savedTemplate) template = savedTemplate;
      const savedAccent = localStorage.getItem(ACCENT_KEY);
      if (savedAccent) accent = savedAccent;
    } catch (e) { /* ignore */ }
  }

  // ===== THEME =====
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
    const icon = $('#themeToggle i');
    if (icon) icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    localStorage.setItem(THEME_KEY, theme);
  }

  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveState();
  }

  // ===== TEMPLATE =====
  function applyTemplate() {
    document.documentElement.setAttribute('data-template', template);
    localStorage.setItem(TEMPLATE_KEY, template);
  }

  function toggleTemplate() {
    const templates = ['modern', 'classic'];
    const idx = templates.indexOf(template);
    template = templates[(idx + 1) % templates.length];
    applyTemplate();
    saveState();
  }

  // ===== ACCENT =====
  const accentColors = ['indigo', 'blue', 'green', 'purple', 'rose', 'amber'];
  let accentIdx = 0;

  function applyAccent() {
    document.documentElement.setAttribute('data-accent', accent);
    localStorage.setItem(ACCENT_KEY, accent);
  }

  // ===== RENDER FUNCTIONS =====

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }

  function renderContact() {
    const parts = [];
    if (state.personal.email) parts.push(`<span><i class="fas fa-envelope"></i> ${escapeHtml(state.personal.email)}</span>`);
    if (state.personal.phone) parts.push(`<span><i class="fas fa-phone"></i> ${escapeHtml(state.personal.phone)}</span>`);
    if (state.personal.location) parts.push(`<span><i class="fas fa-location-dot"></i> ${escapeHtml(state.personal.location)}</span>`);
    if (state.personal.linkedin) {
      const link = state.personal.linkedin.startsWith('http') ? state.personal.linkedin : 'https://' + state.personal.linkedin;
      parts.push(`<span><i class="fab fa-linkedin"></i> <a href="${escapeHtml(link)}" target="_blank" class="resume-link">${escapeHtml(state.personal.linkedin)}</a></span>`);
    }
    preview.contact.innerHTML = parts.join('');
  }

  function renderPreview() {
    // Personal
    preview.name.textContent = state.personal.fullName || 'Your Name';
    preview.title.textContent = state.personal.title || 'Professional Title';
    renderContact();

    if (state.personal.summary) {
      preview.summary.textContent = state.personal.summary;
      preview.summarySection.style.display = '';
    } else {
      preview.summarySection.style.display = 'none';
    }

    // Experience
    if (state.experience.length > 0) {
      preview.experienceSection.style.display = '';
      preview.experience.innerHTML = state.experience.map(exp => `
        <div class="resume-item">
          <div class="resume-item-header">
            <div>
              <div class="resume-item-title">${escapeHtml(exp.position)}</div>
              <div class="resume-item-subtitle">${escapeHtml(exp.company)}${exp.location ? ', ' + escapeHtml(exp.location) : ''}</div>
            </div>
            <div class="resume-item-date">${formatDate(exp.startDate)} - ${exp.current ? 'Present' : formatDate(exp.endDate)}</div>
          </div>
          ${exp.description ? `<div class="resume-item-description">${escapeHtml(exp.description)}</div>` : ''}
        </div>
      `).join('');
    } else {
      preview.experienceSection.style.display = 'none';
    }

    // Education
    if (state.education.length > 0) {
      preview.educationSection.style.display = '';
      preview.education.innerHTML = state.education.map(edu => `
        <div class="resume-item">
          <div class="resume-item-header">
            <div>
              <div class="resume-item-title">${escapeHtml(edu.degree)}${edu.field ? ' in ' + escapeHtml(edu.field) : ''}</div>
              <div class="resume-item-subtitle">${escapeHtml(edu.school)}</div>
            </div>
            <div class="resume-item-date">${formatDate(edu.startDate)} - ${formatDate(edu.endDate)}</div>
          </div>
          ${edu.gpa ? `<div class="resume-item-description">GPA: ${escapeHtml(edu.gpa)}</div>` : ''}
        </div>
      `).join('');
    } else {
      preview.educationSection.style.display = 'none';
    }

    // Projects
    if (state.projects.length > 0) {
      preview.projectsSection.style.display = '';
      preview.projects.innerHTML = state.projects.map(proj => `
        <div class="resume-item">
          <div class="resume-item-header">
            <div class="resume-item-title">${escapeHtml(proj.name)}</div>
          </div>
          ${proj.description ? `<div class="resume-item-description">${escapeHtml(proj.description)}</div>` : ''}
          ${proj.technologies ? `<div class="resume-item-tech">${proj.technologies.split(',').map(t => `<span>${escapeHtml(t.trim())}</span>`).join('')}</div>` : ''}
        </div>
      `).join('');
    } else {
      preview.projectsSection.style.display = 'none';
    }

    // Skills
    if (state.skills.length > 0) {
      preview.skillsSection.style.display = '';
      preview.skills.innerHTML = `<div class="skills-list">${state.skills.map(s => `<span class="skill-item">${escapeHtml(s)}</span>`).join('')}</div>`;
    } else {
      preview.skillsSection.style.display = 'none';
    }
  }

  // ===== FORM BINDING =====
  function bindFormInputs() {
    Object.keys(formInputs).forEach(key => {
      const el = formInputs[key];
      if (!el) return;
      el.addEventListener('input', function () {
        state.personal[key] = this.value;
        renderPreview();
        saveState();
      });
    });
  }

  // ===== DYNAMIC SECTIONS =====

  // Education
  function createEducationEntry(data = {}, id) {
    const eid = id || ++educationIdCounter;
    const entry = document.createElement('div');
    entry.className = 'entry-card';
    entry.dataset.id = eid;
    entry.innerHTML = `
      <div class="entry-header">
        <span class="entry-title">${data.school || 'New Education'}</span>
        <button type="button" class="btn-danger remove-entry" data-type="education" data-id="${eid}">
          <i class="fas fa-trash-can"></i>
        </button>
      </div>
      <div class="entry-body">
        <div class="form-row">
          <div class="form-group">
            <label>School / Institution</label>
            <input type="text" class="form-input edu-school" value="${escapeHtml(data.school || '')}" placeholder="University">
          </div>
          <div class="form-group">
            <label>Degree</label>
            <input type="text" class="form-input edu-degree" value="${escapeHtml(data.degree || '')}" placeholder="B.S. Computer Science">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Field of Study</label>
            <input type="text" class="form-input edu-field" value="${escapeHtml(data.field || '')}" placeholder="Computer Science">
          </div>
          <div class="form-group">
            <label>GPA</label>
            <input type="text" class="form-input edu-gpa" value="${escapeHtml(data.gpa || '')}" placeholder="3.8">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Start Date</label>
            <input type="month" class="form-input edu-start" value="${data.startDate || ''}">
          </div>
          <div class="form-group">
            <label>End Date</label>
            <input type="month" class="form-input edu-end" value="${data.endDate || ''}">
          </div>
        </div>
      </div>
    `;
    containers.education.appendChild(entry);

    const inputs = entry.querySelectorAll('input');
    inputs.forEach(inp => {
      inp.addEventListener('input', function () {
        updateEducationState();
        renderPreview();
        saveState();
      });
    });

    updateEducationState();
    return entry;
  }

  function updateEducationState() {
    const entries = containers.education.querySelectorAll('.entry-card');
    state.education = [];
    entries.forEach(entry => {
      state.education.push({
        school: entry.querySelector('.edu-school').value,
        degree: entry.querySelector('.edu-degree').value,
        field: entry.querySelector('.edu-field').value,
        gpa: entry.querySelector('.edu-gpa').value,
        startDate: entry.querySelector('.edu-start').value,
        endDate: entry.querySelector('.edu-end').value
      });
    });
  }

  // Experience
  function createExperienceEntry(data = {}, id) {
    const eid = id || ++experienceIdCounter;
    const entry = document.createElement('div');
    entry.className = 'entry-card';
    entry.dataset.id = eid;
    entry.innerHTML = `
      <div class="entry-header">
        <span class="entry-title">${data.company || 'New Experience'}</span>
        <button type="button" class="btn-danger remove-entry" data-type="experience" data-id="${eid}">
          <i class="fas fa-trash-can"></i>
        </button>
      </div>
      <div class="entry-body">
        <div class="form-row">
          <div class="form-group">
            <label>Company</label>
            <input type="text" class="form-input exp-company" value="${escapeHtml(data.company || '')}" placeholder="HCL">
          </div>
          <div class="form-group">
            <label>Position</label>
            <input type="text" class="form-input exp-position" value="${escapeHtml(data.position || '')}" placeholder="Software Engineer">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Location</label>
            <input type="text" class="form-input exp-location" value="${escapeHtml(data.location || '')}" placeholder="Bengaluru, Karnataka">
          </div>
          <div class="form-group" style="display:flex;align-items:flex-end;gap:8px;">
            <div style="flex:1">
              <label>End Date</label>
              <input type="month" class="form-input exp-end" value="${data.endDate || ''}">
            </div>
            <label style="display:flex;align-items:center;gap:4px;padding-bottom:10px;font-size:0.8rem;white-space:nowrap;cursor:pointer;">
              <input type="checkbox" class="exp-current" ${data.current ? 'checked' : ''}> Present
            </label>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Start Date</label>
            <input type="month" class="form-input exp-start" value="${data.startDate || ''}">
          </div>
        </div>
        <div class="form-group">
          <label>Description</label>
          <textarea class="form-input exp-description" rows="3" placeholder="Describe your responsibilities and achievements...">${escapeHtml(data.description || '')}</textarea>
        </div>
      </div>
    `;
    // Handle disabled end date when "current" is checked
    const currentCb = entry.querySelector('.exp-current');
    const endInput = entry.querySelector('.exp-end');
    if (currentCb && endInput) {
      endInput.disabled = currentCb.checked;
    }

    containers.experience.appendChild(entry);

    const inputs = entry.querySelectorAll('input, textarea');
    inputs.forEach(inp => {
      inp.addEventListener('input', function () {
        updateExperienceState();
        renderPreview();
        saveState();
      });
    });

    updateExperienceState();
    return entry;
  }

  function updateExperienceState() {
    const entries = containers.experience.querySelectorAll('.entry-card');
    state.experience = [];
    entries.forEach(entry => {
      state.experience.push({
        company: entry.querySelector('.exp-company').value,
        position: entry.querySelector('.exp-position').value,
        location: entry.querySelector('.exp-location').value,
        startDate: entry.querySelector('.exp-start').value,
        endDate: entry.querySelector('.exp-end').value,
        current: entry.querySelector('.exp-current').checked,
        description: entry.querySelector('.exp-description').value
      });
    });
  }

  // Projects
  function createProjectEntry(data = {}, id) {
    const pid = id || ++projectIdCounter;
    const entry = document.createElement('div');
    entry.className = 'entry-card';
    entry.dataset.id = pid;
    entry.innerHTML = `
      <div class="entry-header">
        <span class="entry-title">${data.name || 'New Project'}</span>
        <button type="button" class="btn-danger remove-entry" data-type="projects" data-id="${pid}">
          <i class="fas fa-trash-can"></i>
        </button>
      </div>
      <div class="entry-body">
        <div class="form-group">
          <label>Project Name</label>
          <input type="text" class="form-input proj-name" value="${escapeHtml(data.name || '')}" placeholder="My Awesome Project">
        </div>
        <div class="form-group">
          <label>Description</label>
          <textarea class="form-input proj-description" rows="2" placeholder="Brief description...">${escapeHtml(data.description || '')}</textarea>
        </div>
        <div class="form-group">
          <label>Technologies (comma-separated)</label>
          <input type="text" class="form-input proj-tech" value="${escapeHtml(data.technologies || '')}" placeholder="React, Node.js, MongoDB">
        </div>
      </div>
    `;
    containers.projects.appendChild(entry);

    const inputs = entry.querySelectorAll('input, textarea');
    inputs.forEach(inp => {
      inp.addEventListener('input', function () {
        updateProjectState();
        renderPreview();
        saveState();
      });
    });

    updateProjectState();
    return entry;
  }

  function updateProjectState() {
    const entries = containers.projects.querySelectorAll('.entry-card');
    state.projects = [];
    entries.forEach(entry => {
      state.projects.push({
        name: entry.querySelector('.proj-name').value,
        description: entry.querySelector('.proj-description').value,
        technologies: entry.querySelector('.proj-tech').value
      });
    });
  }

  // ===== SKILLS =====
  function renderSkills() {
    const container = $('#skillsContainer');
    container.innerHTML = state.skills.map((skill, idx) => `
      <span class="skill-tag">
        ${escapeHtml(skill)}
        <span class="remove-skill" data-index="${idx}">&times;</span>
      </span>
    `).join('');

    container.querySelectorAll('.remove-skill').forEach(el => {
      el.addEventListener('click', function () {
        const idx = parseInt(this.dataset.index);
        state.skills.splice(idx, 1);
        renderSkills();
        renderPreview();
        saveState();
      });
    });
  }

  function addSkill(skill) {
    const s = skill.trim();
    if (!s || state.skills.includes(s)) return;
    state.skills.push(s);
    renderSkills();
    renderPreview();
    saveState();
  }

  // ===== REMOVE ENTRY (DELEGATED) =====
  function handleRemove(e) {
    const btn = e.target.closest('.remove-entry');
    if (!btn) return;
    const type = btn.dataset.type;
    const card = btn.closest('.entry-card');
    if (!card) return;
    card.remove();
    if (type === 'education') { updateEducationState(); }
    else if (type === 'experience') { updateExperienceState(); }
    else if (type === 'projects') { updateProjectState(); }
    renderPreview();
    saveState();
  }

  // ===== LOAD STATE FROM STORAGE =====
  function restoreState() {
    // Restore form inputs
    Object.keys(formInputs).forEach(key => {
      if (formInputs[key]) formInputs[key].value = state.personal[key] || '';
    });

    // Restore education
    containers.education.innerHTML = '';
    state.education.forEach((edu, i) => {
      createEducationEntry(edu);
    });

    // Restore experience
    containers.experience.innerHTML = '';
    state.experience.forEach((exp, i) => {
      createExperienceEntry(exp);
    });

    // Restore projects
    containers.projects.innerHTML = '';
    state.projects.forEach((proj, i) => {
      createProjectEntry(proj);
    });

    // Restore skills
    renderSkills();

    // Apply theme/template/accent
    applyTheme();
    applyTemplate();
    applyAccent();

    // Render preview
    renderPreview();
  }

  // ===== PDF DOWNLOAD =====
  function downloadPDF() {
    const btn = $('#downloadBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';

    const element = $('#resumePreview');
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Temporarily remove border-radius and shadow for clean PDF
    element.style.borderRadius = '0';
    element.style.boxShadow = 'none';

    const opt = {
      margin:        [0.5, 0.5, 0.5, 0.5],
      filename:      `Resume_${state.personal.fullName || 'Untitled'}.pdf`,
      image:         { type: 'jpeg', quality: 0.98 },
      html2canvas:   { scale: 2, useCORS: true, letterRendering: true },
      jsPDF:         { unit: 'in', format: 'letter', orientation: 'portrait' },
      pagebreak:     { mode: ['avoid-all', 'css', 'legacy'] }
    };

    html2pdf().set(opt).from(element).save().then(() => {
      element.style.borderRadius = '';
      element.style.boxShadow = '';
      document.body.style.overflow = originalOverflow;
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-download"></i> Download PDF';
    }).catch(() => {
      element.style.borderRadius = '';
      element.style.boxShadow = '';
      document.body.style.overflow = originalOverflow;
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-download"></i> Download PDF';
      alert('Could not generate PDF. Please try again.');
    });
  }

  // ===== UTILITY =====
  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ===== KEYBOARD SHORTCUTS =====
  function setupKeyboardShortcuts() {
    $('#skillInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        addSkill(this.value);
        this.value = '';
      }
    });
  }

  // ===== INIT =====
  function init() {
    loadState();
    restoreState();
    bindFormInputs();

    // Add buttons
    $('#addEducation').addEventListener('click', () => {
      createEducationEntry();
      renderPreview();
      saveState();
      // Scroll to bottom of container
      setTimeout(() => {
        containers.education.scrollTop = containers.education.scrollHeight;
        containers.education.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 50);
    });

    $('#addExperience').addEventListener('click', () => {
      createExperienceEntry();
      renderPreview();
      saveState();
      setTimeout(() => {
        containers.experience.scrollTop = containers.experience.scrollHeight;
        containers.experience.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 50);
    });

    $('#addProject').addEventListener('click', () => {
      createProjectEntry();
      renderPreview();
      saveState();
      setTimeout(() => {
        containers.projects.scrollTop = containers.projects.scrollHeight;
        containers.projects.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 50);
    });

    $('#addSkillBtn').addEventListener('click', () => {
      const input = $('#skillInput');
      addSkill(input.value);
      input.value = '';
      input.focus();
    });

    // Remove entries via delegation
    document.addEventListener('click', handleRemove);

    // Theme toggle
    $('#themeToggle').addEventListener('click', toggleTheme);

    // Template toggle
    $('#templateToggle').addEventListener('click', () => {
      toggleTemplate();
      renderPreview();
    });

    // Download
    $('#downloadBtn').addEventListener('click', downloadPDF);

    // Keyboard shortcuts
    setupKeyboardShortcuts();

    // Handle checkbox change for "current" in experience
    document.addEventListener('change', function (e) {
      if (e.target.classList.contains('exp-current')) {
        const endInput = e.target.closest('.entry-card')?.querySelector('.exp-end');
        if (endInput) endInput.disabled = e.target.checked;
        updateExperienceState();
        renderPreview();
        saveState();
      }
    });

    // Auto-update entry title on blur
    document.addEventListener('blur', function (e) {
      const card = e.target.closest('.entry-card');
      if (!card) return;
      const titleSpan = card.querySelector('.entry-title');
      if (!titleSpan) return;

      const school = card.querySelector('.edu-school');
      const company = card.querySelector('.exp-company');
      const projName = card.querySelector('.proj-name');

      if (school && e.target.classList.contains('edu-school')) {
        titleSpan.textContent = school.value || 'New Education';
      } else if (company && e.target.classList.contains('exp-company')) {
        titleSpan.textContent = company.value || 'New Experience';
      } else if (projName && e.target.classList.contains('proj-name')) {
        titleSpan.textContent = projName.value || 'New Project';
      }
    }, true);

    console.log('ResumeForge initialized');
  }

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
