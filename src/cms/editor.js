import { loadGitHubConfig, saveGitHubConfig, publishToGitHub } from './githubPublish.js';

const DRAFT_KEY = 'sd-cms-draft';

const esc = (v) =>
  String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const TABS = [
  { id: 'profile', label: 'Hero & Profile', section: 'top' },
  { id: 'about', label: 'About', section: 'about' },
  { id: 'projects', label: 'Projects', section: 'projects' },
  { id: 'experience', label: 'Experience', section: 'experience' },
  { id: 'skills', label: 'Skills', section: 'skills' },
  { id: 'achievements', label: 'Highlights', section: 'achievements' },
  { id: 'custom', label: '+ Sections', section: null },
  { id: 'contact', label: 'Contact & SEO', section: 'contact' },
  { id: 'publish', label: 'Publish Live', section: null },
];

function slugify(text) {
  const s = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s || `section-${Date.now().toString(36)}`;
}

function sanitizeFileName(name) {
  const clean = String(name || 'file')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || 'file';
}

function ensureArrayAtPath(obj, path) {
  const keys = path.split('.');
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    if (cur[keys[i]] == null) cur[keys[i]] = {};
    cur = cur[keys[i]];
  }
  const last = keys[keys.length - 1];
  if (!Array.isArray(cur[last])) cur[last] = [];
  return cur[last];
}

function getAtPath(obj, path) {
  return path.split('.').reduce((acc, k) => (acc == null ? undefined : acc[k]), obj);
}

function setAtPath(obj, path, value) {
  const keys = path.split('.');
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    cur = cur[keys[i]];
    if (cur == null) return;
  }
  cur[keys[keys.length - 1]] = value;
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const commaIdx = dataUrl.indexOf(',');
      resolve({
        dataUrl,
        base64: commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : '',
      });
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

function fieldInput({ label, path, value, type = 'text', placeholder = '', hint = '' }) {
  return `
    <label class="cms-field">
      <span class="cms-label">${esc(label)}</span>
      <input
        type="${esc(type)}"
        class="cms-input"
        data-path="${esc(path)}"
        value="${esc(value ?? '')}"
        placeholder="${esc(placeholder)}"
      />
      ${hint ? `<span class="cms-hint">${esc(hint)}</span>` : ''}
    </label>
  `;
}

function fieldTextarea({ label, path, value, rows = 3, placeholder = '', mode = 'text', hint = '' }) {
  const display =
    mode === 'lines' && Array.isArray(value)
      ? value.join('\n')
      : mode === 'csv' && Array.isArray(value)
        ? value.join(', ')
        : (value ?? '');
  return `
    <label class="cms-field">
      <span class="cms-label">${esc(label)}</span>
      <textarea
        rows="${rows}"
        class="cms-input cms-textarea"
        data-path="${esc(path)}"
        data-mode="${esc(mode)}"
        placeholder="${esc(placeholder)}"
      >${esc(display)}</textarea>
      ${hint ? `<span class="cms-hint">${esc(hint)}</span>` : ''}
    </label>
  `;
}

function itemControls(listPath, index, total) {
  return `
    <div class="flex items-center gap-1">
      <button type="button" class="cms-mini-btn" data-action="move" data-list="${esc(listPath)}" data-index="${index}" data-dir="-1" ${index === 0 ? 'disabled' : ''} title="Move up">↑</button>
      <button type="button" class="cms-mini-btn" data-action="move" data-list="${esc(listPath)}" data-index="${index}" data-dir="1" ${index === total - 1 ? 'disabled' : ''} title="Move down">↓</button>
      <button type="button" class="cms-mini-btn cms-mini-danger" data-action="remove" data-list="${esc(listPath)}" data-index="${index}" title="Delete">✕</button>
    </div>
  `;
}

function renderAttachmentsField(listPath, attachments) {
  const list = Array.isArray(attachments) ? attachments : [];
  return `
    <div class="pt-2 mt-1 border-t border-white/10 space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span class="cms-label">Images &amp; PDFs (${list.length})</span>
        <label class="cms-add-btn cursor-pointer">
          + Upload Images / PDFs
          <input
            type="file"
            accept="image/*,application/pdf"
            multiple
            class="hidden"
            data-upload-attachments="${esc(listPath)}"
          />
        </label>
      </div>
      ${
        list.length
          ? `<div class="space-y-1.5">
              ${list
                .map(
                  (att, idx) => `
                  <div class="flex items-center gap-2 p-1.5 rounded-md bg-[#111110] border border-white/10">
                    ${
                      att.type === 'image'
                        ? `<img src="${esc(att.url)}" alt="" class="w-9 h-9 rounded object-cover shrink-0 border border-white/10" />`
                        : `<span class="w-9 h-9 rounded flex items-center justify-center shrink-0 font-mono-meta text-[10px] font-semibold bg-[#d99b52]/15 text-[#d99b52] border border-[#d99b52]/30">PDF</span>`
                    }
                    <div class="flex-1 min-w-0">
                      <input
                        type="text"
                        class="cms-input py-1 text-[11px]"
                        aria-label="Attachment caption or label"
                        data-path="${esc(listPath)}.${idx}.caption"
                        value="${esc(att.caption || '')}"
                        placeholder="${esc(att.name || 'Caption or label...')}"
                      />
                    </div>
                    ${itemControls(listPath, idx, list.length)}
                  </div>
                `
                )
                .join('')}
            </div>`
          : ''
      }
    </div>
  `;
}

export function openCmsEditor({ getData, getPublishedData, onUpdate, onClose }) {
  const existing = document.getElementById('cms-panel-root');
  if (existing) {
    existing.focus?.();
    return;
  }

  let draft = structuredClone(getData());
  if (!Array.isArray(draft.customSections)) draft.customSections = [];
  let activeTab = 'profile';
  let mobilePreview = false;
  let statusMsg = '';
  let statusKind = 'info';
  let isPublishing = false;
  const pendingUploads = {
    portraitBase64: null,
    resumeBase64: null,
    portraitName: '',
    resumeName: '',
    files: {},
  };

  let renderTimer = null;
  const syncLivePreview = (immediate = false) => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore quota errors (e.g. very large inline image)
    }
    clearTimeout(renderTimer);
    if (immediate) {
      onUpdate(structuredClone(draft));
    } else {
      renderTimer = setTimeout(() => onUpdate(structuredClone(draft)), 60);
    }
  };

  const root = document.createElement('aside');
  root.id = 'cms-panel-root';
  root.setAttribute('aria-label', 'Portfolio CMS Editor');
  root.className = 'cms-shell';
  document.body.appendChild(root);
  document.body.classList.add('cms-open');

  function renderTabBody() {
    const d = draft;
    if (activeTab === 'profile') {
      return `
        <div class="cms-stack">
          <div class="cms-group">
            <h3 class="cms-group-title">Hero & Identity</h3>
            <div class="cms-grid-2">
              ${fieldInput({ label: 'Full Name', path: 'person.name', value: d.person.name })}
              ${fieldInput({ label: 'Monogram', path: 'person.monogram', value: d.person.monogram })}
            </div>
            ${fieldInput({ label: 'Hero Greeting', path: 'person.greeting', value: d.person.greeting })}
            ${fieldInput({ label: 'Role / Subtitle', path: 'person.role', value: d.person.role })}
            ${fieldInput({ label: 'Motto', path: 'person.motto', value: d.person.motto })}
            ${fieldInput({ label: 'Availability Badge', path: 'person.availability', value: d.person.availability })}
            <div class="cms-grid-2">
              ${fieldInput({ label: 'Location', path: 'person.location', value: d.person.location })}
              ${fieldInput({ label: 'Public Email', path: 'person.email', value: d.person.email, type: 'email' })}
            </div>
          </div>

          <div class="cms-group">
            <h3 class="cms-group-title">Portrait Photo & Resume PDF</h3>
            <div class="flex items-center gap-3 mb-3">
              <img src="${esc(d.person.portraitUrl)}" alt="Current portrait" class="w-14 h-16 rounded-md object-cover border border-white/15 bg-[#0b0b0b]" />
              <div class="flex-1 min-w-0">
                <label class="cms-upload-btn">
                  Replace Portrait Photo
                  <input type="file" accept="image/*" id="cms-upload-portrait" class="hidden" />
                </label>
                <p class="cms-hint mt-1">${pendingUploads.portraitName ? `Staged: ${esc(pendingUploads.portraitName)} (will upload on Publish)` : 'Updates live preview immediately & commits to public/portrait.jpg on Publish.'}</p>
              </div>
            </div>
            ${fieldInput({ label: 'Portrait URL (or uploaded)', path: 'person.portraitUrl', value: d.person.portraitUrl })}
            <div class="mt-2">
              <label class="cms-upload-btn">
                Upload Custom Resume PDF (Optional)
                <input type="file" accept="application/pdf" id="cms-upload-resume" class="hidden" />
              </label>
              <p class="cms-hint mt-1">${pendingUploads.resumeName ? `Staged custom PDF: ${esc(pendingUploads.resumeName)} (overrides auto-generated resume on Publish)` : 'By default, resume.pdf is auto-generated from your live portfolio content on every Publish. Upload a PDF only if you want a custom override.'}</p>
            </div>
            ${fieldInput({ label: 'Resume URL', path: 'person.resumeUrl', value: d.person.resumeUrl })}
          </div>

          <div class="cms-group">
            <div class="flex items-center justify-between mb-2">
              <h3 class="cms-group-title m-0">Social Links (${d.person.socials.length})</h3>
              <button type="button" class="cms-add-btn" data-action="add-social">+ Add Link</button>
            </div>
            ${d.person.socials
              .map(
                (s, i) => `
                <div class="cms-card">
                  <div class="flex items-center justify-between mb-2">
                    <span class="cms-card-title">${esc(s.label || 'Social Link')}</span>
                    ${itemControls('person.socials', i, d.person.socials.length)}
                  </div>
                  <div class="cms-grid-2">
                    ${fieldInput({ label: 'Label', path: `person.socials.${i}.label`, value: s.label })}
                    ${fieldInput({ label: 'Handle', path: `person.socials.${i}.handle`, value: s.handle })}
                  </div>
                  ${fieldInput({ label: 'URL', path: `person.socials.${i}.url`, value: s.url, type: 'url' })}
                </div>
              `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    if (activeTab === 'about') {
      return `
        <div class="cms-stack">
          <div class="cms-group">
            <h3 class="cms-group-title">Section Header</h3>
            ${fieldInput({ label: 'Eyebrow', path: 'about.eyebrow', value: d.about.eyebrow })}
            ${fieldInput({ label: 'Heading', path: 'about.heading', value: d.about.heading })}
          </div>

          <div class="cms-group">
            <div class="flex items-center justify-between mb-2">
              <h3 class="cms-group-title m-0">Bio Paragraphs (${d.about.paragraphs.length})</h3>
              <button type="button" class="cms-add-btn" data-action="add-paragraph">+ Add Paragraph</button>
            </div>
            ${d.about.paragraphs
              .map(
                (p, i) => `
                <div class="cms-card">
                  <div class="flex items-center justify-between mb-2">
                    <span class="cms-card-title">Paragraph ${i + 1}</span>
                    ${itemControls('about.paragraphs', i, d.about.paragraphs.length)}
                  </div>
                  ${fieldTextarea({ label: 'Text', path: `about.paragraphs.${i}`, value: p, rows: 3 })}
                </div>
              `
              )
              .join('')}
          </div>

          <div class="cms-group">
            <div class="flex items-center justify-between mb-2">
              <h3 class="cms-group-title m-0">Quick Facts (${d.about.facts.length})</h3>
              <button type="button" class="cms-add-btn" data-action="add-fact">+ Add Fact</button>
            </div>
            ${d.about.facts
              .map(
                (f, i) => `
                <div class="cms-card">
                  <div class="flex items-center justify-between mb-2">
                    <span class="cms-card-title">${esc(f.label || `Fact ${i + 1}`)}</span>
                    ${itemControls('about.facts', i, d.about.facts.length)}
                  </div>
                  <div class="cms-grid-2">
                    ${fieldInput({ label: 'Label', path: `about.facts.${i}.label`, value: f.label })}
                    ${fieldInput({ label: 'Value', path: `about.facts.${i}.value`, value: f.value })}
                  </div>
                </div>
              `
              )
              .join('')}
          </div>

          <div class="cms-group">
            <div class="flex items-center justify-between mb-2">
              <h3 class="cms-group-title m-0">Engineering Principles (${d.about.principles.length})</h3>
              <button type="button" class="cms-add-btn" data-action="add-principle">+ Add Principle</button>
            </div>
            ${d.about.principles
              .map(
                (p, i) => `
                <div class="cms-card">
                  <div class="flex items-center justify-between mb-2">
                    <span class="cms-card-title">${esc(p.title || `Principle ${i + 1}`)}</span>
                    ${itemControls('about.principles', i, d.about.principles.length)}
                  </div>
                  ${fieldInput({ label: 'Title', path: `about.principles.${i}.title`, value: p.title })}
                  ${fieldTextarea({ label: 'Detail', path: `about.principles.${i}.detail`, value: p.detail, rows: 2 })}
                </div>
              `
              )
              .join('')}
          </div>
          <div class="cms-group">
            <h3 class="cms-group-title">About Gallery &amp; PDFs</h3>
            ${renderAttachmentsField('about.attachments', d.about.attachments)}
          </div>
        </div>
      `;
    }

    if (activeTab === 'projects') {
      const categories = d.projects.filters.filter((f) => f !== 'All');
      return `
        <div class="cms-stack">
          <div class="cms-group">
            <h3 class="cms-group-title">Projects Header & Categories</h3>
            ${fieldInput({ label: 'Eyebrow', path: 'projects.eyebrow', value: d.projects.eyebrow })}
            ${fieldInput({ label: 'Heading', path: 'projects.heading', value: d.projects.heading })}
            ${fieldTextarea({ label: 'Subheading', path: 'projects.subheading', value: d.projects.subheading, rows: 2 })}
            ${fieldTextarea({
              label: 'Filter Tabs (comma-separated, keep "All" first)',
              path: 'projects.filters',
              value: d.projects.filters,
              mode: 'csv',
              rows: 1,
            })}
          </div>

          <div class="cms-group">
            <div class="flex items-center justify-between mb-2">
              <h3 class="cms-group-title m-0">Projects (${d.projects.items.length})</h3>
              <button type="button" class="cms-add-btn" data-action="add-project">+ Add Project</button>
            </div>
            ${d.projects.items
              .map(
                (p, i) => `
                <details class="cms-card" ${i === 0 ? 'open' : ''}>
                  <summary class="cms-summary">
                    <span class="cms-card-title truncate">${esc(p.title || 'Untitled Project')}</span>
                    ${itemControls('projects.items', i, d.projects.items.length)}
                  </summary>
                  <div class="pt-3 space-y-2.5">
                    <div class="cms-grid-2">
                      ${fieldInput({ label: 'Title', path: `projects.items.${i}.title`, value: p.title })}
                      ${fieldInput({ label: 'Status Badge', path: `projects.items.${i}.status`, value: p.status })}
                    </div>
                    ${fieldInput({ label: 'Subtitle', path: `projects.items.${i}.subtitle`, value: p.subtitle })}
                    <label class="cms-field">
                      <span class="cms-label">Category</span>
                      <select class="cms-input" data-path="projects.items.${i}.category">
                        ${categories
                          .map(
                            (cat) =>
                              `<option value="${esc(cat)}" ${p.category === cat ? 'selected' : ''}>${esc(cat)}</option>`
                          )
                          .join('')}
                      </select>
                    </label>
                    ${fieldTextarea({ label: 'Summary', path: `projects.items.${i}.summary`, value: p.summary, rows: 3 })}
                    ${fieldTextarea({
                      label: 'Key Highlights (one per line)',
                      path: `projects.items.${i}.highlights`,
                      value: p.highlights,
                      mode: 'lines',
                      rows: 2,
                    })}
                    ${fieldTextarea({
                      label: 'Tech Stack (comma-separated)',
                      path: `projects.items.${i}.stack`,
                      value: p.stack,
                      mode: 'csv',
                      rows: 2,
                    })}
                    <div class="cms-grid-2">
                      ${fieldInput({ label: 'GitHub Repo URL', path: `projects.items.${i}.repo`, value: p.repo || '' })}
                      ${fieldInput({ label: 'Live Demo URL (optional)', path: `projects.items.${i}.demo`, value: p.demo || '' })}
                    </div>
                    ${renderAttachmentsField(`projects.items.${i}.attachments`, p.attachments)}
                  </div>
                </details>
              `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    if (activeTab === 'experience') {
      return `
        <div class="cms-stack">
          <div class="cms-group">
            <h3 class="cms-group-title">Section Header</h3>
            ${fieldInput({ label: 'Eyebrow', path: 'experience.eyebrow', value: d.experience.eyebrow })}
            ${fieldInput({ label: 'Heading', path: 'experience.heading', value: d.experience.heading })}
          </div>

          <div class="cms-group">
            <div class="flex items-center justify-between mb-2">
              <h3 class="cms-group-title m-0">Timeline Entries (${d.experience.items.length})</h3>
              <button type="button" class="cms-add-btn" data-action="add-experience">+ Add Entry</button>
            </div>
            ${d.experience.items
              .map(
                (item, i) => `
                <details class="cms-card" ${i === 0 ? 'open' : ''}>
                  <summary class="cms-summary">
                    <span class="cms-card-title truncate">${esc(item.title || 'New Entry')}</span>
                    ${itemControls('experience.items', i, d.experience.items.length)}
                  </summary>
                  <div class="pt-3 space-y-2.5">
                    <div class="cms-grid-2">
                      ${fieldInput({ label: 'Period', path: `experience.items.${i}.period`, value: item.period })}
                      ${fieldInput({ label: 'Type', path: `experience.items.${i}.type`, value: item.type })}
                    </div>
                    ${fieldInput({ label: 'Title', path: `experience.items.${i}.title`, value: item.title })}
                    <div class="cms-grid-2">
                      ${fieldInput({ label: 'Organization', path: `experience.items.${i}.organization`, value: item.organization })}
                      ${fieldInput({ label: 'Location', path: `experience.items.${i}.location`, value: item.location })}
                    </div>
                    ${fieldTextarea({ label: 'Description', path: `experience.items.${i}.description`, value: item.description, rows: 3 })}
                    ${fieldTextarea({ label: 'Tags (comma-separated)', path: `experience.items.${i}.tags`, value: item.tags, mode: 'csv', rows: 1 })}
                    ${renderAttachmentsField(`experience.items.${i}.attachments`, item.attachments)}
                  </div>
                </details>
              `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    if (activeTab === 'skills') {
      return `
        <div class="cms-stack">
          <div class="cms-group">
            <h3 class="cms-group-title">Section Header</h3>
            ${fieldInput({ label: 'Eyebrow', path: 'skills.eyebrow', value: d.skills.eyebrow })}
            ${fieldInput({ label: 'Heading', path: 'skills.heading', value: d.skills.heading })}
            ${fieldInput({ label: 'Subheading', path: 'skills.subheading', value: d.skills.subheading })}
          </div>

          <div class="cms-group">
            <div class="flex items-center justify-between mb-2">
              <h3 class="cms-group-title m-0">Skill Groups (${d.skills.groups.length})</h3>
              <button type="button" class="cms-add-btn" data-action="add-skill-group">+ Add Group</button>
            </div>
            ${d.skills.groups
              .map(
                (g, i) => `
                <div class="cms-card">
                  <div class="flex items-center justify-between mb-2">
                    <span class="cms-card-title">${esc(g.title || `Group ${i + 1}`)}</span>
                    ${itemControls('skills.groups', i, d.skills.groups.length)}
                  </div>
                  <div class="cms-grid-2">
                    ${fieldInput({ label: 'Group Title', path: `skills.groups.${i}.title`, value: g.title })}
                    ${fieldInput({ label: 'Context Tag', path: `skills.groups.${i}.context`, value: g.context })}
                  </div>
                  ${fieldTextarea({ label: 'Skills (comma-separated)', path: `skills.groups.${i}.items`, value: g.items, mode: 'csv', rows: 2 })}
                </div>
              `
              )
              .join('')}
          </div>
          <div class="cms-group">
            <h3 class="cms-group-title">Skills Certificates &amp; Media</h3>
            ${renderAttachmentsField('skills.attachments', d.skills.attachments)}
          </div>
        </div>
      `;
    }

    if (activeTab === 'achievements') {
      return `
        <div class="cms-stack">
          <div class="cms-group">
            <h3 class="cms-group-title">Section Header</h3>
            ${fieldInput({ label: 'Eyebrow', path: 'achievements.eyebrow', value: d.achievements.eyebrow })}
            ${fieldInput({ label: 'Heading', path: 'achievements.heading', value: d.achievements.heading })}
          </div>

          <div class="cms-group">
            <div class="flex items-center justify-between mb-2">
              <h3 class="cms-group-title m-0">Certifications & Highlights (${d.achievements.items.length})</h3>
              <button type="button" class="cms-add-btn" data-action="add-achievement">+ Add Highlight</button>
            </div>
            ${d.achievements.items
              .map(
                (item, i) => `
                <details class="cms-card" ${i === 0 ? 'open' : ''}>
                  <summary class="cms-summary">
                    <span class="cms-card-title truncate">${esc(item.title || 'New Highlight')}</span>
                    ${itemControls('achievements.items', i, d.achievements.items.length)}
                  </summary>
                  <div class="pt-3 space-y-2.5">
                    <div class="cms-grid-2">
                      ${fieldInput({ label: 'Category Tag', path: `achievements.items.${i}.tag`, value: item.tag })}
                      ${fieldInput({ label: 'Meta / Issuer', path: `achievements.items.${i}.meta`, value: item.meta })}
                    </div>
                    ${fieldInput({ label: 'Title', path: `achievements.items.${i}.title`, value: item.title })}
                    ${fieldTextarea({ label: 'Description', path: `achievements.items.${i}.description`, value: item.description, rows: 3 })}
                    <div class="cms-grid-2">
                      ${fieldInput({ label: 'Link URL (optional)', path: `achievements.items.${i}.link`, value: item.link || '' })}
                      ${fieldInput({ label: 'Link Label', path: `achievements.items.${i}.linkLabel`, value: item.linkLabel || '' })}
                    </div>
                    ${renderAttachmentsField(`achievements.items.${i}.attachments`, item.attachments)}
                  </div>
                </details>
              `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    if (activeTab === 'custom') {
      const sections = Array.isArray(d.customSections) ? d.customSections : [];
      return `
        <div class="cms-stack">
          <div class="cms-group">
            <div class="flex items-center justify-between mb-1">
              <h3 class="cms-group-title m-0">Custom Sections (${sections.length})</h3>
              <button type="button" class="cms-add-btn" data-action="add-custom-section">+ Add Section</button>
            </div>
            <p class="cms-hint">
              Create unlimited extra sections (Photography, Writing, Publications, Research Lab, etc.) with images and PDFs. They appear right before Contact.
            </p>
            ${
              sections.length === 0
                ? `<div class="cms-card text-center py-5"><p class="cms-hint">No custom sections yet. Click <strong>+ Add Section</strong> above to create one.</p></div>`
                : sections
                    .map(
                      (sec, sIdx) => `
                      <details class="cms-card" open>
                        <summary class="cms-summary">
                          <span class="cms-card-title truncate">${esc(sec.heading || `Section ${sIdx + 1}`)}</span>
                          ${itemControls('customSections', sIdx, sections.length)}
                        </summary>
                        <div class="pt-3 space-y-2.5">
                          <div class="cms-grid-2">
                            ${fieldInput({ label: 'Eyebrow', path: `customSections.${sIdx}.eyebrow`, value: sec.eyebrow })}
                            ${fieldInput({ label: 'Nav Label', path: `customSections.${sIdx}.navLabel`, value: sec.navLabel || '' })}
                          </div>
                          ${fieldInput({ label: 'Section Heading', path: `customSections.${sIdx}.heading`, value: sec.heading })}
                          ${fieldTextarea({ label: 'Subheading (optional)', path: `customSections.${sIdx}.subheading`, value: sec.subheading || '', rows: 2 })}
                          <div class="cms-grid-2 items-end">
                            <label class="cms-field">
                              <span class="cms-label">Layout Style</span>
                              <select class="cms-input" data-path="customSections.${sIdx}.layout">
                                <option value="cards" ${sec.layout === 'cards' ? 'selected' : ''}>Card Grid</option>
                                <option value="list" ${sec.layout === 'list' ? 'selected' : ''}>Timeline / List</option>
                                <option value="prose" ${sec.layout === 'prose' ? 'selected' : ''}>Long-form Prose</option>
                              </select>
                            </label>
                            <label class="flex items-center gap-2 text-xs text-[#d6d2cc] pb-2 cursor-pointer">
                              <input type="checkbox" data-checkbox-path="customSections.${sIdx}.showInNav" ${sec.showInNav ? 'checked' : ''} />
                              <span>Show in Navbar</span>
                            </label>
                          </div>

                          ${renderAttachmentsField(`customSections.${sIdx}.attachments`, sec.attachments)}

                          <div class="pt-2 mt-2 border-t border-white/10 space-y-2">
                            <div class="flex items-center justify-between">
                              <span class="cms-label">Items (${(sec.items || []).length})</span>
                              <button type="button" class="cms-add-btn" data-action="add-custom-item" data-section-index="${sIdx}">+ Add Item</button>
                            </div>
                            ${(sec.items || [])
                              .map(
                                (item, iIdx) => `
                                <details class="p-2.5 rounded-lg bg-[#121210] border border-white/10" ${iIdx === 0 ? 'open' : ''}>
                                  <summary class="cms-summary">
                                    <span class="text-xs font-medium text-[#f3efea] truncate">${esc(item.title || `Item ${iIdx + 1}`)}</span>
                                    ${itemControls(`customSections.${sIdx}.items`, iIdx, sec.items.length)}
                                  </summary>
                                  <div class="pt-2.5 space-y-2">
                                    <div class="cms-grid-2">
                                      ${fieldInput({ label: 'Tag', path: `customSections.${sIdx}.items.${iIdx}.tag`, value: item.tag || '' })}
                                      ${fieldInput({ label: 'Meta / Date', path: `customSections.${sIdx}.items.${iIdx}.meta`, value: item.meta || '' })}
                                    </div>
                                    ${fieldInput({ label: 'Title', path: `customSections.${sIdx}.items.${iIdx}.title`, value: item.title || '' })}
                                    ${fieldTextarea({ label: 'Description / Body', path: `customSections.${sIdx}.items.${iIdx}.description`, value: item.description || '', rows: 3 })}
                                    <div class="cms-grid-2">
                                      ${fieldInput({ label: 'Link URL (optional)', path: `customSections.${sIdx}.items.${iIdx}.link`, value: item.link || '' })}
                                      ${fieldInput({ label: 'Link Label', path: `customSections.${sIdx}.items.${iIdx}.linkLabel`, value: item.linkLabel || '' })}
                                    </div>
                                    ${renderAttachmentsField(`customSections.${sIdx}.items.${iIdx}.attachments`, item.attachments)}
                                  </div>
                                </details>
                              `
                              )
                              .join('')}
                          </div>
                        </div>
                      </details>
                    `
                    )
                    .join('')
            }
          </div>
        </div>
      `;
    }

    if (activeTab === 'contact') {
      return `
        <div class="cms-stack">
          <div class="cms-group">
            <h3 class="cms-group-title">Contact Section</h3>
            ${fieldInput({ label: 'Eyebrow', path: 'contact.eyebrow', value: d.contact.eyebrow })}
            ${fieldInput({ label: 'Heading', path: 'contact.heading', value: d.contact.heading })}
            ${fieldTextarea({ label: 'Subheading', path: 'contact.subheading', value: d.contact.subheading, rows: 3 })}
          </div>

          <div class="cms-group">
            <h3 class="cms-group-title">SEO & Browser Tab</h3>
            ${fieldInput({ label: 'Page Title', path: 'meta.title', value: d.meta.title })}
            ${fieldTextarea({ label: 'Meta Description', path: 'meta.description', value: d.meta.description, rows: 3 })}
          </div>
        </div>
      `;
    }

    // Publish Live tab
    const gh = loadGitHubConfig();
    return `
      <div class="cms-stack">
        <div class="cms-group">
          <h3 class="cms-group-title">Direct Publish to Live GitHub Pages</h3>
          <p class="cms-hint mb-3">
            Commits your edits directly to <code>public/content.json</code> (plus any new portrait or resume PDF) in your GitHub repository. GitHub Actions then updates your live webpage automatically in ~30 seconds.
          </p>
          <div class="cms-grid-2">
            <label class="cms-field">
              <span class="cms-label">GitHub Username</span>
              <input id="gh-owner" class="cms-input" value="${esc(gh.owner)}" />
            </label>
            <label class="cms-field">
              <span class="cms-label">Repository Name</span>
              <input id="gh-repo" class="cms-input" value="${esc(gh.repo)}" />
            </label>
          </div>
          <label class="cms-field">
            <span class="cms-label">Branch</span>
            <input id="gh-branch" class="cms-input" value="${esc(gh.branch)}" />
          </label>
          <label class="cms-field">
            <span class="cms-label">GitHub Personal Access Token (stored only in your browser)</span>
            <input id="gh-token" type="password" class="cms-input" value="${esc(gh.token)}" placeholder="github_pat_..." autocomplete="off" />
            <span class="cms-hint">
              Create a Fine-Grained Token at GitHub → Settings → Developer settings → Personal access tokens, scoped ONLY to your portfolio repo with <strong>Contents: Read and write</strong>.
            </span>
          </label>

          <button type="button" id="cms-publish-btn" class="cms-primary-btn w-full mt-3" ${isPublishing ? 'disabled' : ''}>
            ${isPublishing ? 'Publishing...' : 'Publish Changes to Live Site'}
          </button>

          ${
            statusMsg
              ? `<p class="cms-status cms-status-${esc(statusKind)}" role="status">${esc(statusMsg)}</p>`
              : ''
          }
        </div>

        <div class="cms-group">
          <h3 class="cms-group-title">Backup, Restore & Draft Controls</h3>
          <div class="flex flex-wrap gap-2">
            <button type="button" id="cms-export-btn" class="cms-secondary-btn">Download content.json</button>
            <label class="cms-secondary-btn cursor-pointer">
              Import content.json
              <input type="file" accept="application/json" id="cms-import-input" class="hidden" />
            </label>
            <button type="button" id="cms-reset-btn" class="cms-danger-btn">Reset Draft to Published</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderPanel() {
    root.classList.toggle('cms-mobile-preview', mobilePreview);
    root.innerHTML = `
      <div class="cms-header">
        <div>
          <p class="font-mono-meta text-[11px]" style="color: #d99b52;">Portfolio CMS</p>
          <h2 class="text-sm font-semibold text-[#f3efea]">Live Content Editor</h2>
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" id="cms-mobile-preview-btn" class="lg:hidden cms-mini-btn px-2.5">${mobilePreview ? 'Edit' : 'Preview'}</button>
          <button type="button" id="cms-quick-publish" class="cms-accent-pill">Publish</button>
          <button type="button" id="cms-close-btn" class="cms-mini-btn" title="Close CMS">✕</button>
        </div>
      </div>

      <div class="cms-tabs" role="tablist">
        ${TABS.map(
          (t) => `
          <button
            type="button"
            role="tab"
            aria-selected="${activeTab === t.id}"
            data-tab="${esc(t.id)}"
            data-section="${esc(t.section || '')}"
            class="cms-tab ${activeTab === t.id ? 'is-active' : ''}"
          >${esc(t.label)}</button>
        `
        ).join('')}
      </div>

      <div class="cms-body">
        ${renderTabBody()}
      </div>
    `;
    bindPanelEvents();
  }

  function bindPanelEvents() {
    // Close CMS
    root.querySelector('#cms-close-btn')?.addEventListener('click', () => {
      document.body.classList.remove('cms-open');
      root.remove();
      if (window.location.hash === '#admin') {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      onClose?.();
    });

    // Mobile preview toggle
    root.querySelector('#cms-mobile-preview-btn')?.addEventListener('click', () => {
      mobilePreview = !mobilePreview;
      renderPanel();
    });

    // Quick publish jump
    root.querySelector('#cms-quick-publish')?.addEventListener('click', () => {
      activeTab = 'publish';
      renderPanel();
    });

    // Tabs
    root.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-tab') || 'profile';
        const sectionId = btn.getAttribute('data-section');
        renderPanel();
        if (sectionId) {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // Live input bindings (no full CMS re-render so focus stays rock solid)
    root.querySelectorAll('[data-path]').forEach((el) => {
      const handler = () => {
        const path = el.getAttribute('data-path');
        const mode = el.getAttribute('data-mode') || 'text';
        let val = el.value;
        if (mode === 'lines') {
          val = val
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean);
        } else if (mode === 'csv') {
          val = val
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        } else if ((path.endsWith('.demo') || path.endsWith('.link') || path.endsWith('.linkLabel')) && !val.trim()) {
          val = null;
        }
        setAtPath(draft, path, val);
        syncLivePreview();
      };
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', handler);
    });

    // Checkbox bindings (e.g., showInNav)
    root.querySelectorAll('[data-checkbox-path]').forEach((el) => {
      el.addEventListener('change', () => {
        setAtPath(draft, el.getAttribute('data-checkbox-path'), Boolean(el.checked));
        syncLivePreview(true);
      });
    });

    // Multi-file image & PDF attachment uploads across all sections
    root.querySelectorAll('[data-upload-attachments]').forEach((input) => {
      input.addEventListener('change', async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        const listPath = input.getAttribute('data-upload-attachments');
        const list = ensureArrayAtPath(draft, listPath);

        for (const file of files) {
          const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
          const { dataUrl, base64 } = await readFileAsBase64(file);
          const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${sanitizeFileName(file.name)}`;
          const uploadId = `up_${safeName}`;
          pendingUploads.files[uploadId] = {
            fileName: file.name,
            repoPath: `public/uploads/${safeName}`,
            publicUrl: `/uploads/${safeName}`,
            base64,
          };
          list.push({
            type: isPdf ? 'pdf' : 'image',
            name: file.name,
            caption: isPdf ? file.name.replace(/\.pdf$/i, '') : '',
            url: dataUrl,
            _uploadId: uploadId,
          });
        }
        syncLivePreview(true);
        renderPanel();
      });
    });

    // File uploads: Portrait & Resume
    root.querySelector('#cms-upload-portrait')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const { dataUrl, base64 } = await readFileAsBase64(file);
      pendingUploads.portraitBase64 = base64;
      pendingUploads.portraitName = file.name;
      draft.person.portraitUrl = dataUrl;
      syncLivePreview(true);
      renderPanel();
    });

    root.querySelector('#cms-upload-resume')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const { base64 } = await readFileAsBase64(file);
      pendingUploads.resumeBase64 = base64;
      pendingUploads.resumeName = file.name;
      draft.person.resumeUrl = '/resume.pdf';
      syncLivePreview(true);
      renderPanel();
    });

    // Structural list buttons (move / remove / add)
    root.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const action = btn.getAttribute('data-action');

        if (action === 'move') {
          const list = getAtPath(draft, btn.getAttribute('data-list'));
          const idx = Number(btn.getAttribute('data-index'));
          const dir = Number(btn.getAttribute('data-dir'));
          const target = idx + dir;
          if (Array.isArray(list) && target >= 0 && target < list.length) {
            [list[idx], list[target]] = [list[target], list[idx]];
            syncLivePreview(true);
            renderPanel();
          }
          return;
        }

        if (action === 'remove') {
          const list = getAtPath(draft, btn.getAttribute('data-list'));
          const idx = Number(btn.getAttribute('data-index'));
          if (Array.isArray(list)) {
            list.splice(idx, 1);
            syncLivePreview(true);
            renderPanel();
          }
          return;
        }

        if (action === 'add-social') {
          draft.person.socials.push({ label: 'Website', handle: 'handle', url: 'https://' });
        } else if (action === 'add-paragraph') {
          draft.about.paragraphs.push('New bio paragraph...');
        } else if (action === 'add-fact') {
          draft.about.facts.push({ label: 'Label', value: 'Value' });
        } else if (action === 'add-principle') {
          draft.about.principles.push({ title: 'Principle', detail: 'Short description.' });
        } else if (action === 'add-project') {
          const defaultCat = draft.projects.filters.find((f) => f !== 'All') || 'Systems & Desktop';
          draft.projects.items.unshift({
            title: 'New Project',
            subtitle: 'Short tagline',
            category: defaultCat,
            status: 'Active Dev',
            featured: false,
            summary: 'Describe the problem and impact.',
            highlights: ['Key feature or technical highlight'],
            stack: ['JavaScript'],
            repo: 'https://github.com/SOMAJIT2005',
            demo: null,
          });
        } else if (action === 'add-experience') {
          draft.experience.items.unshift({
            period: '2026 — Present',
            type: 'Experience',
            title: 'Role Title',
            organization: 'Organization',
            location: 'Bangladesh',
            description: 'What you worked on and learned.',
            tags: ['Tag'],
          });
        } else if (action === 'add-skill-group') {
          draft.skills.groups.push({
            title: 'New Category',
            context: 'Projects',
            items: ['Skill 1', 'Skill 2'],
          });
        } else if (action === 'add-achievement') {
          draft.achievements.items.unshift({
            tag: 'Certification',
            title: 'New Achievement',
            meta: 'Issuer · 2026',
            description: 'Details about this certification or milestone.',
            link: null,
            linkLabel: null,
            attachments: [],
          });
        } else if (action === 'add-custom-section') {
          if (!Array.isArray(draft.customSections)) draft.customSections = [];
          const num = 6 + draft.customSections.length;
          const heading = 'New Section';
          draft.customSections.push({
            id: slugify(`${heading}-${Date.now().toString(36).slice(-4)}`),
            eyebrow: `0${num} / Custom`,
            heading,
            navLabel: heading,
            subheading: 'Add a short introduction or gallery description.',
            layout: 'cards',
            showInNav: true,
            attachments: [],
            items: [
              {
                tag: 'Featured',
                title: 'First Entry',
                meta: '2026',
                description: 'Describe this piece, photo story, publication, or note.',
                link: null,
                linkLabel: null,
                attachments: [],
              },
            ],
          });
        } else if (action === 'add-custom-item') {
          const sIdx = Number(btn.getAttribute('data-section-index'));
          const sec = draft.customSections?.[sIdx];
          if (sec) {
            if (!Array.isArray(sec.items)) sec.items = [];
            sec.items.push({
              tag: 'Item',
              title: 'New Item',
              meta: '2026',
              description: 'Details here.',
              link: null,
              linkLabel: null,
              attachments: [],
            });
          }
        }

        syncLivePreview(true);
        renderPanel();
      });
    });

    // Publish Live tab handlers
    const saveGhFields = () => {
      const cfg = {
        owner: root.querySelector('#gh-owner')?.value || '',
        repo: root.querySelector('#gh-repo')?.value || '',
        branch: root.querySelector('#gh-branch')?.value || 'main',
        token: root.querySelector('#gh-token')?.value || '',
      };
      saveGitHubConfig(cfg);
      return cfg;
    };

    ['#gh-owner', '#gh-repo', '#gh-branch', '#gh-token'].forEach((sel) => {
      root.querySelector(sel)?.addEventListener('change', saveGhFields);
    });

    root.querySelector('#cms-publish-btn')?.addEventListener('click', async () => {
      const config = saveGhFields();
      isPublishing = true;
      statusKind = 'info';
      statusMsg = 'Connecting to GitHub...';
      renderPanel();

      try {
        const published = await publishToGitHub({
          config,
          content: draft,
          pendingUploads,
          onProgress: (msg) => {
            statusMsg = msg;
            const statusEl = root.querySelector('.cms-status');
            if (statusEl) statusEl.textContent = msg;
          },
        });
        draft = published;
        pendingUploads.portraitBase64 = null;
        pendingUploads.resumeBase64 = null;
        pendingUploads.portraitName = '';
        pendingUploads.resumeName = '';
        pendingUploads.files = {};
        localStorage.removeItem(DRAFT_KEY);
        onUpdate(structuredClone(draft));
        statusKind = 'success';
        statusMsg = 'Published to GitHub! GitHub Pages will update live in ~30 seconds.';
      } catch (err) {
        statusKind = 'error';
        statusMsg = err instanceof Error ? err.message : 'Publish failed.';
      } finally {
        isPublishing = false;
        renderPanel();
      }
    });

    root.querySelector('#cms-export-btn')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(draft, null, 2) + '\n'], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'content.json';
      a.click();
      URL.revokeObjectURL(url);
    });

    root.querySelector('#cms-import-input')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!parsed?.person || !parsed?.projects) throw new Error('Invalid content.json format.');
        draft = parsed;
        syncLivePreview(true);
        statusKind = 'success';
        statusMsg = 'Imported content.json into live preview.';
      } catch (err) {
        statusKind = 'error';
        statusMsg = err instanceof Error ? err.message : 'Could not import JSON.';
      }
      renderPanel();
    });

    root.querySelector('#cms-reset-btn')?.addEventListener('click', () => {
      localStorage.removeItem(DRAFT_KEY);
      draft = structuredClone(getPublishedData());
      pendingUploads.portraitBase64 = null;
      pendingUploads.resumeBase64 = null;
      pendingUploads.portraitName = '';
      pendingUploads.resumeName = '';
      pendingUploads.files = {};
      onUpdate(structuredClone(draft));
      statusKind = 'info';
      statusMsg = 'Draft reset to currently published content.';
      renderPanel();
    });
  }

  renderPanel();
}
