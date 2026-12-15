/**
 * Direct GitHub Contents API Publisher (zero backend, works directly with GitHub Pages).
 * Commits public/content.json (and optional uploaded portrait/resume binaries) to the repo.
 */

const CONFIG_KEY = 'sd-cms-github-config';

export function loadGitHubConfig() {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        owner: parsed.owner || 'SOMAJIT2005',
        repo: parsed.repo || 'SOMAJIT2005.github.io',
        branch: parsed.branch || 'main',
        token: parsed.token || '',
      };
    }
  } catch {
    // Ignore storage errors
  }
  return {
    owner: 'SOMAJIT2005',
    repo: 'SOMAJIT2005.github.io',
    branch: 'main',
    token: '',
  };
}

export function saveGitHubConfig(config) {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage errors
  }
}

export function utf8ToBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function getFileSha({ owner, repo, branch, token, path }) {
  const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${path}?ref=${encodeURIComponent(branch)}`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
    },
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `GitHub read failed (${res.status}) for ${path}`);
  }
  const data = await res.json();
  return data.sha || null;
}

async function putFile({ owner, repo, branch, token, path, base64Content, message }) {
  const sha = await getFileSha({ owner, repo, branch, token, path });
  const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${path}`;
  const body = {
    message,
    content: base64Content,
    branch,
    ...(sha ? { sha } : {}),
  };

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `GitHub commit failed (${res.status}) for ${path}`);
  }
  return res.json();
}

function collectAttachmentUploads(node, stagedFiles, uploadsToRun) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) collectAttachmentUploads(item, stagedFiles, uploadsToRun);
    return;
  }
  if (node._uploadId && stagedFiles[node._uploadId]) {
    const staged = stagedFiles[node._uploadId];
    uploadsToRun.push({ attachment: node, staged });
    return;
  }
  for (const val of Object.values(node)) {
    if (val && typeof val === 'object') {
      collectAttachmentUploads(val, stagedFiles, uploadsToRun);
    }
  }
}

/**
 * Publishes portfolio JSON + any staged binary uploads (portrait / resume / section images & PDFs) to GitHub.
 */
export async function publishToGitHub({ config, content, pendingUploads = {}, onProgress }) {
  const owner = (config.owner || '').trim();
  const repo = (config.repo || '').trim();
  const branch = (config.branch || 'main').trim();
  const token = (config.token || '').trim();

  if (!owner || !repo || !token) {
    throw new Error('Enter your GitHub Owner, Repository, and Personal Access Token first.');
  }

  const publishedContent = structuredClone(content);
  const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');

  // 1. Upload new portrait if user replaced it via file picker
  if (pendingUploads.portraitBase64) {
    onProgress?.('Uploading new portrait photo...');
    await putFile({
      owner,
      repo,
      branch,
      token,
      path: 'public/portrait.jpg',
      base64Content: pendingUploads.portraitBase64,
      message: `cms: update portrait (${stamp})`,
    });
    publishedContent.person.portraitUrl = `/portrait.jpg?v=${Date.now()}`;
  }

  // 2. Upload custom resume PDF if user uploaded one manually
  if (pendingUploads.resumeBase64) {
    onProgress?.('Uploading custom resume PDF...');
    await putFile({
      owner,
      repo,
      branch,
      token,
      path: 'public/resume.pdf',
      base64Content: pendingUploads.resumeBase64,
      message: `cms: update custom resume (${stamp})`,
    });
    publishedContent.person.resumeUrl = '/resume.pdf';
    publishedContent.person.customResumePdf = true;
  }

  // 3. Upload any staged section images & PDFs still referenced in publishedContent
  const stagedFiles = pendingUploads.files || {};
  const uploadsToRun = [];
  collectAttachmentUploads(publishedContent, stagedFiles, uploadsToRun);

  for (let i = 0; i < uploadsToRun.length; i++) {
    const { attachment, staged } = uploadsToRun[i];
    onProgress?.(`Uploading file ${i + 1}/${uploadsToRun.length}: ${staged.fileName}...`);
    await putFile({
      owner,
      repo,
      branch,
      token,
      path: staged.repoPath,
      base64Content: staged.base64,
      message: `cms: upload ${staged.fileName} (${stamp})`,
    });
    attachment.url = staged.publicUrl;
    delete attachment._uploadId;
  }

  // 4. Commit public/content.json
  onProgress?.('Publishing content.json to GitHub...');
  const jsonText = JSON.stringify(publishedContent, null, 2) + '\n';
  await putFile({
    owner,
    repo,
    branch,
    token,
    path: 'public/content.json',
    base64Content: utf8ToBase64(jsonText),
    message: `cms: update portfolio content (${stamp})`,
  });

  return publishedContent;
}
