import { MaterialItem, MaterialsManifest } from '../types/materials';

export const DEFAULT_GITHUB_CONFIG = {
  owner: 'tanlichang666',
  repo: 'neck-rehab-hub',
  branch: 'gh-pages',
  manifestPath: 'materials/manifest.json',
};

const LOCAL_DRAFTS_KEY = 'neck_hub_local_material_drafts_v1';
const ADMIN_CONFIG_KEY = 'neck_hub_github_admin_cfg_v1';

export interface GitHubSyncConfig {
  owner: string;
  repo: string;
  branch: string;
  token: string;
}

export const EMPTY_MANIFEST: MaterialsManifest = {
  version: 1,
  updatedAt: new Date().toISOString(),
  projectTitle: '颈享安康 · 颈椎健康大创课题资料库',
  announcement: '欢迎浏览课题组答辩 PPT、临床量表参考、科普海报与后续研究资料。',
  items: [],
};

export function loadSavedAdminConfig(): GitHubSyncConfig {
  try {
    const raw = localStorage.getItem(ADMIN_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GitHubSyncConfig>;
      return {
        owner: parsed.owner || DEFAULT_GITHUB_CONFIG.owner,
        repo: parsed.repo || DEFAULT_GITHUB_CONFIG.repo,
        branch: parsed.branch || DEFAULT_GITHUB_CONFIG.branch,
        token: parsed.token || '',
      };
    }
  } catch {
    // ignore
  }
  return {
    owner: DEFAULT_GITHUB_CONFIG.owner,
    repo: DEFAULT_GITHUB_CONFIG.repo,
    branch: DEFAULT_GITHUB_CONFIG.branch,
    token: '',
  };
}

export function saveAdminConfig(cfg: GitHubSyncConfig): void {
  try {
    localStorage.setItem(ADMIN_CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function loadLocalDraftItems(): MaterialItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_DRAFTS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as MaterialItem[];
  } catch {
    return [];
  }
}

export function saveLocalDraftItems(items: MaterialItem[]): void {
  try {
    localStorage.setItem(LOCAL_DRAFTS_KEY, JSON.stringify(items));
  } catch {
    // ignore quota error
  }
}

/**
 * Fetch manifest for public frontend visitors (zero login required).
 * Reads same-origin ./materials/manifest.json with cache busting, merging any local preview drafts on this device.
 */
export async function fetchPublicManifest(): Promise<MaterialsManifest> {
  let remote: MaterialsManifest = { ...EMPTY_MANIFEST };
  try {
    const res = await fetch(`./materials/manifest.json?t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      remote = (await res.json()) as MaterialsManifest;
    }
  } catch {
    // fallback to empty manifest
  }

  const drafts = loadLocalDraftItems();
  const mergedItems = [...drafts, ...(remote.items || [])];
  // Sort: pinned first, then newest uploadedAt
  mergedItems.sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
    return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
  });

  return {
    ...remote,
    items: mergedItems,
  };
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  return arrayBufferToBase64(bytes.buffer);
}

function base64ToUtf8(b64: string): string {
  const clean = b64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function sanitizeFileName(original: string): string {
  const extIdx = original.lastIndexOf('.');
  const base = extIdx > 0 ? original.slice(0, extIdx) : original;
  const ext = extIdx > 0 ? original.slice(extIdx).toLowerCase() : '';
  const safeBase = base
    .replace(/[^\w\u4e00-\u9fa5-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48) || 'material';
  return `${Date.now()}-${safeBase}${ext}`;
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function resolveAssetUrl(raw?: string): string {
  if (!raw) return '';
  if (raw.startsWith('http') || raw.startsWith('data:')) return raw;
  const cleanRel = raw.replace(/^\.?\//, '');
  return `./${cleanRel}`;
}

export function resolvePublicFileUrl(item: MaterialItem): string {
  if (item.sourceType === 'wechat_channel') {
    return item.articleUrl || '';
  }
  if (item.sourceType === 'link' || item.url.startsWith('http') || item.url.startsWith('data:')) {
    return item.url;
  }
  const cleanRel = item.url.replace(/^\.?\//, '');
  return `./${cleanRel}`;
}

/**
 * Client-side lightweight image compressor for video covers & QR codes (keeps uploads fast & <80KB)
 */
export async function compressImageFile(file: File, maxDim = 720, quality = 0.82): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') return file;
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const base = file.name.replace(/\.[^.]+$/, '');
          const ext = blob.type === 'image/webp' ? '.webp' : '.jpg';
          resolve(new File([blob], `${base}${ext}`, { type: blob.type }));
        },
        'image/webp',
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

export function resolveAbsoluteUrlForOfficeViewer(item: MaterialItem): string | null {
  const lower = (item.fileName || item.url).toLowerCase();
  const isOffice =
    lower.endsWith('.pptx') ||
    lower.endsWith('.ppt') ||
    lower.endsWith('.docx') ||
    lower.endsWith('.doc') ||
    lower.endsWith('.xlsx') ||
    lower.endsWith('.xls');
  if (!isOffice || item.localOnly || item.url.startsWith('data:')) return null;

  let absUrl = item.url;
  if (!absUrl.startsWith('http')) {
    const cleanRel = absUrl.replace(/^\.?\//, '');
    if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
      const basePath = window.location.pathname.replace(/\/[^/]*$/, '/');
      absUrl = `${window.location.origin}${basePath}${cleanRel}`;
    } else {
      return null;
    }
  }
  if (absUrl.includes('localhost') || absUrl.includes('127.0.0.1')) return null;
  return `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(absUrl)}`;
}

/**
 * GitHub Contents API helpers for Team Upload Console
 */
async function ghFetch(cfg: GitHubSyncConfig, apiPath: string, init: RequestInit = {}) {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(init.headers as Record<string, string>),
  };
  if (cfg.token.trim()) {
    headers.Authorization = `Bearer ${cfg.token.trim()}`;
  }
  const res = await fetch(`https://api.github.com${apiPath}`, {
    ...init,
    headers,
  });
  return res;
}

export async function verifyGitHubToken(
  cfg: GitHubSyncConfig
): Promise<{ ok: boolean; message: string; login?: string }> {
  if (!cfg.token.trim()) {
    return { ok: false, message: '请先填入 GitHub Personal Access Token' };
  }
  try {
    const repoRes = await ghFetch(cfg, `/repos/${cfg.owner}/${cfg.repo}`);
    if (!repoRes.ok) {
      return {
        ok: false,
        message: `无法访问仓库 ${cfg.owner}/${cfg.repo}（HTTP ${repoRes.status}），请检查 Token 权限与仓库名`,
      };
    }
    const repoJson = (await repoRes.json()) as { permissions?: { push?: boolean } };
    if (repoJson.permissions && repoJson.permissions.push === false) {
      return { ok: false, message: '该 Token 缺少写入（Contents: Read and write）权限' };
    }
    return { ok: true, message: `已成功连接仓库 ${cfg.owner}/${cfg.repo}（分支 ${cfg.branch}），可直接云端上传发布！` };
  } catch (err) {
    return {
      ok: false,
      message: `网络连接失败：${err instanceof Error ? err.message : '请检查网络后重试'}`,
    };
  }
}

export async function fetchManifestFromGitHub(
  cfg: GitHubSyncConfig
): Promise<{ manifest: MaterialsManifest; sha: string | null }> {
  const res = await ghFetch(
    cfg,
    `/repos/${cfg.owner}/${cfg.repo}/contents/${DEFAULT_GITHUB_CONFIG.manifestPath}?ref=${encodeURIComponent(
      cfg.branch
    )}&_t=${Date.now()}`
  );
  if (res.status === 404) {
    return { manifest: { ...EMPTY_MANIFEST }, sha: null };
  }
  if (!res.ok) {
    throw new Error(`读取云端目录失败（HTTP ${res.status}）`);
  }
  const data = (await res.json()) as { content: string; sha: string };
  const parsed = JSON.parse(base64ToUtf8(data.content)) as MaterialsManifest;
  return { manifest: parsed, sha: data.sha };
}

export async function saveManifestToGitHub(
  cfg: GitHubSyncConfig,
  manifest: MaterialsManifest,
  sha: string | null,
  commitMessage: string
): Promise<string> {
  const body: Record<string, unknown> = {
    message: commitMessage,
    content: utf8ToBase64(JSON.stringify(manifest, null, 2)),
    branch: cfg.branch,
  };
  if (sha) body.sha = sha;

  const res = await ghFetch(
    cfg,
    `/repos/${cfg.owner}/${cfg.repo}/contents/${DEFAULT_GITHUB_CONFIG.manifestPath}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`更新云端目录失败（HTTP ${res.status}）：${errText.slice(0, 160)}`);
  }
  const json = (await res.json()) as { content: { sha: string } };
  return json.content.sha;
}

export async function uploadBinaryFileToGitHub(
  cfg: GitHubSyncConfig,
  file: File
): Promise<{ repoPath: string; relativeUrl: string }> {
  if (file.size > 24 * 1024 * 1024) {
    throw new Error('单个文件超过 24 MB，建议上传到网盘/腾讯文档后使用下方“添加外链”发布');
  }
  const safeName = sanitizeFileName(file.name);
  const repoPath = `materials/files/${safeName}`;
  const buffer = await file.arrayBuffer();
  const base64Content = arrayBufferToBase64(buffer);

  const res = await ghFetch(
    cfg,
    `/repos/${cfg.owner}/${cfg.repo}/contents/${repoPath}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `upload(materials): ${file.name}`,
        content: base64Content,
        branch: cfg.branch,
      }),
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`上传文件失败（HTTP ${res.status}）：${errText.slice(0, 180)}`);
  }
  return { repoPath, relativeUrl: repoPath };
}

export async function deleteFileFromGitHub(
  cfg: GitHubSyncConfig,
  repoPath: string
): Promise<void> {
  const infoRes = await ghFetch(
    cfg,
    `/repos/${cfg.owner}/${cfg.repo}/contents/${repoPath}?ref=${encodeURIComponent(cfg.branch)}`
  );
  if (!infoRes.ok) return;
  const info = (await infoRes.json()) as { sha: string };

  await ghFetch(cfg, `/repos/${cfg.owner}/${cfg.repo}/contents/${repoPath}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: `delete(materials): ${repoPath}`,
      sha: info.sha,
      branch: cfg.branch,
    }),
  });
}
