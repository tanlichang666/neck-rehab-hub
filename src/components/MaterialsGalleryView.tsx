import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Download,
  ExternalLink,
  Eye,
  FileImage,
  FileSpreadsheet,
  FileText,
  Film,
  Pin,
  Presentation,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  MATERIAL_CATEGORIES,
  MaterialCategory,
  MaterialItem,
  MaterialsManifest,
} from '../types/materials';
import {
  formatFileSize,
  resolveAbsoluteUrlForOfficeViewer,
  resolvePublicFileUrl,
} from '../utils/githubMaterials';

interface MaterialsGalleryViewProps {
  manifest: MaterialsManifest;
  loading: boolean;
  onRefresh: () => void;
  onJumpToNDI: () => void;
}

function getFileIcon(item: MaterialItem) {
  const lower = (item.fileName || item.url).toLowerCase();
  if (item.category === 'ppt' || lower.endsWith('.pptx') || lower.endsWith('.ppt')) {
    return <Presentation className="h-5 w-5 text-[#E39B3E]" />;
  }
  if (
    item.category === 'poster' ||
    /\.(png|jpe?g|gif|webp|svg)$/i.test(lower) ||
    item.mimeType?.startsWith('image/')
  ) {
    return <FileImage className="h-5 w-5 text-[#D18DC5]" />;
  }
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls') || lower.endsWith('.csv')) {
    return <FileSpreadsheet className="h-5 w-5 text-[#66B89D]" />;
  }
  if (item.category === 'video_link' || /\.(mp4|mov|webm)$/i.test(lower)) {
    return <Film className="h-5 w-5 text-[#E07A5F]" />;
  }
  return <FileText className="h-5 w-5 text-[#8AB4DC]" />;
}

function isPreviewableImage(item: MaterialItem): boolean {
  const lower = (item.fileName || item.url).toLowerCase();
  return /\.(png|jpe?g|gif|webp|svg)$/i.test(lower) || Boolean(item.mimeType?.startsWith('image/'));
}

function isPreviewablePDF(item: MaterialItem): boolean {
  const lower = (item.fileName || item.url).toLowerCase();
  return lower.endsWith('.pdf') || item.mimeType === 'application/pdf';
}

function formatDateShort(iso: string): string {
  try {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  } catch {
    return iso;
  }
}

export const MaterialsGalleryView: React.FC<MaterialsGalleryViewProps> = ({
  manifest,
  loading,
  onRefresh,
  onJumpToNDI,
}) => {
  const [selectedCat, setSelectedCat] = useState<'all' | MaterialCategory>('all');
  const [query, setQuery] = useState('');
  const [previewItem, setPreviewItem] = useState<MaterialItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return manifest.items.filter((item) => {
      if (selectedCat !== 'all' && item.category !== selectedCat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.uploader.toLowerCase().includes(q) ||
        (item.fileName || '').toLowerCase().includes(q)
      );
    });
  }, [manifest.items, selectedCat, query]);

  return (
    <div className="space-y-6 pb-12">
      {/* Gothic Archive Desk Header */}
      <section className="gothic-card overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-[210px_1fr] items-center">
          <div className="h-44 sm:h-full overflow-hidden border-b-2 sm:border-b-0 sm:border-r-2 border-[#3E3429]">
            <img
              src="./art/card-archive-desk.jpg"
              alt="课题资料典籍馆"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-5 sm:p-6 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E39B3E]/45 bg-[#2A221A] px-3 py-0.5 text-xs font-bold text-[#F0BE73]">
                <BookOpen className="h-3.5 w-3.5" />
                <span>课题组实时同步资料库</span>
              </span>
              <button
                type="button"
                onClick={onRefresh}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#4D4134] bg-[#241E19] px-3 py-1.5 text-xs font-semibold text-[#E5D7BC] hover:border-[#E39B3E] cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>{loading ? '同步中...' : '刷新最新资料'}</span>
              </button>
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-[#F5EAD2]">
              {manifest.projectTitle || '课题资料与 PPT 展示典籍馆'}
            </h1>
            <p className="text-xs sm:text-sm leading-relaxed text-[#BFB29B]">
              {manifest.announcement}
            </p>
          </div>
        </div>
      </section>

      {/* Search & Category Filter Bar */}
      <section className="gothic-card p-4 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8D76]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索 PPT 名称、临床方案、文献关键词或上传人..."
            className="w-full rounded-xl border border-[#4A3F32] bg-[#15120F] pl-10 pr-4 py-2.5 text-sm text-[#F3E8D0] placeholder:text-[#7E725E] focus:border-[#E39B3E] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCat('all')}
            className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              selectedCat === 'all'
                ? 'border-[#E39B3E] bg-[#E39B3E] text-[#1A130C]'
                : 'border-[#453A2D] bg-[#1C1814] text-[#C8BA9F] hover:border-[#8D785E]'
            }`}
          >
            全部资料（{manifest.items.length}）
          </button>
          {(Object.keys(MATERIAL_CATEGORIES) as MaterialCategory[]).map((cat) => {
            const info = MATERIAL_CATEGORIES[cat];
            const count = manifest.items.filter((i) => i.category === cat).length;
            const active = selectedCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'border-[#E39B3E] bg-[#E39B3E] text-[#1A130C]'
                    : 'border-[#453A2D] bg-[#1C1814] text-[#C8BA9F] hover:border-[#8D785E]'
                }`}
              >
                {info.shortLabel}（{count}）
              </button>
            );
          })}
        </div>
      </section>

      {/* Materials Cards Grid */}
      {filtered.length === 0 ? (
        <div className="gothic-card p-10 text-center space-y-2">
          <Sparkles className="mx-auto h-8 w-8 text-[#9E8E76]" />
          <div className="text-base font-bold text-[#EDE1C7]">当前分类下暂未找到对应资料</div>
          <p className="text-xs text-[#9C8E77]">
            课题组成员可通过专用上传后台上传 PPT、PDF、海报图片或外链，发布后这里会自动更新。
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const catMeta = MATERIAL_CATEGORIES[item.category] || MATERIAL_CATEGORIES.other;
            const resolvedUrl = resolvePublicFileUrl(item);
            const officePreview = resolveAbsoluteUrlForOfficeViewer(item);
            const canInlinePreview = isPreviewableImage(item) || isPreviewablePDF(item);
            const isInternalNDI = item.url === './index.html#ndi';

            return (
              <article
                key={item.id}
                className="gothic-card p-5 flex flex-col justify-between gap-4 transition hover:border-[#8A7456]"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#473C2F] bg-[#15120F]">
                        {getFileIcon(item)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#19140E]"
                            style={{ backgroundColor: catMeta.accent }}
                          >
                            {catMeta.shortLabel}
                          </span>
                          {item.pinned && (
                            <span className="inline-flex items-center gap-0.5 rounded-full border border-[#E39B3E]/50 bg-[#2E2316] px-2 py-0.5 text-[10px] font-bold text-[#F3C376]">
                              <Pin className="h-2.5 w-2.5" />
                              置顶
                            </span>
                          )}
                          {item.localOnly && (
                            <span className="rounded-full bg-[#3A2B26] px-2 py-0.5 text-[10px] font-semibold text-[#F0B49E]">
                              本机预览草稿
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-[#F5EAD2] leading-snug">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#B9AC95]">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* Quick inline thumbnail if it's an image */}
                  {isPreviewableImage(item) && (
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="block w-full overflow-hidden rounded-xl border border-[#443A2E] bg-[#120F0D] cursor-pointer"
                    >
                      <img
                        src={resolvedUrl}
                        alt={item.title}
                        className="h-36 w-full object-cover transition hover:scale-105"
                      />
                    </button>
                  )}

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#8E816C] tabular-nums">
                    <span>上传者：{item.uploader || '课题组'}</span>
                    <span>•</span>
                    <span>{formatDateShort(item.uploadedAt)}</span>
                    {item.fileSize ? (
                      <>
                        <span>•</span>
                        <span>{formatFileSize(item.fileSize)}</span>
                      </>
                    ) : null}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2 pt-2 border-t border-[#362E24]">
                  {isInternalNDI ? (
                    <button
                      type="button"
                      onClick={onJumpToNDI}
                      className="btn-ward inline-flex flex-1 items-center justify-center gap-1.5 py-2 text-xs font-bold cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>前往 NDI 独立量表页</span>
                    </button>
                  ) : (
                    <>
                      {canInlinePreview && (
                        <button
                          type="button"
                          onClick={() => setPreviewItem(item)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#544738] bg-[#29221B] px-3 py-2 text-xs font-bold text-[#F3E8D0] hover:border-[#E39B3E] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#E39B3E]" />
                          <span>在线预览</span>
                        </button>
                      )}

                      {officePreview && (
                        <a
                          href={officePreview}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#544738] bg-[#29221B] px-3 py-2 text-xs font-bold text-[#F3E8D0] hover:border-[#E39B3E]"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#E39B3E]" />
                          <span>在线看 PPT/文档</span>
                        </a>
                      )}

                      {item.sourceType === 'file' ? (
                        <a
                          href={resolvedUrl}
                          download={item.fileName || item.title}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-lantern inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-xs font-extrabold"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>下载原文件</span>
                        </a>
                      ) : (
                        <a
                          href={resolvedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-lantern inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-xs font-extrabold"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>打开资料链接</span>
                        </a>
                      )}
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* In-Page Preview Modal (Images & PDFs) */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <div className="gothic-card w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-[#3E3429] px-5 py-3.5">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-extrabold text-[#F5EAD2] truncate">
                  {previewItem.title}
                </h3>
                {previewItem.fileName && (
                  <div className="text-[11px] text-[#9E9079] truncate">{previewItem.fileName}</div>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={resolvePublicFileUrl(previewItem)}
                  download={previewItem.fileName || previewItem.title}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl bg-[#E39B3E] px-3 py-1.5 text-xs font-extrabold text-[#1A130C]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>下载</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="rounded-xl border border-[#4D4033] bg-[#241E19] p-1.5 text-[#DFD1B7] hover:border-[#E39B3E] cursor-pointer"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-[#0E0C0A] p-3 flex items-center justify-center">
              {isPreviewableImage(previewItem) ? (
                <img
                  src={resolvePublicFileUrl(previewItem)}
                  alt={previewItem.title}
                  className="max-h-[75vh] w-auto rounded-lg object-contain"
                />
              ) : isPreviewablePDF(previewItem) ? (
                <iframe
                  src={resolvePublicFileUrl(previewItem)}
                  title={previewItem.title}
                  className="h-[75vh] w-full rounded-lg border-0 bg-white"
                />
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
