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
  KeyRound,
  Link2,
  Pin,
  PinOff,
  QrCode,
  RefreshCw,
  Save,
  Stethoscope,
  Trash2,
  UploadCloud,
  Video,
} from 'lucide-react';
import {
  MATERIAL_CATEGORIES,
  MaterialCategory,
  MaterialItem,
  MaterialsManifest,
  TARGET_TIER_LABELS,
  TargetTierTag,
} from './types/materials';
import {
  compressImageFile,
  deleteFileFromGitHub,
  EMPTY_MANIFEST,
  fetchManifestFromGitHub,
  fetchPublicManifest,
  formatFileSize,
  GitHubSyncConfig,
  loadLocalDraftItems,
  loadSavedAdminConfig,
  resolveAssetUrl,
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
  if (/\.(mp4|mov|webm)$/i.test(lower)) return 'wechat_video';
  if (lower.endsWith('.pdf') || lower.endsWith('.doc') || lower.endsWith('.docx')) return 'clinical';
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

  const [manifest, setManifest] = useState<MaterialsManifest>(EMPTY_MANIFEST);
  const [manifestSha, setManifestSha] = useState<string | null>(null);
  const [localDrafts, setLocalDrafts] = useState<MaterialItem[]>(() => loadLocalDraftItems());
  const [loadingList, setLoadingList] = useState(false);

  const [projectTitle, setProjectTitle] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const [savingMeta, setSavingMeta] = useState(false);

  // Upload Form State
  const [uploadTab, setUploadTab] = useState<'channel' | 'link' | 'file'>('channel');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [qrFile, setQrFile] = useState<File | null>(null);
  const [channelName, setChannelName] = useState('广医附五院');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [companionArticleUrl, setCompanionArticleUrl] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MaterialCategory>('wechat_video');
  const [channelSource, setChannelSource] = useState('广医附五院 · 微信视频号');
  const [targetTiers, setTargetTiers] = useState<TargetTierTag[]>(['all']);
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

  const toggleTier = (tier: TargetTierTag) => {
    if (tier === 'all') {
      setTargetTiers(['all']);
      return;
    }
    setTargetTiers((prev) => {
      const withoutAll = prev.filter((t) => t !== 'all');
      const exists = withoutAll.includes(tier);
      const next = exists ? withoutAll.filter((t) => t !== tier) : [...withoutAll, tier];
      return next.length === 0 ? ['all'] : next;
    });
  };

  const handleCategoryChange = (nextCat: MaterialCategory) => {
    setCategory(nextCat);
    if (nextCat === 'wechat_article') setChannelSource('广医五院官方公众号');
    else if (nextCat === 'wechat_video') setChannelSource('广医五院视频号');
    else if (nextCat === 'ppt') setChannelSource('颈享安康大创课题组');
    else if (nextCat === 'office_relax' || nextCat === 'mckenzie_tips' || nextCat === 'neck_education') {
      setChannelSource('广医五院康复医学科宣教');
    }
  };

  const handleFileChosen = (file: File | null) => {
    if (!file) return;
    setSelectedFile(file);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, ''));
    }
    const inferred = inferCategoryFromFile(file.name);
    handleCategoryChange(inferred);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionBanner(null);

    if (!title.trim()) {
      setActionBanner({ type: 'err', text: '请填写展示标题（例如：广医五院科普推文 / 大创答辩 PPT）' });
      return;
    }

    if (uploadTab === 'file' && !selectedFile) {
      setActionBanner({ type: 'err', text: '请先拖拽或选择要上传的本地文件（PPT / PDF / 视频 / 图片）' });
      return;
    }

    if (uploadTab === 'link') {
      const trimmedUrl = linkUrl.trim();
      if (!trimmedUrl || !/^https?:\/\//i.test(trimmedUrl)) {
        setActionBanner({ type: 'err', text: '请输入以 http:// 或 https:// 开头的推文或视频链接' });
        return;
      }
    }

    if (uploadTab === 'channel' && companionArticleUrl.trim() && !/^https?:\/\//i.test(companionArticleUrl.trim())) {
      setActionBanner({ type: 'err', text: '可选的关联公众号推文链接需以 http:// 或 https:// 开头' });
      return;
    }

    setSubmitting(true);
    try {
      if (cloudConnected && cfg.token.trim()) {
        let newItem: MaterialItem;
        if (uploadTab === 'channel') {
          let coverUrl: string | undefined;
          let coverRepoPath: string | undefined;
          let qrCodeUrl: string | undefined;
          let qrCodeRepoPath: string | undefined;

          if (coverFile) {
            setActionBanner({ type: 'info', text: '正在自动压缩并上传视频号封面图...' });
            const slimCover = await compressImageFile(coverFile, 720, 0.82);
            const upCover = await uploadBinaryFileToGitHub(cfg, slimCover);
            coverUrl = upCover.relativeUrl;
            coverRepoPath = upCover.repoPath;
          }
          if (qrFile) {
            setActionBanner({ type: 'info', text: '正在上传视频号二维码图...' });
            const slimQr = await compressImageFile(qrFile, 540, 0.88);
            const upQr = await uploadBinaryFileToGitHub(cfg, slimQr);
            qrCodeUrl = upQr.relativeUrl;
            qrCodeRepoPath = upQr.repoPath;
          }

          const cleanChannel = channelName.trim() || '广医附五院';
          newItem = {
            id: `mat_${Date.now()}`,
            title: title.trim(),
            category: category === 'wechat_article' ? 'wechat_video' : category,
            channelSource: channelSource.trim() || `${cleanChannel} · 微信视频号`,
            targetTiers,
            description: description.trim(),
            uploader: uploader.trim() || '颈享安康课题组',
            uploadedAt: new Date().toISOString(),
            pinned,
            sourceType: 'wechat_channel',
            url: companionArticleUrl.trim(),
            coverUrl,
            coverRepoPath,
            qrCodeUrl,
            qrCodeRepoPath,
            channelName: cleanChannel,
            searchKeyword: searchKeyword.trim() || `${cleanChannel} ${title.trim()}`,
            articleUrl: companionArticleUrl.trim() || undefined,
          };
        } else if (uploadTab === 'file' && selectedFile) {
          setActionBanner({
            type: 'info',
            text: `正在上传文件「${selectedFile.name}」（${formatFileSize(selectedFile.size)}）到云端仓库...`,
          });
          const uploaded = await uploadBinaryFileToGitHub(cfg, selectedFile);
          newItem = {
            id: `mat_${Date.now()}`,
            title: title.trim(),
            category,
            channelSource: channelSource.trim() || '广医五院康复宣教',
            targetTiers,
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
            channelSource: channelSource.trim() || '广医五院康复宣教',
            targetTiers,
            description: description.trim(),
            uploader: uploader.trim() || '颈享安康课题组',
            uploadedAt: new Date().toISOString(),
            pinned,
            sourceType: 'link',
            url: linkUrl.trim(),
          };
        }

        setActionBanner({ type: 'info', text: '正在同步更新前端宣教栏目目录 manifest.json...' });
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
          `chore(promo): publish ${newItem.title}`
        );
        setManifest(updatedManifest);
        setManifestSha(nextSha);
        setActionBanner({
          type: 'ok',
          text: `🎉 「${newItem.title}」已成功发布到云端！等待约 20—30 秒刷新后，所有患者在展示前端即可查看与打开。`,
        });
      } else {
        let draftItem: MaterialItem;
        if (uploadTab === 'channel') {
          const coverDataUrl = coverFile
            ? await fileToDataUrl(await compressImageFile(coverFile, 600, 0.8))
            : undefined;
          const qrDataUrl = qrFile
            ? await fileToDataUrl(await compressImageFile(qrFile, 480, 0.85))
            : undefined;
          const cleanChannel = channelName.trim() || '广医附五院';
          draftItem = {
            id: `local_${Date.now()}`,
            title: title.trim(),
            category: category === 'wechat_article' ? 'wechat_video' : category,
            channelSource: channelSource.trim() || `${cleanChannel} · 微信视频号`,
            targetTiers,
            description: description.trim(),
            uploader: uploader.trim() || '颈享安康课题组',
            uploadedAt: new Date().toISOString(),
            pinned,
            sourceType: 'wechat_channel',
            url: companionArticleUrl.trim(),
            coverUrl: coverDataUrl,
            qrCodeUrl: qrDataUrl,
            channelName: cleanChannel,
            searchKeyword: searchKeyword.trim() || `${cleanChannel} ${title.trim()}`,
            articleUrl: companionArticleUrl.trim() || undefined,
            localOnly: true,
          };
        } else if (uploadTab === 'file' && selectedFile) {
          if (selectedFile.size > 3.5 * 1024 * 1024) {
            throw new Error(
              '本机预览模式单文件限制 ≤ 3.5 MB；请在上方连接 GitHub 密钥即可直接上传最大 24 MB 的 PPT/视频并同步给全网访客！'
            );
          }
          const dataUrl = await fileToDataUrl(selectedFile);
          draftItem = {
            id: `local_${Date.now()}`,
            title: title.trim(),
            category,
            channelSource: channelSource.trim() || '广医五院康复宣教',
            targetTiers,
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
            channelSource: channelSource.trim() || '广医五院康复宣教',
            targetTiers,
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
          text: `已在本机预览模式保存「${draftItem.title}」，点击右上角即可在本机预览前端效果；若要让全网访客看到，请连接上方上传密钥。`,
        });
      }

      setSelectedFile(null);
      setCoverFile(null);
      setQrFile(null);
      setSearchKeyword('');
      setCompanionArticleUrl('');
      setLinkUrl('');
      setTitle('');
      setDescription('');
      setPinned(false);
    } catch (err) {
      setActionBanner({
        type: 'err',
        text: err instanceof Error ? err.message : '发布失败，请稍后重试',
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
      setActionBanner({ type: 'err', text: '请先在上方连接 GitHub 密钥才能修改云端已发布内容' });
      return;
    }
    try {
      const latest = await fetchManifestFromGitHub(cfg);
      const updated: MaterialsManifest = {
        ...latest.manifest,
        updatedAt: new Date().toISOString(),
        items: latest.manifest.items.map((i) =>
          i.id === item.id ? { ...i, pinned: !i.pinned } : i
        ),
      };
      const sha = await saveManifestToGitHub(
        cfg,
        updated,
        latest.sha,
        `chore(promo): toggle pin ${item.title}`
      );
      setManifest(updated);
      setManifestSha(sha);
      setActionBanner({ type: 'ok', text: `已更新「${item.title}」的置顶状态。` });
    } catch (err) {
      setActionBanner({ type: 'err', text: err instanceof Error ? err.message : '更新失败' });
    }
  };

  const handleDeleteItem = async (item: MaterialItem) => {
    if (!window.confirm(`确认删除「${item.title}」吗？删除后将从前端宣教栏移除。`)) return;
    if (item.localOnly) {
      const next = localDrafts.filter((d) => d.id !== item.id);
      setLocalDrafts(next);
      saveLocalDraftItems(next);
      return;
    }
    if (!cloudConnected) {
      setActionBanner({ type: 'err', text: '请先在上方连接 GitHub 密钥才能删除云端内容' });
      return;
    }
    try {
      if (item.sourceType === 'file' && item.repoPath) {
        await deleteFileFromGitHub(cfg, item.repoPath);
      }
      if (item.coverRepoPath) {
        await deleteFileFromGitHub(cfg, item.coverRepoPath);
      }
      if (item.qrCodeRepoPath) {
        await deleteFileFromGitHub(cfg, item.qrCodeRepoPath);
      }
      const latest = await fetchManifestFromGitHub(cfg);
      const updated: MaterialsManifest = {
        ...latest.manifest,
        updatedAt: new Date().toISOString(),
        items: latest.manifest.items.filter((i) => i.id !== item.id),
      };
      const sha = await saveManifestToGitHub(
        cfg,
        updated,
        latest.sha,
        `chore(promo): delete ${item.title}`
      );
      setManifest(updated);
      setManifestSha(sha);
      setActionBanner({ type: 'ok', text: `已从云端删除「${item.title}」。` });
    } catch (err) {
      setActionBanner({ type: 'err', text: err instanceof Error ? err.message : '删除失败' });
    }
  };

  const handleSaveAnnouncement = async () => {
    if (!cloudConnected) {
      setActionBanner({ type: 'err', text: '修改全站公告需先连接 GitHub 密钥' });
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
      const sha = await saveManifestToGitHub(cfg, updated, latest.sha, 'chore(promo): update banner copy');
      setManifest(updated);
      setManifestSha(sha);
      setActionBanner({ type: 'ok', text: '前端宣教栏目公告已同步更新至云端！' });
    } catch (err) {
      setActionBanner({ type: 'err', text: err instanceof Error ? err.message : '保存公告失败' });
    } finally {
      setSavingMeta(false);
    }
  };

  const allItems = [...localDrafts, ...manifest.items];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F4]">
      {/* Editorial Warm Alabaster Admin Header */}
      <header className="sticky top-0 z-40 border-b border-[#E6E1D5] bg-[#FAF9F4]/95 backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#E8F1F5] text-[#23495E]">
              <Stethoscope className="h-4.5 w-4.5" strokeWidth={1.8} />
            </div>
            <div>
              <div className="flex items-baseline gap-2 leading-none">
                <span className="font-brand text-xl font-extrabold italic text-[#2B2A27]">颈享安康</span>
                <span className="text-xs font-medium text-[#625F58]">资料上传后台</span>
              </div>
              <div className="mt-0.5 text-[11px] text-[#989389]">
                广医五院公众号推文 · 视频号科普 · 课题 PPT 发布台
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                cloudConnected
                  ? 'bg-[#EAF3E7] text-[#315434]'
                  : 'bg-[#FDF5DE] text-[#8E4722]'
              }`}
            >
              {cloudConnected ? <Cloud className="h-3.5 w-3.5" strokeWidth={1.8} /> : <CloudOff className="h-3.5 w-3.5" strokeWidth={1.8} />}
              <span>{cloudConnected ? '云端直连已就绪' : '本机预览模式'}</span>
            </span>

            <a
              href="./index.html"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ink inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium"
            >
              <BookOpen className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>打开展示前端</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-8 space-y-6">
        {actionBanner && (
          <div
            className={`flex items-start gap-2.5 rounded-2xl border p-4 text-sm font-medium ${
              actionBanner.type === 'ok'
                ? 'border-[#D0E3CB] bg-[#EAF3E7] text-[#315434]'
                : actionBanner.type === 'err'
                  ? 'border-[#EACBC6] bg-[#FBF0EE] text-[#963B35]'
                  : 'border-[#CEE0EA] bg-[#E8F1F5] text-[#23495E]'
            }`}
          >
            {actionBanner.type === 'ok' ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#6F9E68]" />
            ) : (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#D47847]" />
            )}
            <span>{actionBanner.text}</span>
          </div>
        )}

        {/* SECTION 1: CLOUD SYNC CONFIG */}
        <section className="paper-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[#3C6E8A]" strokeWidth={1.8} />
              <h1 className="text-base sm:text-lg font-bold text-[#2B2A27]">
                第一步：连接云端仓库（配置一次即可全员共享发布 · 免费免服务器）
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setShowTokenGuide((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#CEE0EA] bg-[#E8F1F5]/70 px-3 py-1.5 text-xs font-semibold text-[#23495E] hover:bg-[#DCE9F0] cursor-pointer"
            >
              <span>1 分钟获取专属上传密钥</span>
              {showTokenGuide ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>

          {showTokenGuide && (
            <div className="rounded-2xl bg-[#F2EFE5] p-4 text-xs leading-relaxed text-[#4C4943] space-y-1.5">
              <div className="font-bold text-[#23495E]">只需管理员生成 1 个仅限本仓库的密钥，发给组员即可共同上传 PPT 与推文：</div>
              <p>
                1. 打开 GitHub Token 创建页：
                <a
                  href="https://github.com/settings/personal-access-tokens/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-1 font-semibold text-[#D47847] underline"
                >
                  https://github.com/settings/personal-access-tokens/new ↗
                </a>
              </p>
              <p>
                2. <strong>Repository access</strong> 选 <code>Only select repositories</code> → 仅勾选{' '}
                <code>{cfg.repo}</code>。
              </p>
              <p>
                3. 展开 <strong>Repository permissions</strong> → 把 <code>Contents</code> 改为{' '}
                <strong>Read and write</strong> → 点击最下方 <strong>Generate token</strong> 复制粘贴到下方。
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#625F58]">GitHub 用户名</label>
              <input
                type="text"
                value={cfg.owner}
                onChange={(e) => setCfg({ ...cfg, owner: e.target.value })}
                className="w-full rounded-xl border border-[#E6E1D5] bg-[#FAF9F4] px-3 py-2 text-xs text-[#2B2A27] focus:border-[#3C6E8A] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#625F58]">仓库名</label>
              <input
                type="text"
                value={cfg.repo}
                onChange={(e) => setCfg({ ...cfg, repo: e.target.value })}
                className="w-full rounded-xl border border-[#E6E1D5] bg-[#FAF9F4] px-3 py-2 text-xs text-[#2B2A27] focus:border-[#3C6E8A] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[11px] font-semibold text-[#625F58]">
                团队上传密钥（仅保存在当前浏览器本地）
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type={showToken ? 'text' : 'password'}
                    value={cfg.token}
                    onChange={(e) => setCfg({ ...cfg, token: e.target.value })}
                    placeholder="粘贴 github_pat_... 或 ghp_... 密钥"
                    className="w-full rounded-xl border border-[#E6E1D5] bg-[#FAF9F4] pl-3 pr-9 py-2 text-xs text-[#2B2A27] placeholder:text-[#ABA59B] focus:border-[#3C6E8A] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowToken((s) => !s)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8E897F] hover:text-[#2B2A27] cursor-pointer"
                  >
                    {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <button
                  type="button"
                  disabled={verifying}
                  onClick={() => void handleVerifyAndSave()}
                  className="btn-mineral shrink-0 px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  {verifying ? '验证中...' : '验证并连接'}
                </button>
              </div>
            </div>
          </div>

          {connStatus.text && (
            <div
              className={`text-xs font-semibold ${
                connStatus.type === 'ok' ? 'text-[#315434]' : 'text-[#C85C54]'
              }`}
            >
              {connStatus.text}
            </div>
          )}
        </section>

        {/* SECTION 2: UPLOAD HOSPITAL POSTS / VIDEOS / PPTs */}
        <section className="paper-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#2B2A27]">
                第二步：发布广医五院宣教推文 / 视频 / 课题 PPT
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-[#625F58]">
                支持挂载广医五院微信公众号推文链接、视频号科普视频链接，或直接拖拽上传 PPTX / PDF / MP4 / 海报图片。
              </p>
            </div>

            <div className="inline-flex flex-wrap rounded-2xl bg-[#F2EFE5] p-1 gap-1">
              <button
                type="button"
                onClick={() => {
                  setUploadTab('channel');
                  setCategory('wechat_video');
                  setChannelSource(`${channelName || '广医附五院'} · 微信视频号`);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                  uploadTab === 'channel' ? 'bg-[#F4D57A] text-[#352A14]' : 'text-[#58554E]'
                }`}
              >
                <Video className="h-3.5 w-3.5" />
                <span>视频号卡片（免链接）</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setUploadTab('link');
                  setCategory('wechat_article');
                  setChannelSource('广医五院官方公众号');
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                  uploadTab === 'link' ? 'bg-[#2F3234] text-[#FAF9F4]' : 'text-[#58554E]'
                }`}
              >
                <Link2 className="h-3.5 w-3.5" />
                <span>公众号推文 / 外链</span>
              </button>
              <button
                type="button"
                onClick={() => setUploadTab('file')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                  uploadTab === 'file' ? 'bg-[#3C6E8A] text-white' : 'text-[#58554E]'
                }`}
              >
                <FileUp className="h-3.5 w-3.5" />
                <span>上传本地 MP4 / PPT / PDF</span>
              </button>
            </div>
          </div>

          <form onSubmit={(e) => void handleUploadSubmit(e)} className="space-y-4">
            {uploadTab === 'channel' ? (
              <div className="space-y-4 rounded-2xl bg-[#F2EFE5]/80 p-4 sm:p-5">
                <div className="text-xs text-[#4C4943] leading-relaxed">
                  <strong className="text-[#23495E]">专为微信视频号设计（无需链接、无需下载原视频）：</strong>
                  只需截一张视频封面图 + 填写视频号搜索词（可选配视频号二维码图或内嵌该视频的公众号推文链接），前端即生成精美视频号卡片并支持长按扫码/一键复制直达；若向医院老师获取了原 MP4（≤24MB），可切换右侧「上传本地 MP4」实现站内直接播放。
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Cover Screenshot Dropzone */}
                  <label className="relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D5CFC2] bg-white p-4 text-center hover:border-[#3C6E8A] transition cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
                      className="sr-only"
                    />
                    <Video className="h-6 w-6 text-[#D47847]" />
                    <div className="mt-1.5 text-xs font-bold text-[#2B2A27]">
                      {coverFile ? `已选封面：${coverFile.name}` : '上传视频封面截图（自动压缩）'}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#8E897F]">
                      微信截一张视频卡片图即可
                    </div>
                  </label>

                  {/* Optional QR Code Dropzone */}
                  <label className="relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D5CFC2] bg-white p-4 text-center hover:border-[#3C6E8A] transition cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setQrFile(e.target.files?.[0] ?? null)}
                      className="sr-only"
                    />
                    <QrCode className="h-6 w-6 text-[#3C6E8A]" />
                    <div className="mt-1.5 text-xs font-bold text-[#2B2A27]">
                      {qrFile ? `已选二维码：${qrFile.name}` : '上传视频号二维码图（选填）'}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#8E897F]">
                      患者在微信内可长按直接识别跳转
                    </div>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#3F3D38]">视频号名称</label>
                    <input
                      type="text"
                      maxLength={32}
                      value={channelName}
                      onChange={(e) => setChannelName(e.target.value)}
                      placeholder="广医附五院"
                      className="w-full rounded-xl border border-[#E6E1D5] bg-white px-3 py-2 text-xs text-[#2B2A27] focus:border-[#3C6E8A] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-semibold text-[#3F3D38]">
                      一键复制搜索词（留空则自动用「视频号名 + 标题」）
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      placeholder="例如：广医附五院 康复有细节 钟摆运动"
                      className="w-full rounded-xl border border-[#E6E1D5] bg-white px-3 py-2 text-xs text-[#2B2A27] focus:border-[#3C6E8A] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F3D38]">
                    关联公众号推文链接（选填：若该视频嵌在医院公众号推文中，填上即可直接跳转播放）
                  </label>
                  <input
                    type="url"
                    value={companionArticleUrl}
                    onChange={(e) => setCompanionArticleUrl(e.target.value)}
                    placeholder="https://mp.weixin.qq.com/s/..."
                    className="w-full rounded-xl border border-[#E6E1D5] bg-white px-3.5 py-2 text-xs text-[#2B2A27] focus:border-[#3C6E8A] focus:outline-none"
                  />
                </div>
              </div>
            ) : uploadTab === 'file' ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  handleFileChosen(e.dataTransfer.files?.[0] ?? null);
                }}
                className={`relative rounded-2xl border-2 border-dashed p-6 text-center transition ${
                  dragOver
                    ? 'border-[#3C6E8A] bg-[#E8F1F5]/70'
                    : 'border-[#D5CFC2] bg-[#FAF9F4] hover:border-[#3C6E8A]'
                }`}
              >
                <input
                  type="file"
                  accept=".ppt,.pptx,.pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.webp,.gif,.zip,.mp4,.mov"
                  onChange={(e) => handleFileChosen(e.target.files?.[0] ?? null)}
                  className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
                />
                <UploadCloud className="mx-auto h-9 w-9 text-[#3C6E8A]" strokeWidth={1.6} />
                {selectedFile ? (
                  <div className="mt-2 space-y-1">
                    <div className="text-sm font-bold text-[#23495E]">{selectedFile.name}</div>
                    <div className="text-xs text-[#625F58]">
                      大小：{formatFileSize(selectedFile.size)}（点击或重新拖拽可更换）
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 space-y-1">
                    <div className="text-sm font-bold text-[#2B2A27]">
                      点击选择或拖拽 PPT / PDF / MP4 科普视频 / 海报图片到此处
                    </div>
                    <div className="text-xs text-[#8E897F]">
                      云端直传支持单文件最大 24 MB；更大体积视频建议传至视频号/B站/网盘后用左侧「挂载链接」发布
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#3F3D38]">
                  推文或视频链接（广医五院公众号文章 URL / 视频号 / B站 / 腾讯文档 / 网盘）<span className="text-[#D47847]">*</span>
                </label>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://mp.weixin.qq.com/s/..."
                  className="w-full rounded-xl border border-[#E6E1D5] bg-[#FAF9F4] px-4 py-2.5 text-sm text-[#2B2A27] focus:border-[#3C6E8A] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-[#3F3D38]">
                  展示标题 <span className="text-[#D47847]">*</span>
                </label>
                <input
                  type="text"
                  maxLength={90}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：【广医五院康复科】低头族颈椎自救指南 / 大创中期答辩 PPT"
                  className="w-full rounded-xl border border-[#E6E1D5] bg-[#FAF9F4] px-3.5 py-2.5 text-sm text-[#2B2A27] focus:border-[#3C6E8A] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#3F3D38]">来源渠道标注</label>
                <input
                  type="text"
                  maxLength={40}
                  value={channelSource}
                  onChange={(e) => setChannelSource(e.target.value)}
                  placeholder="广医五院公众号 / 视频号"
                  className="w-full rounded-xl border border-[#E6E1D5] bg-[#FAF9F4] px-3.5 py-2.5 text-sm text-[#2B2A27] focus:border-[#3C6E8A] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Category Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#3F3D38]">所属栏目分类</label>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(MATERIAL_CATEGORIES) as MaterialCategory[]).map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryChange(cat)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? 'border-[#2F3234] bg-[#2F3234] text-[#FAF9F4]'
                          : 'border-[#E6E1D5] bg-[#FAF9F4] text-[#58554E] hover:bg-[#F2EFE5]'
                      }`}
                    >
                      {MATERIAL_CATEGORIES[cat].label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stratified Target Tier Matching */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#3F3D38]">
                推荐匹配的患者 NDI 分层（前端将自动向对应分层患者高亮推荐本条内容）
              </label>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(TARGET_TIER_LABELS) as TargetTierTag[]).map((tier) => {
                  const active = targetTiers.includes(tier);
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => toggleTier(tier)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? 'border-[#E5C66D] bg-[#F4D57A] text-[#352A14]'
                          : 'border-[#E6E1D5] bg-white text-[#625F58] hover:bg-[#F2EFE5]'
                      }`}
                    >
                      {active ? `✓ ${TARGET_TIER_LABELS[tier]}` : TARGET_TIER_LABELS[tier]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-[#3F3D38]">内容摘要（选填）</label>
                <textarea
                  rows={2}
                  maxLength={240}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="简要介绍推文核心要点、视频时长或 PPT 版本信息..."
                  className="w-full rounded-xl border border-[#E6E1D5] bg-[#FAF9F4] px-3.5 py-2 text-sm text-[#2B2A27] focus:border-[#3C6E8A] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#3F3D38]">上传人署名</label>
                <input
                  type="text"
                  maxLength={32}
                  value={uploader}
                  onChange={(e) => setUploader(e.target.value)}
                  className="w-full rounded-xl border border-[#E6E1D5] bg-[#FAF9F4] px-3.5 py-2 text-sm text-[#2B2A27] focus:border-[#3C6E8A] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#3F3D38] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="h-4 w-4 accent-[#3C6E8A]"
                />
                <span>置顶展示在宣教栏目最前面</span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="btn-apricot inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                <UploadCloud className="h-4.5 w-4.5" />
                <span>
                  {submitting
                    ? '正在发布...'
                    : cloudConnected
                      ? '立即发布并同步至展示前端'
                      : '保存到本机预览'}
                </span>
              </button>
            </div>
          </form>
        </section>

        {/* SECTION 3: MANAGE PUBLISHED ITEMS & ANNOUNCEMENT */}
        <section className="paper-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#2B2A27]">
                第三步：已发布宣教与资料管理（共 {allItems.length} 条）
              </h2>
              <p className="text-xs text-[#7D786F]">
                随时调整前端广医五院宣教栏公告、切换置顶或删除旧版 PPT/推文。
              </p>
            </div>
            <button
              type="button"
              disabled={loadingList}
              onClick={() => void loadMaterialsList(cfg, cloudConnected)}
              className="btn-paper inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`} />
              <span>刷新列表</span>
            </button>
          </div>

          <div className="rounded-2xl bg-[#F2EFE5] p-4 space-y-3">
            <div className="text-xs font-bold text-[#23495E]">前端宣教栏目顶部公告文案</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="栏目标题"
                className="rounded-xl border border-[#E6E1D5] bg-white px-3 py-2 text-xs text-[#2B2A27] focus:border-[#3C6E8A] focus:outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={announcement}
                  onChange={(e) => setAnnouncement(e.target.value)}
                  placeholder="宣教栏说明文案"
                  className="flex-1 rounded-xl border border-[#E6E1D5] bg-white px-3 py-2 text-xs text-[#2B2A27] focus:border-[#3C6E8A] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={savingMeta || !cloudConnected}
                  onClick={() => void handleSaveAnnouncement()}
                  className="btn-ink inline-flex shrink-0 items-center gap-1 px-4 py-2 text-xs font-medium disabled:opacity-45 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{savingMeta ? '保存中' : '保存公告'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {allItems.map((item) => {
              const cat = MATERIAL_CATEGORIES[item.category] || MATERIAL_CATEGORIES.other;
              const url = resolvePublicFileUrl(item);
              return (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-[#E6E1D5] bg-[#FAF9F4] p-4"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold ${cat.badgeClass}`}>
                        {cat.shortLabel}
                      </span>
                      {item.pinned && (
                        <span className="rounded-lg bg-[#FDF5DE] px-2 py-0.5 text-[10px] font-semibold text-[#8E4722]">
                          置顶
                        </span>
                      )}
                      {item.localOnly && (
                        <span className="rounded-lg bg-[#FBF0EE] px-2 py-0.5 text-[10px] font-semibold text-[#963B35]">
                          仅本机预览
                        </span>
                      )}
                      <span className="text-sm font-bold text-[#2B2A27] truncate">{item.title}</span>
                    </div>
                    <div className="text-[11px] text-[#7D786F] flex flex-wrap gap-2">
                      {item.channelSource && <span>{item.channelSource}</span>}
                      <span>· {item.uploader}</span>
                      {item.fileSize ? <span>· {formatFileSize(item.fileSize)}</span> : null}
                      {manifestSha && !item.localOnly && <span className="text-[#315434]">· 云端已发布</span>}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {(url || item.coverUrl) && (
                      <a
                        href={url || resolveAssetUrl(item.coverUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-mineral inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold"
                      >
                        {item.sourceType === 'file' ? (
                          <Download className="h-3.5 w-3.5" />
                        ) : (
                          <ExternalLink className="h-3.5 w-3.5" />
                        )}
                        <span>{item.sourceType === 'wechat_channel' ? '封面' : '查看'}</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => void handleTogglePin(item)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#EED99C] bg-[#FDF5DE] px-2.5 py-1.5 text-xs font-semibold text-[#6B501B] hover:bg-[#F4D57A] cursor-pointer"
                    >
                      {item.pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                      <span>{item.pinned ? '取消置顶' : '置顶'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDeleteItem(item)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#EACBC6] bg-[#FBF0EE] px-2.5 py-1.5 text-xs font-semibold text-[#963B35] hover:bg-[#F5E0DC] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>删除</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminApp;
