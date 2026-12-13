import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  Download,
  ExternalLink,
  Eye,
  Play,
  RefreshCw,
  X,
} from 'lucide-react';
import { NDIAssessmentResult } from '../types/clinical';
import {
  MATERIAL_CATEGORIES,
  MaterialCategory,
  MaterialItem,
  MaterialsManifest,
} from '../types/materials';
import {
  resolveAbsoluteUrlForOfficeViewer,
  resolvePublicFileUrl,
} from '../utils/githubMaterials';
import { HospitalEduBannerArt } from './EditorialIllustrations';

interface HospitalVideosViewProps {
  manifest: MaterialsManifest;
  latestNDI: NDIAssessmentResult | null;
  loading: boolean;
  onRefresh: () => void;
  onBack: () => void;
}

function isImage(item: MaterialItem): boolean {
  return /\.(png|jpe?g|gif|webp|svg)$/i.test(item.fileName || item.url);
}
function isPDF(item: MaterialItem): boolean {
  return /\.pdf$/i.test(item.fileName || item.url);
}
function isMP4(item: MaterialItem): boolean {
  return /\.(mp4|webm|mov)$/i.test(item.fileName || item.url);
}

export const HospitalVideosView: React.FC<HospitalVideosViewProps> = ({
  manifest,
  latestNDI,
  loading,
  onRefresh,
  onBack,
}) => {
  const [filter, setFilter] = useState<'all' | 'matched' | MaterialCategory>('all');
  const [previewItem, setPreviewItem] = useState<MaterialItem | null>(null);

  const items = useMemo(() => {
    return manifest.items.filter((item) => {
      if (filter === 'all') return true;
      if (filter === 'matched' && latestNDI) {
        const tiers = item.targetTiers || ['all'];
        return tiers.includes('all') || tiers.includes(latestNDI.level);
      }
      return item.category === filter;
    });
  }, [manifest.items, filter, latestNDI]);

  return (
    <div className="min-h-[calc(100vh-48px)] px-7 py-7 sm:px-8 space-y-6 pb-12 animate-fade-up">
      {/* Native Minimal Top Bar */}
      <div className="relative flex items-center justify-center py-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回首页"
          className="btn-back-circle absolute left-0 cursor-pointer"
        >
          <ChevronLeft className="h-4.5 w-4.5" strokeWidth={1.9} />
        </button>
        <h1 className="text-[17px] font-semibold text-[#2B2A27]">广医五院科普专栏</h1>
        <button
          type="button"
          onClick={onRefresh}
          aria-label="刷新"
          className="absolute right-0 flex h-9 w-9 items-center justify-center rounded-full text-[#625F58] hover:bg-[#EFECE3] transition cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.7} />
        </button>
      </div>

      {/* Editorial Warm Oat Header Banner with Zero-Latency Inline SVG */}
      <div className="paper-oat px-5 py-4 flex items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#3C6E8A]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D47847]" />
            <span>广州医科大学附属第五医院</span>
          </div>
          <div className="text-[13.5px] text-[#4C4943] leading-relaxed">
            康复科公众号科普推文、视频号教学与课题宣讲资料，随团队后台实时同步。
          </div>
        </div>
        <HospitalEduBannerArt />
      </div>

      {/* Clean Editorial Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: '全部' },
            ...(latestNDI ? [{ id: 'matched', label: '推荐给我' }] : []),
            { id: 'wechat_video', label: '视频号' },
            { id: 'wechat_article', label: '公众号' },
            { id: 'ppt', label: '课题 PPT' },
          ] as { id: 'all' | 'matched' | MaterialCategory; label: string }[]
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                active
                  ? tab.id === 'matched'
                    ? 'bg-[#F4D57A] text-[#352A14]'
                    : 'bg-[#2F3234] text-[#FAF9F4]'
                  : 'bg-white border border-[#E6E1D5] text-[#625F58] hover:bg-[#F2EFE5]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Airy Editorial List of Posts & Videos */}
      <div className="space-y-4">
        {items.length === 0 ? (
          <div className="paper-card p-8 text-center text-sm text-[#989389]">
            当前分类下暂无内容
          </div>
        ) : (
          items.map((item) => {
            const meta = MATERIAL_CATEGORIES[item.category] || MATERIAL_CATEGORIES.other;
            const url = resolvePublicFileUrl(item);
            const officeUrl = resolveAbsoluteUrlForOfficeViewer(item);
            const canModal = isImage(item) || isPDF(item) || isMP4(item);

            return (
              <article key={item.id} className="paper-card p-5 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className={`rounded-lg border px-2.5 py-0.5 font-semibold ${meta.badgeClass}`}>
                    {meta.shortLabel}
                  </span>
                  {item.pinned && (
                    <span className="rounded-lg bg-[#FDF5DE] px-2 py-0.5 font-semibold text-[#8E4722]">
                      精选置顶
                    </span>
                  )}
                  {item.channelSource && (
                    <span className="text-[#989389] truncate">{item.channelSource}</span>
                  )}
                </div>

                <h2 className="text-[15.5px] font-bold text-[#2B2A27] leading-snug">
                  {item.title}
                </h2>

                {item.description && (
                  <p className="text-xs text-[#6E6A62] leading-relaxed">{item.description}</p>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  {canModal && (
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="btn-mineral flex-1 py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {isMP4(item) ? (
                        <Play className="h-3.5 w-3.5" strokeWidth={1.9} />
                      ) : (
                        <Eye className="h-3.5 w-3.5" strokeWidth={1.8} />
                      )}
                      <span>{isMP4(item) ? '播放视频' : '直接查看'}</span>
                    </button>
                  )}

                  {officeUrl && (
                    <a
                      href={officeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-apricot flex-1 py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Eye className="h-3.5 w-3.5" strokeWidth={1.8} />
                      <span>在线预览 PPT</span>
                    </a>
                  )}

                  {!canModal && (
                    <a
                      href={url}
                      download={item.sourceType === 'file' ? item.fileName || item.title : undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-mineral flex-1 py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      {item.sourceType === 'file' ? (
                        <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
                      ) : (
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.8} />
                      )}
                      <span>
                        {item.category === 'wechat_video'
                          ? '前往视频号观看'
                          : item.category === 'wechat_article'
                            ? '阅读公众号推文'
                            : item.sourceType === 'file'
                              ? '下载文件'
                              : '打开链接'}
                      </span>
                    </a>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Inline Media Lightbox */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2A27]/65 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-3xl bg-[#FAF9F4] overflow-hidden shadow-2xl border border-[#E6E1D5]">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E6E1D5]">
              <h3 className="text-sm font-semibold text-[#2B2A27] truncate pr-3">
                {previewItem.title}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-full p-1.5 text-[#625F58] hover:bg-[#EFECE3] cursor-pointer"
              >
                <X className="h-4.5 w-4.5" strokeWidth={1.8} />
              </button>
            </div>
            <div className="bg-[#1C1B19] p-2 flex items-center justify-center">
              {isMP4(previewItem) ? (
                <video
                  src={resolvePublicFileUrl(previewItem)}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[70vh] w-full rounded-xl"
                />
              ) : isImage(previewItem) ? (
                <img
                  src={resolvePublicFileUrl(previewItem)}
                  alt={previewItem.title}
                  className="max-h-[70vh] w-auto object-contain rounded-xl"
                />
              ) : isPDF(previewItem) ? (
                <iframe
                  src={resolvePublicFileUrl(previewItem)}
                  title={previewItem.title}
                  className="h-[70vh] w-full bg-white rounded-xl"
                />
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
