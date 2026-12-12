import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  CloudOff,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileUp,
  Flame,
  KeyRound,
  Link2,
  Pin,
  PinOff,
  RefreshCw,
  Save,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {
  MATERIAL_CATEGORIES,
  MaterialCategory,
  MaterialItem,
  MaterialsManifest,
} from './types/materials';
import {
  deleteFileFromGitHub,
  EMPTY_MANIFEST,
  fetchManifestFromGitHub,
  fetchPublicManifest,
  formatFileSize,
  GitHubSyncConfig,
  loadLocalDraftItems,
  loadSavedAdminConfig,
  resolvePublicFileUrl,
  saveAdminConfig,
  saveLocalDraftItems,
  saveManifestToGitHub,
  uploadBinaryFileToGitHub,
  verifyGitHubToken,
} from './utils/githubMaterials';

function inferCategoryFromFile(fileName: string): MaterialCategory {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.ppt') || lower.endsWith('.pptx') || lower.endsWith('.key')) return 'ppt';
  if (/\.(png|jpe?g|webp|gif|svg|psd)$/i.test(lower)) return 'poster';
  if (lower.endsWith('.pdf') || lower.endsWith('.doc') || lower.endsWith('.docx')) return 'clinical';
  if (/\.(mp4|mov|webm)$/i.test(lower)) return 'video_link';
  return 'other';
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });
}

export function AdminApp() {
  const [cfg, setCfg] = useState<GitHubSyncConfig>(() => loadSavedAdminConfig());
  const [showToken, setShowToken] = useState(false);
  const [showTokenGuide, setShowTokenGuide] = useState(false);
  const [cloudConnected, setCloudConnected] = useState(false);
  const [connStatus, setConnStatus] = useState<{ type: 'idle' | 'ok' | 'err'; text: string }>({
    type: 'idle',
    text: '',
  });
  const [verifying, setVerifying] = useState(false);

  // Remote & Local manifest state
  const [manifest, setManifest] = useState<MaterialsManifest>(EMPTY_MANIFEST);
  const [manifestSha, setManifestSha] = useState<string | null>(null);
  const [localDrafts, setLocalDrafts] = useState<MaterialItem[]>(() => loadLocalDraftItems());
  const [loadingList, setLoadingList] = useState(false);

  // Announcement editor
  const [projectTitle, setProjectTitle] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const [savingMeta, setSavingMeta] = useState(false);

  // Upload Form State
  const [uploadTab, setUploadTab] = useState<'file' | 'link'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MaterialCategory>('ppt');
  const [description, setDescription] = useState('');
  const [uploader, setUploader] = useState('颈享安康课题组');
  const [pinned, setPinned] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [actionBanner, setActionBanner] = useState<{
    type: 'ok' | 'err' | 'info';
    text: string;
  } | null>(null);

  const loadMaterialsList = useCallback(
    async (activeCfg: GitHubSyncConfig, useCloud: boolean) => {
      setLoadingList(true);
      try {
        if (useCloud && activeCfg.token.trim()) {
          const { manifest: remote, sha } = await fetchManifestFromGitHub(activeCfg);
          setManifest(remote);
          setManifestSha(sha);
          setProjectTitle(remote.projectTitle || EMPTY_MANIFEST.projectTitle);
          setAnnouncement(remote.announcement || EMPTY_MANIFEST.announcement);
        } else {
          const pub = await fetchPublicManifest();
          // Keep remote items separate from localDrafts for clean display
          const onlyRemote = pub.items.filter((i) => !i.localOnly);
          setManifest({ ...pub, items: onlyRemote });
          setProjectTitle(pub.projectTitle || EMPTY_MANIFEST.projectTitle);
          setAnnouncement(pub.announcement || EMPTY_MANIFEST.announcement);
        }
      } catch (err) {
        setActionBanner({
          type: 'err',
          text: err instanceof Error ? err.message : '加载目录失败',
        });
      } finally {
        setLoadingList(false);
      }
    },
    []
  );

  useEffect(() => {
    const init = async () => {
      if (cfg.token.trim()) {
        const res = await verifyGitHubToken(cfg);
        if (res.ok) {
          setCloudConnected(true);
          setConnStatus({ type: 'ok', text: res.message });
          await loadMaterialsList(cfg, true);
          return;
        }
      }
      await loadMaterialsList(cfg, false);
    };
    void init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleVerifyAndSave = async () => {
    setVerifying(true);
    setConnStatus({ type: 'idle', text: '' });
    saveAdminConfig(cfg);
    const res = await verifyGitHubToken(cfg);
    setVerifying(false);
    if (res.ok) {
      setCloudConnected(true);
      setConnStatus({ type: 'ok', text: res.message });
      await loadMaterialsList(cfg, true);
    } else {
      setCloudConnected(false);
      setConnStatus({ type: 'err', text: res.message });
    }
  };

  const handleFileChosen = (file: File | null) => {
    if (!file) return;
    setSelectedFile(file);
    if (!title.trim()) {
      const stripped = file.name.replace(/\.[^.]+$/, '');
      setTitle(stripped);
    }
    setCategory(inferCategoryFromFile(file.name));
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionBanner(null);

    if (!title.trim()) {
      setActionBanner({ type: 'err', text: '请填写资料标题（例如：大创中期答辩 PPT v2）' });
      return;
    }

    if (uploadTab === 'file' && !selectedFile) {
      setActionBanner({ type: 'err', text: '请先拖拽或选择要上传的本地文件（PPT / PDF / 图片等）' });
      return;
    }

    if (uploadTab === 'link') {
      const trimmedUrl = linkUrl.trim();
      if (!trimmedUrl || !/^https?:\/\//i.test(trimmedUrl)) {
        setActionBanner({ type: 'err', text: '请输入以 http:// 或 https:// 开头的完整资料链接' });
        return;
      }
    }

    setSubmitting(true);
    try {
      if (cloudConnected && cfg.token.trim()) {
        // ================= CLOUD GITHUB PUBLISH =================
        let newItem: MaterialItem;
        if (uploadTab === 'file' && selectedFile) {
          setActionBanner({
            type: 'info',
            text: `正在上传文件「${selectedFile.name}」（${formatFileSize(selectedFile.size)}）到云端仓库...`,
          });
          const uploaded = await uploadBinaryFileToGitHub(cfg, selectedFile);
          newItem = {
            id: `mat_${Date.now()}`,
            title: title.trim(),
            category,
            description: description.trim(),
            uploader: uploader.trim() || '颈享安康课题组',
            uploadedAt: new Date().toISOString(),
            pinned,
            sourceType: 'file',
            url: uploaded.relativeUrl,
            repoPath: uploaded.repoPath,
            fileName: selectedFile.name,
            fileSize: selectedFile.size,
            mimeType: selectedFile.type || undefined,
          };
        } else {
          newItem = {
            id: `mat_${Date.now()}`,
            title: title.trim(),
            category,
            description: description.trim(),
            uploader: uploader.trim() || '颈享安康课题组',
            uploadedAt: new Date().toISOString(),
            pinned,
            sourceType: 'link',
            url: linkUrl.trim(),
          };
        }

        setActionBanner({ type: 'info', text: '正在更新前端资料目录 manifest.json...' });
        // Always fetch latest manifest SHA right before commit to prevent conflicts across teammates
        const latest = await fetchManifestFromGitHub(cfg);
        const updatedManifest: MaterialsManifest = {
          ...latest.manifest,
          updatedAt: new Date().toISOString(),
          items: [newItem, ...(latest.manifest.items || [])],
        };
        const nextSha = await saveManifestToGitHub(
          cfg,
          updatedManifest,
          latest.sha,
          `chore(materials): add ${newItem.title}`
        );
        setManifest(updatedManifest);
        setManifestSha(nextSha);
        setActionBanner({
          type: 'ok',
          text: `🎉 「${newItem.title}」已成功发布到云端！等待约 20—30 秒 GitHub Pages 刷新后，所有访客在展示前端即可浏览与下载。`,
        });
      } else {
        // ================= LOCAL BROWSER PREVIEW MODE =================
        let draftItem: MaterialItem;
        if (uploadTab === 'file' && selectedFile) {
          if (selectedFile.size > 3.5 * 1024 * 1024) {
            throw new Error(
              '本机预览模式受浏览器存储限制（单文件 ≤ 3.5 MB）；请在上方连接 GitHub Token，即可直接云端上传最大 24 MB 的 PPT/PDF 并全员共享！'
            );
          }
          const dataUrl = await fileToDataUrl(selectedFile);
          draftItem = {
            id: `local_${Date.now()}`,
            title: title.trim(),
            category,
            description: description.trim(),
            uploader: uploader.trim() || '颈享安康课题组',
            uploadedAt: new Date().toISOString(),
            pinned,
            sourceType: 'file',
            url: dataUrl,
            fileName: selectedFile.name,
            fileSize: selectedFile.size,
            mimeType: selectedFile.type || undefined,
            localOnly: true,
          };
        } else {
          draftItem = {
            id: `local_${Date.now()}`,
            title: title.trim(),
            category,
            description: description.trim(),
            uploader: uploader.trim() || '颈享安康课题组',
            uploadedAt: new Date().toISOString(),
            pinned,
            sourceType: 'link',
            url: linkUrl.trim(),
            localOnly: true,
          };
        }
        const nextDrafts = [draftItem, ...localDrafts];
        setLocalDrafts(nextDrafts);
        saveLocalDraftItems(nextDrafts);
        setActionBanner({
          type: 'ok',
          text: `已在「本机预览模式」保存「${draftItem.title}」，点击右上角即可在当前浏览器预览前端效果；若要让全网其他人看到，请在上方配置 Token 后发布。`,
        });
      }

      // Reset form inputs
      setSelectedFile(null);
      setLinkUrl('');
      setTitle('');
      setDescription('');
      setPinned(false);
    } catch (err) {
      setActionBanner({
        type: 'err',
        text: err instanceof Error ? err.message : '上传发布失败，请稍后重试',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePin = async (item: MaterialItem) => {
    if (item.localOnly) {
      const next = localDrafts.map((d) => (d.id === item.id ? { ...d, pinned: !d.pinned } : d));
      setLocalDrafts(next);
      saveLocalDraftItems(next);
      return;
    }
    if (!cloudConnected) {
      setActionBanner({ type: 'err', text: '请先在上方连接 GitHub Token 才能修改云端已发布资料' });
      return;
    }
    setActionBanner({ type: 'info', text: '正在更新置顶状态...' });
    try {
      const latest = await fetchManifestFromGitHub(cfg);
      const updated: MaterialsManifest = {
        ...latest.manifest,
        updatedAt: new Date().toISOString(),
        items: latest.manifest.items.map((i) =>
          i.id === item.id ? { ...i, pinned: !i.pinned } : i
        ),
      };
      const sha = await saveManifestToGitHub(cfg, updated, latest.sha, `chore(materials): toggle pin ${item.title}`);
      setManifest(updated);
      setManifestSha(sha);
      setActionBanner({ type: 'ok', text: `已更新「${item.title}」的置顶状态。` });
    } catch (err) {
      setActionBanner({ type: 'err', text: err instanceof Error ? err.message : '更新失败' });
    }
  };

  const handleDeleteItem = async (item: MaterialItem) => {
    if (!window.confirm(`确认删除资料「${item.title}」吗？此操作不可撤销。`)) return;
    if (item.localOnly) {
      const next = localDrafts.filter((d) => d.id !== item.id);
      setLocalDrafts(next);
      saveLocalDraftItems(next);
      return;
    }
    if (!cloudConnected) {
      setActionBanner({ type: 'err', text: '请先在上方连接 GitHub Token 才能删除云端资料' });
      return;
    }
    setActionBanner({ type: 'info', text: `正在删除「${item.title}」...` });
    try {
      if (item.sourceType === 'file' && item.repoPath) {
        await deleteFileFromGitHub(cfg, item.repoPath);
      }
      const latest = await fetchManifestFromGitHub(cfg);
      const updated: MaterialsManifest = {
        ...latest.manifest,
        updatedAt: new Date().toISOString(),
        items: latest.manifest.items.filter((i) => i.id !== item.id),
      };
      const sha = await saveManifestToGitHub(cfg, updated, latest.sha, `chore(materials): remove ${item.title}`);
      setManifest(updated);
      setManifestSha(sha);
      setActionBanner({ type: 'ok', text: `已从云端移除「${item.title}」。` });
    } catch (err) {
      setActionBanner({ type: 'err', text: err instanceof Error ? err.message : '删除失败' });
    }
  };

  const handleSaveAnnouncement = async () => {
    if (!cloudConnected) {
      setActionBanner({ type: 'err', text: '修改全站资料馆公告需先在上方连接 GitHub Token' });
      return;
    }
    setSavingMeta(true);
    try {
      const latest = await fetchManifestFromGitHub(cfg);
      const updated: MaterialsManifest = {
        ...latest.manifest,
        projectTitle: projectTitle.trim() || EMPTY_MANIFEST.projectTitle,
        announcement: announcement.trim() || EMPTY_MANIFEST.announcement,
        updatedAt: new Date().toISOString(),
      };
      const sha = await saveManifestToGitHub(cfg, updated, latest.sha, 'chore(materials): update gallery announcement');
      setManifest(updated);
      setManifestSha(sha);
      setActionBanner({ type: 'ok', text: '前端资料馆标题与公告已更新至云端！' });
    } catch (err) {
      setActionBanner({ type: 'err', text: err instanceof Error ? err.message : '保存公告失败' });
    } finally {
      setSavingMeta(false);
    }
  };

  const allItems = [...localDrafts, ...manifest.items];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-40 border-b-2 border-[#3A3127] bg-[#161210]/95 backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#2C1F10] bg-gradient-to-b from-[#E7A448] to-[#C67A25] text-[#1A130C]">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm sm:text-base font-extrabold text-[#F6ECD6] leading-none">
                颈享安康 · 课题资料上传后台
              </div>
              <div className="mt-0.5 text-[11px] text-[#A89A82]">
                团队内部专用 · 上传 PPT / PDF / 海报 / 文献并发布至展示前端
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                cloudConnected
                  ? 'border-[#4CA08C]/60 bg-[#1B2C26] text-[#85D7C2]'
                  : 'border-[#574939] bg-[#241E19] text-[#CEBEA4]'
              }`}
            >
              {cloudConnected ? <Cloud className="h-3.5 w-3.5" /> : <CloudOff className="h-3.5 w-3.5" />}
              <span>{cloudConnected ? '云端直连已就绪' : '本机预览模式'}</span>
            </span>

            <a
              href="./index.html#materials"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-lantern inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-extrabold"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>打开对外展示前端 ↗</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-8 space-y-6">
        {/* Global Status Toast */}
        {actionBanner && (
          <div
            className={`flex items-start gap-2.5 rounded-2xl border-2 p-4 text-sm font-medium ${
              actionBanner.type === 'ok'
                ? 'border-[#3E8570] bg-[#182924] text-[#BCEAD9]'
                : actionBanner.type === 'err'
                  ? 'border-[#B84A4A] bg-[#2A1818] text-[#F5C1C1]'
                  : 'border-[#C6893B] bg-[#292014] text-[#F5D8A8]'
            }`}
          >
            {actionBanner.type === 'ok' ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#4CA08C]" />
            ) : (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#E39B3E]" />
            )}
            <span>{actionBanner.text}</span>
          </div>
        )}

        {/* ================= SECTION 1: GITHUB CLOUD SYNC CONFIG ================= */}
        <section className="gothic-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[#E39B3E]" />
              <h1 className="text-base sm:text-lg font-extrabold text-[#F5EAD2]">
                第一步：连接云端仓库（全网访客同步可见 · 免费免服务器）
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setShowTokenGuide((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#4D4133] bg-[#26201A] px-3 py-1.5 text-xs font-bold text-[#F0C886] hover:border-[#E39B3E] cursor-pointer"
            >
              <span>1 分钟获取上传密钥教程</span>
              {showTokenGuide ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>

          {showTokenGuide && (
            <div className="rounded-2xl border border-[#524435] bg-[#15120F] p-4 text-xs leading-relaxed text-[#CFC2AA] space-y-2">
              <div className="font-bold text-[#F3C376]">只需团队管理员配置 1 次，拿到 Token 后发给需要上传资料的组员即可：</div>
              <p>
                1. 打开 GitHub Fine-Grained Token 创建页：
                <a
                  href="https://github.com/settings/personal-access-tokens/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-1 text-[#7FD3BF] underline"
                >
                  https://github.com/settings/personal-access-tokens/new ↗
                </a>
              </p>
              <p>
                2. <strong>Repository access</strong> 选择 <code>Only select repositories</code> → 仅勾选{' '}
                <code>{cfg.repo}</code>（绝对安全，不影响其他仓库）。
              </p>
              <p>
                3. 展开 <strong>Repository permissions</strong> → 将 <code>Contents</code> 改为{' '}
                <strong>Read and write</strong> → 点击最下方 <strong>Generate token</strong> 复制粘贴到下方即可！
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#A89A82]">GitHub 用户名</label>
              <input
                type="text"
                value={cfg.owner}
                onChange={(e) => setCfg({ ...cfg, owner: e.target.value })}
                className="w-full rounded-xl border border-[#493E31] bg-[#14110F] px-3 py-2 text-xs text-[#F3E8D0] focus:border-[#E39B3E] focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#A89A82]">仓库名</label>
              <input
                type="text"
                value={cfg.repo}
                onChange={(e) => setCfg({ ...cfg, repo: e.target.value })}
                className="w-full rounded-xl border border-[#493E31] bg-[#14110F] px-3 py-2 text-xs text-[#F3E8D0] focus:border-[#E39B3E] focus:outline-none"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[11px] font-bold text-[#A89A82]">
                团队上传密钥（GitHub Token · 仅存当前浏览器本地）
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type={showToken ? 'text' : 'password'}
                    value={cfg.token}
                    onChange={(e) => setCfg({ ...cfg, token: e.target.value })}
                    placeholder="粘贴 github_pat_... 或 ghp_... 密钥"
                    className="w-full rounded-xl border border-[#493E31] bg-[#14110F] pl-3 pr-9 py-2 text-xs text-[#F3E8D0] placeholder:text-[#736755] focus:border-[#E39B3E] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowToken((s) => !s)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9E8F78] hover:text-[#F3E8D0] cursor-pointer"
                    aria-label="切换显示密钥"
                  >
                    {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <button
                  type="button"
                  disabled={verifying}
                  onClick={() => void handleVerifyAndSave()}
                  className="btn-ward shrink-0 px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  {verifying ? '验证中...' : '验证并连接'}
                </button>
              </div>
            </div>
          </div>

          {connStatus.text && (
            <div
              className={`text-xs font-semibold ${
                connStatus.type === 'ok' ? 'text-[#7FD3BF]' : 'text-[#F09A9A]'
              }`}
            >
              {connStatus.text}
            </div>
          )}
        </section>

        {/* ================= SECTION 2: UPLOAD NEW PPT / FILE / LINK ================= */}
        <section className="parchment-sheet p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-[#1E1915]">
                第二步：上传新 PPT、文档、图片或外部链接
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-[#5A5045]">
                {cloudConnected
                  ? '当前处于云端同步模式：提交后自动推送到网站，全网访客均可在「课题资料馆」浏览下载。'
                  : '当前处于本机预览模式：可直接试传小文件或链接并在本机预览效果；连接上方密钥后即可云端同步给所有人。'}
              </p>
            </div>

            <div className="inline-flex rounded-xl border-2 border-[#3E3328] bg-[#E8DAC0] p-1">
              <button
                type="button"
                onClick={() => setUploadTab('file')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  uploadTab === 'file' ? 'bg-[#2A221B] text-[#F5EAD2]' : 'text-[#4B4136]'
                }`}
              >
                <FileUp className="h-3.5 w-3.5" />
                <span>上传本地文件</span>
              </button>
              <button
                type="button"
                onClick={() => setUploadTab('link')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  uploadTab === 'link' ? 'bg-[#2A221B] text-[#F5EAD2]' : 'text-[#4B4136]'
                }`}
              >
                <Link2 className="h-3.5 w-3.5" />
                <span>添加云盘/视频外链</span>
              </button>
            </div>
          </div>

          <form onSubmit={(e) => void handleUploadSubmit(e)} className="space-y-4">
            {uploadTab === 'file' ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  const f = e.dataTransfer.files?.[0] ?? null;
                  handleFileChosen(f);
                }}
                className={`relative rounded-2xl border-2 border-dashed p-6 text-center transition ${
                  dragOver
                    ? 'border-[#2C6E58] bg-[#E6F2EC]'
                    : 'border-[#9B8768] bg-white/65 hover:border-[#2C6E58]'
                }`}
              >
                <input
                  id="file-upload-input"
                  type="file"
                  accept=".ppt,.pptx,.pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.webp,.gif,.zip,.mp4"
                  onChange={(e) => handleFileChosen(e.target.files?.[0] ?? null)}
                  className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
                />
                <UploadCloud className="mx-auto h-9 w-9 text-[#2C6E58]" />
                {selectedFile ? (
                  <div className="mt-2 space-y-1">
                    <div className="text-sm font-extrabold text-[#1D5340]">{selectedFile.name}</div>
                    <div className="text-xs text-[#595045]">
                      文件大小：{formatFileSize(selectedFile.size)}（点击或重新拖拽可替换）
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 space-y-1">
                    <div className="text-sm font-bold text-[#2A221B]">
                      点击选择或直接拖拽 PPT / PDF / Word / 海报图片到此处
                    </div>
                    <div className="text-xs text-[#6B6052]">
                      云端直传支持单文件最大 24 MB；更大体积的视频或合集请切换到「添加云盘/视频外链」
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#3B3228]">
                  外部资料链接（腾讯文档 / WPS / 百度网盘 / 夸克 / B站视频等）*
                </label>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border-2 border-[#C7B698] bg-white px-4 py-2.5 text-sm text-[#1E1915] focus:border-[#2C6E58] focus:outline-none"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#3B3228]">资料显示标题 *</label>
                <input
                  type="text"
                  maxLength={80}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：颈享安康大创立项答辩 PPT（终稿）"
                  className="w-full rounded-xl border-2 border-[#C7B698] bg-white px-3.5 py-2.5 text-sm text-[#1E1915] focus:border-[#2C6E58] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#3B3228]">上传人 / 署名</label>
                <input
                  type="text"
                  maxLength={32}
                  value={uploader}
                  onChange={(e) => setUploader(e.target.value)}
                  placeholder="例如：颈享安康课题组 / 张同学"
                  className="w-full rounded-xl border-2 border-[#C7B698] bg-white px-3.5 py-2.5 text-sm text-[#1E1915] focus:border-[#2C6E58] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#3B3228]">资料分类</label>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(MATERIAL_CATEGORIES) as MaterialCategory[]).map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                        active
                          ? 'border-[#2A221B] bg-[#2A221B] text-[#F5EAD2]'
                          : 'border-[#C9B99B] bg-white/75 text-[#473D33] hover:border-[#2A221B]'
                      }`}
                    >
                      {MATERIAL_CATEGORIES[cat].label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#3B3228]">内容简介（选填，将展示在前端资料卡片上）</label>
              <textarea
                rows={2}
                maxLength={240}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="简要说明这份 PPT 或资料包含哪些内容、版本日期等..."
                className="w-full rounded-xl border-2 border-[#C7B698] bg-white px-3.5 py-2.5 text-sm text-[#1E1915] focus:border-[#2C6E58] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#362D24] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="h-4 w-4 accent-[#2C6E58]"
                />
                <span>置顶显示在前端资料馆最前面</span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="btn-ward inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-extrabold cursor-pointer disabled:opacity-60"
              >
                <UploadCloud className="h-4.5 w-4.5" />
                <span>
                  {submitting
                    ? '正在发布...'
                    : cloudConnected
                      ? '立即上传并同步至展示前端'
                      : '保存到本机预览（可先看前端效果）'}
                </span>
              </button>
            </div>
          </form>
        </section>

        {/* ================= SECTION 3: GALLERY ANNOUNCEMENT & EXISTING ITEMS ================= */}
        <section className="gothic-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-[#F5EAD2]">
                第三步：已发布资料管理（共 {allItems.length} 份）
              </h2>
              <p className="text-xs text-[#A89A82]">
                可随时修改前端资料馆公告、切换置顶排序或删除过时版本 PPT。
              </p>
            </div>
            <button
              type="button"
              disabled={loadingList}
              onClick={() => void loadMaterialsList(cfg, cloudConnected)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#4D4133] bg-[#241E19] px-3 py-1.5 text-xs font-bold text-[#E5D7BC] hover:border-[#E39B3E] cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`} />
              <span>刷新列表</span>
            </button>
          </div>

          {/* Announcement quick editor */}
          <div className="rounded-2xl border border-[#44392D] bg-[#15120F] p-4 space-y-3">
            <div className="text-xs font-bold text-[#F0C886]">前端资料馆顶部标题与公告</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="资料馆标题"
                className="rounded-xl border border-[#463B2F] bg-[#1D1814] px-3 py-2 text-xs text-[#F3E8D0] focus:border-[#E39B3E] focus:outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={announcement}
                  onChange={(e) => setAnnouncement(e.target.value)}
                  placeholder="欢迎语或答辩更新公告"
                  className="flex-1 rounded-xl border border-[#463B2F] bg-[#1D1814] px-3 py-2 text-xs text-[#F3E8D0] focus:border-[#E39B3E] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={savingMeta || !cloudConnected}
                  onClick={() => void handleSaveAnnouncement()}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#E39B3E] px-3.5 py-2 text-xs font-extrabold text-[#1A130C] disabled:opacity-45 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{savingMeta ? '保存中' : '保存公告'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Items List */}
          {allItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#493E31] p-8 text-center text-sm text-[#9C8E77]">
              暂无资料，请在上方上传第一份课题 PPT 或文档。
            </div>
          ) : (
            <div className="space-y-2.5">
              {allItems.map((item) => {
                const cat = MATERIAL_CATEGORIES[item.category] || MATERIAL_CATEGORIES.other;
                const url = resolvePublicFileUrl(item);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-[#41372C] bg-[#191512] p-4"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-bold text-[#1A130C]"
                          style={{ backgroundColor: cat.accent }}
                        >
                          {cat.shortLabel}
                        </span>
                        {item.pinned && (
                          <span className="rounded-full bg-[#332717] px-2 py-0.5 text-[10px] font-bold text-[#F3C376]">
                            置顶
                          </span>
                        )}
                        {item.localOnly && (
                          <span className="rounded-full bg-[#3A2823] px-2 py-0.5 text-[10px] font-bold text-[#F0B49E]">
                            仅本机预览
                          </span>
                        )}
                        <span className="text-sm font-bold text-[#F5EAD2] truncate">{item.title}</span>
                      </div>
                      <div className="text-[11px] text-[#9A8D77] flex flex-wrap gap-2">
                        <span>{item.uploader}</span>
                        {item.fileName && <span>• {item.fileName}</span>}
                        {item.fileSize ? <span>• {formatFileSize(item.fileSize)}</span> : null}
                        {manifestSha && !item.localOnly && <span>• 云端已发布</span>}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-[#4D4133] bg-[#241E19] px-2.5 py-1.5 text-xs font-semibold text-[#E8DAC0] hover:border-[#E39B3E]"
                      >
                        {item.sourceType === 'file' ? (
                          <Download className="h-3.5 w-3.5" />
                        ) : (
                          <ExternalLink className="h-3.5 w-3.5" />
                        )}
                        <span>查看</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => void handleTogglePin(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#4D4133] bg-[#241E19] px-2.5 py-1.5 text-xs font-semibold text-[#E8DAC0] hover:border-[#E39B3E] cursor-pointer"
                      >
                        {item.pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                        <span>{item.pinned ? '取消置顶' : '置顶'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleDeleteItem(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#6E3737] bg-[#2B1717] px-2.5 py-1.5 text-xs font-semibold text-[#F0A3A3] hover:bg-[#3A1E1E] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>删除</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AdminApp;
