import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  Download,
  ExternalLink,
  Eye,
  Play,
  RefreshCw,
  Video,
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
    <div className="min-h-[calc(100vh-24px)] px-5 py-5 sm:px-6 space-y-5 pb-12">
      {/* Top Bar */}
      <div className="relative flex items-center justify-center py-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回首页"
          className="absolute left-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#1E3A5F] text-[#153152] hover:bg-[#E0F2FE] cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-extrabold text-[#153152]">广医五院科普视频</h1>
        <button
          type="button"
          onClick={onRefresh}
          aria-label="刷新"
          className="absolute right-0 flex h-9 w-9 items-center justify-center rounded-full text-[#0369A1] hover:bg-[#E0F2FE] cursor-pointer"
        >
          <RefreshCw className={`h-4.5 w-4.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Simple Hospital Banner */}
      <div className="overflow-hidden rounded-[24px] border-2 border-[#CBE4F5] bg-white shadow-xs">
        <img
          src="./art/card-hospital-edu.jpg"
          alt="广医五院康复宣教"
          className="h-36 w-full object-cover"
        />
        <div className="px-4 py-3 text-xs sm:text-sm font-semibold text-[#3C5875]">
          广州医科大学附属第五医院 · 康复科普视频、公众号推文与课题资料
        </div>
      </div>

      {/* Clean Large Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition cursor-pointer ${
            filter === 'all'
              ? 'bg-[#153152] text-white'
              : 'bg-white border border-[#CBE4F5] text-[#355575]'
          }`}
        >
          全部
        </button>
        {latestNDI && (
          <button
            type="button"
            onClick={() => setFilter('matched')}
            className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition cursor-pointer ${
              filter === 'matched'
                ? 'bg-[#F97316] text-white'
                : 'bg-[#FFF7ED] border border-[#FDBA74] text-[#C2410C]'
            }`}
          >
            推荐给我
          </button>
        )}
        <button
          type="button"
          onClick={() => setFilter('wechat_video')}
          className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition cursor-pointer ${
            filter === 'wechat_video'
              ? 'bg-[#0284C7] text-white'
              : 'bg-white border border-[#CBE4F5] text-[#355575]'
          }`}
        >
          视频号科普
        </button>
        <button
          type="button"
          onClick={() => setFilter('wechat_article')}
          className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition cursor-pointer ${
            filter === 'wechat_article'
              ? 'bg-[#0284C7] text-white'
              : 'bg-white border border-[#CBE4F5] text-[#355575]'
          }`}
        >
          公众号推文
        </button>
        <button
          type="button"
          onClick={() => setFilter('ppt')}
          className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition cursor-pointer ${
            filter === 'ppt'
              ? 'bg-[#0284C7] text-white'
              : 'bg-white border border-[#CBE4F5] text-[#355575]'
          }`}
        >
          课题 PPT
        </button>
      </div>

      {/* Clean Elder-Friendly List */}
      <div className="space-y-3.5">
        {items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#B9DCF2] bg-white p-8 text-center text-sm text-[#647E99]">
            暂无该分类下的科普内容
          </div>
        ) : (
          items.map((item) => {
            const meta = MATERIAL_CATEGORIES[item.category] || MATERIAL_CATEGORIES.other;
            const url = resolvePublicFileUrl(item);
            const officeUrl = resolveAbsoluteUrlForOfficeViewer(item);
            const canModal = isImage(item) || isPDF(item) || isMP4(item);

            return (
              <article
                key={item.id}
                className="rounded-[24px] border-2 border-[#D4E9F7] bg-white p-4 sm:p-5 shadow-[0_6px_18px_rgba(14,116,179,0.06)] space-y-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}>
                    {meta.shortLabel}
                  </span>
                  {item.channelSource && (
                    <span className="text-[11px] font-semibold text-[#5E7690]">
                      {item.channelSource}
                    </span>
                  )}
                </div>

                <h2 className="text-base font-extrabold text-[#153152] leading-snug">
                  {item.title}
                </h2>

                {item.description && (
                  <p className="text-xs sm:text-sm text-[#546E88] leading-relaxed">
                    {item.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  {canModal && (
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0284C7] py-2.5 px-4 text-sm font-extrabold text-white hover:bg-[#0369A1] cursor-pointer"
                    >
                      {isMP4(item) ? <Play className="h-4 w-4 fill-current" /> : <Eye className="h-4 w-4" />}
                      <span>{isMP4(item) ? '立即播放视频' : '直接查看'}</span>
                    </button>
                  )}

                  {officeUrl && (
                    <a
                      href={officeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FFF7ED] border border-[#FDBA74] py-2.5 px-4 text-sm font-extrabold text-[#C2410C]"
                    >
                      <Eye className="h-4 w-4" />
                      <span>在线预览 PPT</span>
                    </a>
                  )}

                  {!canModal && (
                    <a
                      href={url}
                      download={item.sourceType === 'file' ? item.fileName || item.title : undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0284C7] py-2.5 px-4 text-sm font-extrabold text-white hover:bg-[#0369A1]"
                    >
                      {item.category === 'wechat_video' ? (
                        <Video className="h-4 w-4" />
                      ) : item.sourceType === 'file' ? (
                        <Download className="h-4 w-4" />
                      ) : (
                        <ExternalLink className="h-4 w-4" />
                      )}
                      <span>
                        {item.category === 'wechat_video'
                          ? '打开视频号观看'
                          : item.category === 'wechat_article'
                            ? '阅读公众号推文'
                            : item.sourceType === 'file'
                              ? '下载查看文件'
                              : '打开查看'}
                      </span>
                    </a>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Inline Media Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F243D]/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-3xl bg-white overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#DCECF7]">
              <h3 className="text-sm font-extrabold text-[#153152] truncate pr-3">
                {previewItem.title}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-full p-1.5 text-[#546E88] hover:bg-[#E0F2FE] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="bg-black p-2 flex items-center justify-center">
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
