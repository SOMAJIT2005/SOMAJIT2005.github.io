import './style.css';
import { portfolio as defaultPortfolio } from './data/portfolio.js';

let publishedData = structuredClone(defaultPortfolio);
let currentData = structuredClone(defaultPortfolio);
let cmsActive = false;

const escapeHtml = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const icons = {
  arrowUpRight: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7"/><path d="M7 7h10v10"/></svg>`,
  sun: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  moon: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>`,
  menu: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 17h16"/></svg>`,
  close: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6l-12 12"/></svg>`,
  copy: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  check: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>`,
  mail: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>`,
  file: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8m8 4H8m2-8H8"/></svg>`,
  at: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"/></svg>`,
  github: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></svg>`,
  linkedin: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>`,
  facebook: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.87.24-1.46 1.5-1.46h1.6V4.45c-.28-.04-1.23-.12-2.34-.12-2.31 0-3.9 1.41-3.9 4v2.17H7.8v3h2.56V21h3.14Z"/></svg>`,
  monogram: `<svg class="w-10 h-10" viewBox="0 0 44 44" fill="none" aria-hidden="true"><path d="M11 6h14l8 16-8 16H11l4-8h7l4-8-4-8h-7l-4-8Z" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="M17 15h-7l-4 7 4 7h7" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

function getNavItems() {
  const base = Array.isArray(currentData.nav) ? currentData.nav : [];
  const custom = (currentData.customSections || [])
    .filter((sec) => sec && sec.showInNav && sec.id)
    .map((sec) => ({ id: sec.id, label: sec.navLabel || sec.heading || 'Section' }));
  const contactIdx = base.findIndex((i) => i.id === 'contact');
  if (contactIdx === -1) return [...base, ...custom];
  return [...base.slice(0, contactIdx), ...custom, ...base.slice(contactIdx)];
}

function renderAttachments(attachments, { large = false } = {}) {
  const list = Array.isArray(attachments) ? attachments.filter((a) => a && a.url) : [];
  if (!list.length) return '';

  const images = list.filter((a) => a.type === 'image');
  const pdfs = list.filter((a) => a.type === 'pdf');

  return `
    <div class="space-y-2.5 mt-4">
      ${
        images.length
          ? `<div class="grid ${large ? 'grid-cols-2 sm:grid-cols-3 gap-3' : images.length === 1 ? 'grid-cols-1' : 'grid-cols-2 gap-2'}">
              ${images
                .map(
                  (img) => `
                  <button
                    type="button"
                    class="attachment-img-btn group relative overflow-hidden rounded-lg border cursor-pointer text-left p-0 bg-transparent"
                    style="border-color: var(--border);"
                    data-lightbox-src="${escapeHtml(img.url)}"
                    data-lightbox-caption="${escapeHtml(img.caption || img.name || '')}"
                    aria-label="View image ${escapeHtml(img.caption || img.name || 'attachment')}"
                  >
                    <img
                      src="${escapeHtml(img.url)}"
                      alt="${escapeHtml(img.caption || img.name || 'Portfolio image')}"
                      loading="lazy"
                      class="w-full ${large ? 'h-44' : 'h-32'} object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    ${
                      img.caption
                        ? `<span class="block px-2.5 py-1.5 text-[11px] truncate" style="color: var(--text-secondary); background-color: var(--bg-elevated);">${escapeHtml(img.caption)}</span>`
                        : ''
                    }
                  </button>
                `
                )
                .join('')}
            </div>`
          : ''
      }
      ${
        pdfs.length
          ? `<div class="flex flex-wrap gap-2">
              ${pdfs
                .map(
                  (pdf) => `
                  <a
                    href="${escapeHtml(pdf.url)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    download="${escapeHtml(pdf.name || 'document.pdf')}"
                    class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-mono-meta transition-colors hover:opacity-90"
                    style="border-color: var(--accent-border); background-color: var(--accent-soft); color: var(--accent); text-decoration: none;"
                  >
                    ${icons.file}
                    <span class="truncate max-w-[200px]">${escapeHtml(pdf.caption || pdf.name || 'Document.pdf')}</span>
                    ${icons.arrowUpRight}
                  </a>
                `
                )
                .join('')}
            </div>`
          : ''
      }
    </div>
  `;
}

function renderHeader() {
  const { person } = currentData;
  const nav = getNavItems();
  return `
    <header
      id="sticky-header"
      class="sticky-nav-shell fixed top-0 inset-x-0 z-50 backdrop-blur-md hairline-b"
      style="background-color: var(--header-bg);"
    >
      <div class="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <a href="#top" class="flex items-baseline gap-2 text-base font-medium tracking-tight" style="color: var(--text); text-decoration: none;">
          <span class="font-serif-editorial text-2xl leading-none">${escapeHtml(person.monogram)}<span style="color: var(--accent);">.</span></span>
          <span class="hidden sm:inline text-sm font-medium" style="color: var(--text-secondary);">${escapeHtml(person.name)}</span>
        </a>

        <nav aria-label="Primary" class="hidden md:flex items-center gap-7 text-sm font-semibold">
          ${nav
            .map(
              (item) => `
              <a href="#${escapeHtml(item.id)}" class="nav-link" data-nav-id="${escapeHtml(item.id)}">
                ${escapeHtml(item.label)}
              </a>
            `
            )
            .join('')}
        </nav>

        <div class="flex items-center gap-2">
          <button
            type="button"
            data-theme-toggle
            aria-label="Toggle color theme"
            class="h-9 w-9 inline-flex items-center justify-center rounded-lg border cursor-pointer transition-colors"
            style="border-color: var(--border); color: var(--text-secondary); background-color: transparent;"
          >
            <span data-theme-icon></span>
          </button>

          <button
            type="button"
            id="mobile-menu-toggle"
            aria-label="Open navigation menu"
            aria-expanded="false"
            aria-controls="mobile-nav"
            class="md:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg border cursor-pointer"
            style="border-color: var(--border); color: var(--text); background-color: transparent;"
          >
            ${icons.menu}
          </button>
        </div>
      </div>

      <div id="mobile-nav" class="hidden md:hidden hairline-t px-6 py-4" style="background-color: var(--bg);">
        <nav aria-label="Mobile" class="flex flex-col gap-3 text-sm">
          ${nav
            .map(
              (item) => `
              <a href="#${escapeHtml(item.id)}" class="py-1.5" style="color: var(--text-secondary); text-decoration: none;" data-mobile-link>
                ${escapeHtml(item.label)}
              </a>
            `
            )
            .join('')}
        </nav>
      </div>
    </header>
  `;
}

function renderHero() {
  const { person } = currentData;
  const github = person.socials.find((s) => s.label === 'GitHub');
  const linkedin = person.socials.find((s) => s.label === 'LinkedIn');
  const facebook = person.socials.find((s) => s.label === 'Facebook');

  return `
    <section id="top" class="hero-split min-h-screen flex flex-col">
      <!-- Desktop diagonal light panel -->
      <div class="hero-diagonal-panel hidden md:block" aria-hidden="true"></div>

      <!-- Integrated Hero Navigation Bar -->
      <div class="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 pt-6 sm:pt-8 flex items-center justify-between gap-4">
        <a
          href="#top"
          aria-label="${escapeHtml(person.name)} — Home"
          class="inline-flex items-center gap-2.5 transition-opacity hover:opacity-75 text-[#f3efea] md:text-[#111110]"
          style="text-decoration: none;"
        >
          ${icons.monogram}
        </a>

        <nav aria-label="Hero navigation" class="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-semibold">
          <a href="#about" class="text-[#e6e2dc] hover:text-white transition-colors" style="text-decoration: none;">About me</a>
          <a href="#skills" class="text-[#e6e2dc] hover:text-white transition-colors" style="text-decoration: none;">Skills</a>
          <a href="#projects" class="text-[#e6e2dc] hover:text-white transition-colors" style="text-decoration: none;">Portfolio</a>
          <a
            href="#contact"
            class="px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-[#f7f4ef] text-[#0b0b0a] hover:bg-[#e5a558] transition-colors"
            style="text-decoration: none;"
          >
            Contact me
          </a>
          <button
            type="button"
            data-theme-toggle
            aria-label="Toggle color theme"
            class="h-9 w-9 inline-flex items-center justify-center rounded-full border border-white/15 text-[#d6d2cc] hover:text-white hover:border-white/35 cursor-pointer transition-colors"
          >
            <span data-theme-icon></span>
          </button>
        </nav>

        <!-- Mobile top controls -->
        <div class="flex md:hidden items-center gap-2">
          <button
            type="button"
            data-theme-toggle
            aria-label="Toggle color theme"
            class="h-9 w-9 inline-flex items-center justify-center rounded-full border border-white/15 text-[#f3efea] cursor-pointer"
          >
            <span data-theme-icon></span>
          </button>
          <a
            href="#contact"
            class="px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#f3efea] text-[#0b0b0a]"
            style="text-decoration: none;"
          >
            Contact
          </a>
        </div>
      </div>

      <!-- Mobile Portrait Band -->
      <div class="md:hidden relative z-10 flex justify-center pt-4 bg-[#0b0b0b] hero-mobile-portrait-clip">
        <img
          src="${escapeHtml(person.portraitUrl)}"
          alt="Portrait of ${escapeHtml(person.name)}"
          class="w-72 max-w-[82vw] h-auto object-contain object-bottom select-none"
          fetchpriority="high"
        />
      </div>

      <!-- Main Split Content Area -->
      <div class="relative z-10 flex-1 w-full max-w-7xl mx-auto md:px-10 lg:px-14 grid md:grid-cols-12 items-center">
        <!-- Left Content Column -->
        <div class="md:col-span-6 px-6 py-12 md:px-0 md:py-16 bg-[#dcdad7] md:bg-transparent">
          <p class="hero-stagger text-xl sm:text-2xl font-bold text-[#141413] mb-3" style="--delay: 60ms;">
            ${escapeHtml(person.greeting)}
          </p>

          <h1 class="hero-stagger text-5xl sm:text-6xl lg:text-[4.4rem] font-extrabold tracking-tight leading-[1.04] text-[#090908] mb-3.5" style="--delay: 140ms;">
            ${escapeHtml(person.name)}
          </h1>

          <p class="hero-stagger text-sm sm:text-base font-semibold text-[#4e4b46] mb-9 max-w-md" style="--delay: 220ms;">
            ${escapeHtml(person.role)}
          </p>

          <!-- Tactile Square Social Icon Row -->
          <div class="hero-stagger flex flex-wrap items-center gap-3.5 mb-8" style="--delay: 300ms;">
            <a
              href="mailto:${escapeHtml(person.email)}"
              title="Email ${escapeHtml(person.email)}"
              aria-label="Send email"
              class="hero-social-tile"
            >
              ${icons.at}
            </a>
            ${
              github
                ? `<a href="${escapeHtml(github.url)}" target="_blank" rel="noopener noreferrer" title="GitHub" aria-label="GitHub" class="hero-social-tile">${icons.github}</a>`
                : ''
            }
            ${
              linkedin
                ? `<a href="${escapeHtml(linkedin.url)}" target="_blank" rel="noopener noreferrer" title="LinkedIn" aria-label="LinkedIn" class="hero-social-tile">${icons.linkedin}</a>`
                : ''
            }
            ${
              facebook
                ? `<a href="${escapeHtml(facebook.url)}" target="_blank" rel="noopener noreferrer" title="Facebook" aria-label="Facebook" class="hero-social-tile">${icons.facebook}</a>`
                : ''
            }
            <a
              href="${escapeHtml(person.resumeUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              title="Resume (PDF)"
              aria-label="Resume PDF"
              class="hero-social-tile"
            >
              ${icons.file}
            </a>
          </div>

          <p class="hero-stagger font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[#5e5b56]" style="--delay: 370ms;">
            Khulna University · CSE 3.1 · “${escapeHtml(person.motto)}”
          </p>
        </div>

        <!-- Right Portrait Column (Desktop) -->
        <div class="hidden md:flex md:col-span-6 h-full items-end justify-center lg:justify-end self-end">
          <img
            src="${escapeHtml(person.portraitUrl)}"
            alt="Portrait of ${escapeHtml(person.name)}"
            class="hero-stagger hero-portrait-img max-h-[82vh] w-auto object-contain object-bottom select-none"
            style="--delay: 180ms;"
            fetchpriority="high"
          />
        </div>
      </div>
    </section>
  `;
}

function renderAbout() {
  const { about } = currentData;
  return `
    <section id="about" class="max-w-5xl mx-auto px-6 py-20 md:py-28 hairline-t">
      <div class="reveal mb-12">
        <p class="font-mono-meta text-xs uppercase tracking-[0.16em] mb-3" style="color: var(--accent);">
          ${escapeHtml(about.eyebrow)}
        </p>
        <h2 class="font-serif-editorial text-3xl sm:text-4xl md:text-5xl leading-tight max-w-2xl">
          ${escapeHtml(about.heading)}
        </h2>
      </div>

      <div class="grid md:grid-cols-12 gap-10 md:gap-12 items-start">
        <div class="md:col-span-7 space-y-5 text-base leading-relaxed reveal" style="color: var(--text-secondary);">
          ${about.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
          ${renderAttachments(about.attachments, { large: true })}
        </div>

        <aside class="md:col-span-5 space-y-6 reveal" style="--reveal-delay: 100ms;">
          <div class="surface-card rounded-xl p-6">
            <dl class="divide-y" style="border-color: var(--border);">
              ${about.facts
                .map(
                  (fact, idx) => `
                  <div class="${idx === 0 ? 'pb-3.5' : idx === about.facts.length - 1 ? 'pt-3.5' : 'py-3.5'} flex flex-col gap-0.5"
                       style="${idx > 0 ? 'border-top: 1px solid var(--border);' : ''}">
                    <dt class="font-mono-meta text-[11px] uppercase tracking-wider" style="color: var(--text-muted);">
                      ${escapeHtml(fact.label)}
                    </dt>
                    <dd class="text-sm font-medium" style="color: var(--text);">
                      ${escapeHtml(fact.value)}
                    </dd>
                  </div>
                `
                )
                .join('')}
            </dl>
          </div>

          <div class="grid gap-3">
            ${about.principles
              .map(
                (item) => `
                <div class="px-4 py-3.5 rounded-lg border" style="border-color: var(--border);">
                  <h3 class="text-sm font-medium mb-1" style="color: var(--text);">${escapeHtml(item.title)}</h3>
                  <p class="text-xs leading-relaxed" style="color: var(--text-secondary);">${escapeHtml(item.detail)}</p>
                </div>
              `
              )
              .join('')}
          </div>
        </aside>
      </div>
    </section>
  `;
}

function renderProjectCard(project, index) {
  return `
    <article
      class="surface-card surface-card-interactive rounded-xl p-6 flex flex-col justify-between gap-5 reveal"
      data-project-category="${escapeHtml(project.category)}"
      style="--reveal-delay: ${(index % 3) * 65}ms;"
    >
      <div>
        <div class="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 class="text-xl font-bold tracking-tight" style="color: var(--text);">
              ${escapeHtml(project.title)}
            </h3>
            <p class="text-xs font-medium mt-0.5" style="color: var(--text-muted);">
              ${escapeHtml(project.subtitle)}
            </p>
          </div>
          <span
            class="shrink-0 font-mono-meta text-[11px] px-2.5 py-1 rounded-full border"
            style="border-color: var(--accent-border); background-color: var(--accent-soft); color: var(--accent);"
          >
            ${escapeHtml(project.status)}
          </span>
        </div>

        <p class="text-sm leading-relaxed mb-4" style="color: var(--text-secondary);">
          ${escapeHtml(project.summary)}
        </p>

        <ul class="space-y-1.5 text-xs leading-relaxed mb-5" style="color: var(--text-muted);">
          ${project.highlights
            .map(
              (h) => `
              <li class="flex gap-2">
                <span style="color: var(--accent);" aria-hidden="true">—</span>
                <span>${escapeHtml(h)}</span>
              </li>
            `
            )
            .join('')}
        </ul>
        ${renderAttachments(project.attachments)}
      </div>

      <div class="space-y-4 pt-4 hairline-t">
        <div class="flex flex-wrap gap-1.5">
          ${project.stack
            .map(
              (tech) => `
              <span class="font-mono-meta text-[11px] px-2 py-0.5 rounded border"
                    style="border-color: var(--border); color: var(--text-secondary);">
                ${escapeHtml(tech)}
              </span>
            `
            )
            .join('')}
        </div>

        <div class="flex items-center gap-5 text-xs font-medium">
          ${
            project.repo
              ? `<a href="${escapeHtml(project.repo)}" target="_blank" rel="noopener noreferrer" class="editorial-link">
                  Source Code ${icons.arrowUpRight}
                </a>`
              : ''
          }
          ${
            project.demo
              ? `<a href="${escapeHtml(project.demo)}" target="_blank" rel="noopener noreferrer" class="editorial-link">
                  Live Demo ${icons.arrowUpRight}
                </a>`
              : ''
          }
        </div>
      </div>
    </article>
  `;
}

function renderProjects() {
  const { projects } = currentData;
  return `
    <section id="projects" class="max-w-5xl mx-auto px-6 py-20 md:py-28 hairline-t">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 reveal">
        <div>
          <p class="font-mono-meta text-xs uppercase tracking-[0.16em] mb-3" style="color: var(--accent);">
            ${escapeHtml(projects.eyebrow)}
          </p>
          <h2 class="font-serif-editorial text-3xl sm:text-4xl md:text-5xl leading-tight mb-3">
            ${escapeHtml(projects.heading)}
          </h2>
          <p class="text-sm sm:text-base max-w-xl" style="color: var(--text-secondary);">
            ${escapeHtml(projects.subheading)}
          </p>
        </div>

        <div class="flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
          ${projects.filters
            .map(
              (filter, i) => `
              <button
                type="button"
                data-filter="${escapeHtml(filter)}"
                aria-pressed="${i === 0 ? 'true' : 'false'}"
                class="filter-btn px-3.5 py-1.5 rounded-full text-xs font-mono-meta border cursor-pointer transition-colors"
                style="${
                  i === 0
                    ? 'border-color: var(--accent); background-color: var(--accent-soft); color: var(--accent);'
                    : 'border-color: var(--border); color: var(--text-secondary); background-color: transparent;'
                }"
              >
                ${escapeHtml(filter)}
              </button>
            `
            )
            .join('')}
        </div>
      </div>

      <div id="projects-grid" class="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        ${projects.items.map((project, index) => renderProjectCard(project, index)).join('')}
      </div>
    </section>
  `;
}

function renderExperience() {
  const { experience } = currentData;
  return `
    <section id="experience" class="max-w-5xl mx-auto px-6 py-20 md:py-28 hairline-t">
      <div class="reveal mb-12">
        <p class="font-mono-meta text-xs uppercase tracking-[0.16em] mb-3" style="color: var(--accent);">
          ${escapeHtml(experience.eyebrow)}
        </p>
        <h2 class="font-serif-editorial text-3xl sm:text-4xl md:text-5xl leading-tight">
          ${escapeHtml(experience.heading)}
        </h2>
      </div>

      <div class="divide-y" style="border-color: var(--border);">
        ${experience.items
          .map(
            (item, idx) => `
            <article class="py-7 first:pt-0 grid md:grid-cols-12 gap-3 md:gap-8 reveal"
                     style="${idx > 0 ? 'border-top: 1px solid var(--border);' : ''} --reveal-delay: ${(idx % 3) * 50}ms;">
              <div class="md:col-span-4 space-y-1">
                <p class="font-mono-meta text-xs" style="color: var(--accent);">${escapeHtml(item.period)}</p>
                <p class="font-mono-meta text-[11px] uppercase tracking-wider" style="color: var(--text-muted);">
                  ${escapeHtml(item.type)} · ${escapeHtml(item.location)}
                </p>
              </div>
              <div class="md:col-span-8">
                <h3 class="text-base sm:text-lg font-bold" style="color: var(--text);">
                  ${escapeHtml(item.title)}
                </h3>
                <p class="text-sm font-semibold mb-2.5" style="color: var(--text-secondary);">
                  ${escapeHtml(item.organization)}
                </p>
                <p class="text-sm leading-relaxed mb-3.5" style="color: var(--text-secondary);">
                  ${escapeHtml(item.description)}
                </p>
                <div class="flex flex-wrap gap-1.5">
                  ${item.tags
                    .map(
                      (tag) => `
                      <span class="font-mono-meta text-[11px] px-2 py-0.5 rounded border"
                            style="border-color: var(--border); color: var(--text-muted);">
                        ${escapeHtml(tag)}
                      </span>
                    `
                    )
                    .join('')}
                </div>
                ${renderAttachments(item.attachments)}
              </div>
            </article>
          `
          )
          .join('')}
      </div>
    </section>
  `;
}

function renderSkills() {
  const { skills } = currentData;
  return `
    <section id="skills" class="max-w-5xl mx-auto px-6 py-20 md:py-28 hairline-t">
      <div class="reveal mb-12">
        <p class="font-mono-meta text-xs uppercase tracking-[0.16em] mb-3" style="color: var(--accent);">
          ${escapeHtml(skills.eyebrow)}
        </p>
        <h2 class="font-serif-editorial text-3xl sm:text-4xl md:text-5xl leading-tight mb-3">
          ${escapeHtml(skills.heading)}
        </h2>
        <p class="text-sm sm:text-base max-w-xl" style="color: var(--text-secondary);">
          ${escapeHtml(skills.subheading)}
        </p>
      </div>

      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        ${skills.groups
          .map(
            (group, idx) => `
            <div class="surface-card rounded-xl p-6 reveal" style="--reveal-delay: ${(idx % 3) * 60}ms;">
              <div class="mb-4">
                <h3 class="text-base font-bold" style="color: var(--text);">${escapeHtml(group.title)}</h3>
                <p class="font-mono-meta text-[11px] font-semibold mt-0.5" style="color: var(--accent);">
                  ${escapeHtml(group.context)}
                </p>
              </div>
              <ul class="flex flex-wrap gap-2">
                ${group.items
                  .map(
                    (skill) => `
                    <li class="text-xs font-medium px-2.5 py-1 rounded-md border"
                        style="border-color: var(--border); color: var(--text);">
                      ${escapeHtml(skill)}
                    </li>
                  `
                  )
                  .join('')}
              </ul>
            </div>
          `
          )
          .join('')}
      </div>
      ${renderAttachments(skills.attachments, { large: true })}
    </section>
  `;
}

function renderAchievements() {
  const { achievements } = currentData;
  return `
    <section id="achievements" class="max-w-5xl mx-auto px-6 py-20 md:py-28 hairline-t">
      <div class="reveal mb-12">
        <p class="font-mono-meta text-xs uppercase tracking-[0.16em] mb-3" style="color: var(--accent);">
          ${escapeHtml(achievements.eyebrow)}
        </p>
        <h2 class="font-serif-editorial text-3xl sm:text-4xl md:text-5xl leading-tight">
          ${escapeHtml(achievements.heading)}
        </h2>
      </div>

      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        ${achievements.items
          .map(
            (item, idx) => `
            <article class="surface-card surface-card-interactive rounded-xl p-6 flex flex-col justify-between gap-4 reveal"
                     style="--reveal-delay: ${(idx % 3) * 60}ms;">
              <div>
                <span class="inline-block font-mono-meta text-[11px] uppercase tracking-wider mb-3"
                      style="color: var(--accent);">
                  ${escapeHtml(item.tag)}
                </span>
                <h3 class="text-base font-bold mb-1" style="color: var(--text);">
                  ${escapeHtml(item.title)}
                </h3>
                <p class="font-mono-meta text-[11px] mb-3" style="color: var(--text-muted);">
                  ${escapeHtml(item.meta)}
                </p>
                <p class="text-sm leading-relaxed" style="color: var(--text-secondary);">
                  ${escapeHtml(item.description)}
                </p>
                ${renderAttachments(item.attachments)}
              </div>
              ${
                item.link
                  ? `<div class="pt-3 hairline-t text-xs font-medium">
                      <a href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer" class="editorial-link">
                        ${escapeHtml(item.linkLabel || 'Explore')} ${icons.arrowUpRight}
                      </a>
                    </div>`
                  : ''
              }
            </article>
          `
          )
          .join('')}
      </div>
    </section>
  `;
}

function renderCustomSections() {
  const sections = Array.isArray(currentData.customSections) ? currentData.customSections : [];
  if (!sections.length) return '';

  return sections
    .map((sec) => {
      const items = Array.isArray(sec.items) ? sec.items : [];
      const layout = sec.layout || 'cards';

      let body = '';
      if (layout === 'list') {
        body = `
          <div class="divide-y" style="border-color: var(--border);">
            ${items
              .map(
                (item, idx) => `
                <article class="py-7 first:pt-0 grid md:grid-cols-12 gap-3 md:gap-8 reveal"
                         style="${idx > 0 ? 'border-top: 1px solid var(--border);' : ''} --reveal-delay: ${(idx % 3) * 50}ms;">
                  <div class="md:col-span-4 space-y-1">
                    ${item.tag ? `<p class="font-mono-meta text-xs" style="color: var(--accent);">${escapeHtml(item.tag)}</p>` : ''}
                    ${item.meta ? `<p class="font-mono-meta text-[11px] uppercase tracking-wider" style="color: var(--text-muted);">${escapeHtml(item.meta)}</p>` : ''}
                  </div>
                  <div class="md:col-span-8">
                    ${item.title ? `<h3 class="text-base sm:text-lg font-semibold mb-2" style="color: var(--text);">${escapeHtml(item.title)}</h3>` : ''}
                    ${item.description ? `<p class="text-sm leading-relaxed whitespace-pre-line" style="color: var(--text-secondary);">${escapeHtml(item.description)}</p>` : ''}
                    ${renderAttachments(item.attachments, { large: true })}
                    ${
                      item.link
                        ? `<div class="mt-3 text-xs font-medium"><a href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer" class="editorial-link">${escapeHtml(item.linkLabel || 'Explore')} ${icons.arrowUpRight}</a></div>`
                        : ''
                    }
                  </div>
                </article>
              `
              )
              .join('')}
          </div>
        `;
      } else if (layout === 'prose') {
        body = `
          <div class="space-y-8 max-w-3xl">
            ${items
              .map(
                (item, idx) => `
                <article class="surface-card rounded-xl p-6 sm:p-8 reveal" style="--reveal-delay: ${(idx % 3) * 60}ms;">
                  ${item.tag ? `<p class="font-mono-meta text-[11px] uppercase tracking-wider mb-2" style="color: var(--accent);">${escapeHtml(item.tag)}</p>` : ''}
                  ${item.title ? `<h3 class="font-serif-editorial text-2xl sm:text-3xl mb-1" style="color: var(--text);">${escapeHtml(item.title)}</h3>` : ''}
                  ${item.meta ? `<p class="font-mono-meta text-[11px] mb-4" style="color: var(--text-muted);">${escapeHtml(item.meta)}</p>` : ''}
                  ${item.description ? `<p class="text-sm sm:text-base leading-relaxed whitespace-pre-line" style="color: var(--text-secondary);">${escapeHtml(item.description)}</p>` : ''}
                  ${renderAttachments(item.attachments, { large: true })}
                  ${
                    item.link
                      ? `<div class="pt-4 mt-4 hairline-t text-xs font-medium"><a href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer" class="editorial-link">${escapeHtml(item.linkLabel || 'Read more')} ${icons.arrowUpRight}</a></div>`
                      : ''
                  }
                </article>
              `
              )
              .join('')}
          </div>
        `;
      } else {
        body = `
          <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            ${items
              .map(
                (item, idx) => `
                <article class="surface-card surface-card-interactive rounded-xl p-6 flex flex-col justify-between gap-4 reveal"
                         style="--reveal-delay: ${(idx % 3) * 60}ms;">
                  <div>
                    ${item.tag ? `<span class="inline-block font-mono-meta text-[11px] uppercase tracking-wider mb-2.5" style="color: var(--accent);">${escapeHtml(item.tag)}</span>` : ''}
                    ${item.title ? `<h3 class="text-base font-semibold mb-1" style="color: var(--text);">${escapeHtml(item.title)}</h3>` : ''}
                    ${item.meta ? `<p class="font-mono-meta text-[11px] mb-3" style="color: var(--text-muted);">${escapeHtml(item.meta)}</p>` : ''}
                    ${item.description ? `<p class="text-sm leading-relaxed whitespace-pre-line" style="color: var(--text-secondary);">${escapeHtml(item.description)}</p>` : ''}
                    ${renderAttachments(item.attachments)}
                  </div>
                  ${
                    item.link
                      ? `<div class="pt-3 hairline-t text-xs font-medium"><a href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer" class="editorial-link">${escapeHtml(item.linkLabel || 'Explore')} ${icons.arrowUpRight}</a></div>`
                      : ''
                  }
                </article>
              `
              )
              .join('')}
          </div>
        `;
      }

      return `
        <section id="${escapeHtml(sec.id || 'custom-section')}" class="max-w-5xl mx-auto px-6 py-20 md:py-28 hairline-t">
          <div class="reveal mb-12">
            ${sec.eyebrow ? `<p class="font-mono-meta text-xs uppercase tracking-[0.16em] mb-3" style="color: var(--accent);">${escapeHtml(sec.eyebrow)}</p>` : ''}
            <h2 class="font-serif-editorial text-3xl sm:text-4xl md:text-5xl leading-tight mb-3">
              ${escapeHtml(sec.heading || 'Custom Section')}
            </h2>
            ${sec.subheading ? `<p class="text-sm sm:text-base max-w-xl" style="color: var(--text-secondary);">${escapeHtml(sec.subheading)}</p>` : ''}
            ${renderAttachments(sec.attachments, { large: true })}
          </div>
          ${body}
        </section>
      `;
    })
    .join('');
}

function renderContact() {
  const { contact, person } = currentData;
  return `
    <section id="contact" class="max-w-5xl mx-auto px-6 py-20 md:py-28 hairline-t">
      <div class="surface-card rounded-2xl p-8 sm:p-12 reveal">
        <p class="font-mono-meta text-xs uppercase tracking-[0.16em] mb-3" style="color: var(--accent);">
          ${escapeHtml(contact.eyebrow)}
        </p>
        <h2 class="font-serif-editorial text-4xl sm:text-5xl leading-tight mb-4 max-w-2xl">
          ${escapeHtml(contact.heading)}
        </h2>
        <p class="text-sm sm:text-base leading-relaxed max-w-xl mb-8" style="color: var(--text-secondary);">
          ${escapeHtml(contact.subheading)}
        </p>

        <div class="flex flex-wrap items-center gap-3 mb-8">
          <button
            type="button"
            id="copy-email-btn"
            data-email="${escapeHtml(person.email)}"
            class="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-opacity hover:opacity-90"
            style="background-color: var(--accent); color: #121210;"
          >
            <span data-copy-icon>${icons.copy}</span>
            <span data-copy-label>Copy ${escapeHtml(person.email)}</span>
          </button>

          <a
            href="mailto:${escapeHtml(person.email)}"
            class="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium border transition-colors"
            style="border-color: var(--border-strong); color: var(--text); text-decoration: none;"
          >
            ${icons.mail}
            Open Mail App
          </a>

          <a
            href="${escapeHtml(person.resumeUrl)}"
            download="Somajit-Deb-Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium border transition-colors"
            style="border-color: var(--border); color: var(--text-secondary); text-decoration: none;"
          >
            ${icons.file}
            Download Resume
          </a>
        </div>

        <p id="copy-status" class="sr-only" aria-live="polite"></p>

        <div class="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-6 hairline-t text-xs font-mono-meta">
          ${person.socials
            .map(
              (s) => `
              <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" class="editorial-link text-xs">
                ${escapeHtml(s.label)} ${icons.arrowUpRight}
              </a>
            `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;
}

function renderFooter() {
  const { person } = currentData;
  const year = new Date().getFullYear();
  return `
    <footer class="max-w-5xl mx-auto px-6 py-10 hairline-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono-meta"
            style="color: var(--text-muted);">
      <p>© ${year} ${escapeHtml(person.name)}. Crafted in ${escapeHtml(person.location)}.</p>
      <a href="#top" class="editorial-link text-xs">Back to top ↑</a>
    </footer>
  `;
}

function initThemeToggle() {
  const buttons = document.querySelectorAll('[data-theme-toggle]');
  if (!buttons.length) return;

  const syncIcons = () => {
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    buttons.forEach((btn) => {
      const iconSlot = btn.querySelector('[data-theme-icon]');
      if (iconSlot) iconSlot.innerHTML = isDark ? icons.sun : icons.moon;
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    });
  };

  syncIcons();
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem('sd-theme', next);
      } catch {
        // Ignore storage restrictions
      }
      syncIcons();
    });
  });
}

function initStickyHeader() {
  const stickyHeader = document.getElementById('sticky-header');
  const hero = document.getElementById('top');
  if (!stickyHeader || !hero || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      stickyHeader.classList.toggle('is-shown', !entry.isIntersecting);
    },
    { threshold: 0.12 }
  );
  observer.observe(hero);
}

function initMobileMenu() {
  const toggle = document.getElementById('mobile-menu-toggle');
  const menu = document.getElementById('mobile-nav');
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    menu.classList.toggle('hidden', !open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.innerHTML = open ? icons.close : icons.menu;
  };

  toggle.addEventListener('click', () => {
    setOpen(menu.classList.contains('hidden'));
  });

  menu.querySelectorAll('[data-mobile-link]').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });
}

function initProjectFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('#projects-grid [data-project-category]');
  if (!buttons.length || !cards.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.getAttribute('data-filter');

      buttons.forEach((b) => {
        const active = b === btn;
        b.setAttribute('aria-pressed', String(active));
        b.style.borderColor = active ? 'var(--accent)' : 'var(--border)';
        b.style.backgroundColor = active ? 'var(--accent-soft)' : 'transparent';
        b.style.color = active ? 'var(--accent)' : 'var(--text-secondary)';
      });

      cards.forEach((card) => {
        const matches = selected === 'All' || card.getAttribute('data-project-category') === selected;
        card.classList.toggle('hidden', !matches);
        if (matches) card.classList.add('is-visible');
      });
    });
  });
}

function initCopyEmail() {
  const btn = document.getElementById('copy-email-btn');
  const status = document.getElementById('copy-status');
  if (!btn) return;

  const iconSlot = btn.querySelector('[data-copy-icon]');
  const labelSlot = btn.querySelector('[data-copy-label]');
  const email = btn.getAttribute('data-email') || '';
  let resetTimer = null;

  btn.addEventListener('click', async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch {
      const input = document.createElement('input');
      input.value = email;
      document.body.appendChild(input);
      input.select();
      copied = document.execCommand('copy');
      input.remove();
    }

    if (copied && iconSlot && labelSlot) {
      iconSlot.innerHTML = icons.check;
      labelSlot.textContent = 'Email copied!';
      if (status) status.textContent = `${email} copied to clipboard.`;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        iconSlot.innerHTML = icons.copy;
        labelSlot.textContent = `Copy ${email}`;
      }, 2200);
    }
  });
}

function initScrollRevealAndNav() {
  const revealEls = document.querySelectorAll('.reveal');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // Active nav highlighting
  const navLinks = document.querySelectorAll('[data-nav-id]');
  const sections = getNavItems()
    .map((item) => document.getElementById(item.id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.setAttribute('data-active', String(link.getAttribute('data-nav-id') === id));
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((section) => navObserver.observe(section));
  }
}

function initLightbox() {
  document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-lightbox-src');
      const caption = btn.getAttribute('data-lightbox-caption') || '';
      if (!src) return;

      document.getElementById('sd-lightbox')?.remove();
      const overlay = document.createElement('div');
      overlay.id = 'sd-lightbox';
      overlay.className = 'lightbox-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.innerHTML = `
        <button type="button" class="lightbox-close" aria-label="Close image">✕</button>
        <figure class="lightbox-figure">
          <img src="${escapeHtml(src)}" alt="${escapeHtml(caption || 'Preview')}" class="lightbox-img" />
          ${caption ? `<figcaption class="lightbox-caption">${escapeHtml(caption)}</figcaption>` : ''}
        </figure>
      `;

      const close = () => {
        overlay.remove();
        window.removeEventListener('keydown', onKey);
      };
      const onKey = (e) => {
        if (e.key === 'Escape') close();
      };
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay || e.target.closest('.lightbox-close')) close();
      });
      window.addEventListener('keydown', onKey);
      document.body.appendChild(overlay);
    });
  });
}

function renderApp({ immediateReveal = false } = {}) {
  document.title = currentData.meta.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && currentData.meta?.description) {
    metaDesc.setAttribute('content', currentData.meta.description);
  }

  const app = document.getElementById('app');
  if (!app) return;

  app.innerHTML = `
    ${renderHeader()}
    <main id="main-content">
      ${renderHero()}
      ${renderAbout()}
      ${renderProjects()}
      ${renderExperience()}
      ${renderSkills()}
      ${renderAchievements()}
      ${renderCustomSections()}
      ${renderContact()}
    </main>
    ${renderFooter()}
  `;

  if (immediateReveal || cmsActive) {
    document.querySelectorAll('.reveal, .hero-stagger').forEach((el) => {
      el.classList.add('is-visible');
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }

  initThemeToggle();
  initStickyHeader();
  initMobileMenu();
  initProjectFilters();
  initCopyEmail();
  initScrollRevealAndNav();
  initLightbox();
}

async function launchCms() {
  cmsActive = true;
  if (window.location.hash !== '#admin') {
    history.replaceState(null, '', '#admin');
  }
  const { openCmsEditor } = await import('./cms/editor.js');
  openCmsEditor({
    getData: () => currentData,
    getPublishedData: () => publishedData,
    onUpdate: (nextData) => {
      currentData = nextData;
      renderApp({ immediateReveal: true });
    },
    onClose: () => {
      cmsActive = false;
    },
  });
}

async function bootstrap() {
  // 1. Render immediately with bundled fallback (zero blank screen)
  renderApp();

  // 2. Hydrate live published content from /content.json
  try {
    const res = await fetch('/content.json', { cache: 'no-store' });
    if (res.ok) {
      const live = await res.json();
      if (live?.person && live?.projects) {
        publishedData = live;
        currentData = structuredClone(live);
        renderApp();
      }
    }
  } catch {
    // Keep bundled fallback if offline
  }

  // 3. Apply local CMS draft if present when opening admin
  const wantsAdmin =
    window.location.hash === '#admin' ||
    new URLSearchParams(window.location.search).get('admin') === '1';

  if (wantsAdmin) {
    try {
      const savedDraft = localStorage.getItem('sd-cms-draft');
      if (savedDraft) {
        currentData = JSON.parse(savedDraft);
        renderApp({ immediateReveal: true });
      }
    } catch {
      // Ignore invalid draft
    }
    launchCms();
  }

  // 4. Listen for #admin hash or Ctrl+Shift+E shortcut
  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#admin') launchCms();
  });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
      e.preventDefault();
      launchCms();
    }
  });
}

bootstrap();
