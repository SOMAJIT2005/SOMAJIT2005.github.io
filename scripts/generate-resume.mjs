import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const CONTENT_PATH = path.join(ROOT, 'public', 'content.json');
const OUTPUT_PDF = path.join(ROOT, 'public', 'resume.pdf');

const esc = (v) =>
  String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

function findBrowser() {
  const candidates =
    process.platform === 'win32'
      ? [
          'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        ]
      : [
          '/usr/bin/google-chrome',
          '/usr/bin/google-chrome-stable',
          '/usr/bin/chromium',
          '/usr/bin/chromium-browser',
          '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        ];

  for (const bin of candidates) {
    if (fs.existsSync(bin)) return bin;
  }
  return null;
}

function buildResumeHtml(data) {
  const { person, projects, experience, skills, achievements } = data;
  const educationItems = (experience?.items || []).filter(
    (e) => String(e.type || '').toLowerCase() === 'education'
  );
  const workItems = (experience?.items || []).filter(
    (e) => String(e.type || '').toLowerCase() !== 'education'
  );
  const topProjects = (projects?.items || []).slice(0, 6);
  const topAchievements = (achievements?.items || []).slice(0, 5);

  const contactParts = [
    person.location ? `<span>${esc(person.location)}</span>` : '',
    person.email ? `<a href="mailto:${esc(person.email)}">${esc(person.email)}</a>` : '',
    `<a href="https://somajit2005.github.io">somajit2005.github.io</a>`,
    ...(person.socials || [])
      .filter((s) => ['GitHub', 'LinkedIn', 'Codeforces'].includes(s.label))
      .map((s) => `<a href="${esc(s.url)}">${esc(s.label)}: ${esc(s.handle)}</a>`),
  ].filter(Boolean);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${esc(person.name)} — Resume</title>
  <style>
    @page { size: A4; margin: 12mm 14mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
      color: #161614;
      font-size: 9pt;
      line-height: 1.36;
    }
    header {
      border-bottom: 1.5px solid #161614;
      padding-bottom: 7px;
      margin-bottom: 9px;
    }
    h1 { font-size: 19pt; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 2px; }
    .subtitle { font-size: 9.6pt; color: #4a4742; font-weight: 500; margin-bottom: 4px; }
    .contact { font-size: 8.3pt; color: #33312e; display: flex; flex-wrap: wrap; gap: 3px 10px; }
    .contact a { color: #161614; text-decoration: none; }
    section { margin-bottom: 9px; }
    h2 {
      font-size: 9pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #8a5014;
      border-bottom: 1px solid #d8d4cd;
      padding-bottom: 2px;
      margin-bottom: 5px;
    }
    .entry { margin-bottom: 5px; }
    .entry-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
    .entry-title { font-weight: 700; font-size: 9.2pt; }
    .entry-meta { font-size: 8.2pt; color: #57534d; white-space: nowrap; }
    .entry-sub { font-size: 8.5pt; color: #4a4742; margin-top: 1px; }
    ul { padding-left: 14px; margin-top: 2px; }
    li { margin-bottom: 1.5px; }
    .tag { font-weight: 400; font-size: 8pt; color: #57534d; }
    .skill-row { margin-bottom: 2px; }
    .skill-row strong { font-weight: 600; color: #161614; }
  </style>
</head>
<body>
  <header>
    <h1>${esc(person.name)}</h1>
    <div class="subtitle">${esc(person.role)}</div>
    <div class="contact">${contactParts.join('<span>•</span>')}</div>
  </header>

  ${
    educationItems.length
      ? `<section>
          <h2>Education</h2>
          ${educationItems
            .map(
              (item) => `
              <div class="entry">
                <div class="entry-head">
                  <span class="entry-title">${esc(item.organization)} — ${esc(item.title)}</span>
                  <span class="entry-meta">${esc(item.period)}</span>
                </div>
                <div class="entry-sub">${esc(item.description)}</div>
              </div>
            `
            )
            .join('')}
        </section>`
      : ''
  }

  ${
    topProjects.length
      ? `<section>
          <h2>Selected Projects</h2>
          ${topProjects
            .map(
              (p) => `
              <div class="entry">
                <div class="entry-head">
                  <span class="entry-title">${esc(p.title)} — ${esc(p.subtitle)} <span class="tag">(${esc(p.status)})</span></span>
                  <span class="entry-meta">${esc((p.stack || []).slice(0, 5).join(', '))}</span>
                </div>
                <ul>
                  <li>${esc(p.summary)}</li>
                  ${p.highlights?.[0] ? `<li>${esc(p.highlights[0])}</li>` : ''}
                </ul>
              </div>
            `
            )
            .join('')}
        </section>`
      : ''
  }

  ${
    workItems.length
      ? `<section>
          <h2>Experience &amp; Community</h2>
          ${workItems
            .map(
              (item) => `
              <div class="entry">
                <div class="entry-head">
                  <span class="entry-title">${esc(item.title)} — ${esc(item.organization)}</span>
                  <span class="entry-meta">${esc(item.period)}</span>
                </div>
                <div class="entry-sub">${esc(item.description)}</div>
              </div>
            `
            )
            .join('')}
        </section>`
      : ''
  }

  ${
    skills?.groups?.length
      ? `<section>
          <h2>Technical Skills</h2>
          ${skills.groups
            .map(
              (g) => `
              <div class="skill-row">
                <strong>${esc(g.title)}:</strong> ${esc((g.items || []).join(', '))}
              </div>
            `
            )
            .join('')}
        </section>`
      : ''
  }

  ${
    topAchievements.length
      ? `<section>
          <h2>Certifications, Competitive Programming &amp; Highlights</h2>
          <ul>
            ${topAchievements
              .map(
                (a) =>
                  `<li><strong>${esc(a.title)}</strong> (${esc(a.meta)}): ${esc(a.description)}</li>`
              )
              .join('')}
          </ul>
        </section>`
      : ''
  }
</body>
</html>`;
}

function main() {
  if (!fs.existsSync(CONTENT_PATH)) {
    console.warn('Skipping resume PDF generation: public/content.json not found.');
    return;
  }

  const data = JSON.parse(fs.readFileSync(CONTENT_PATH, 'utf8'));
  if (data?.person?.customResumePdf === true && fs.existsSync(OUTPUT_PDF)) {
    console.log('Keeping custom uploaded public/resume.pdf (customResumePdf=true).');
    return;
  }

  const browser = findBrowser();
  if (!browser) {
    console.warn('No headless Chrome/Edge binary found; skipping dynamic resume.pdf regeneration.');
    return;
  }

  const tmpHtml = path.join(os.tmpdir(), `somajit-resume-${Date.now()}.html`);
  fs.writeFileSync(tmpHtml, buildResumeHtml(data), 'utf8');

  try {
    const args = [
      '--headless',
      '--disable-gpu',
      '--no-pdf-header-footer',
      `--print-to-pdf=${OUTPUT_PDF}`,
      pathToFileURL(tmpHtml).href,
    ];
    if (process.platform !== 'win32') {
      args.unshift('--no-sandbox', '--disable-dev-shm-usage');
    }

    execFileSync(browser, args, { stdio: 'pipe', timeout: 30000 });
    const size = fs.statSync(OUTPUT_PDF).size;
    console.log(`Generated dynamic public/resume.pdf from public/content.json (${size} bytes).`);
  } finally {
    fs.rmSync(tmpHtml, { force: true });
  }
}

main();
