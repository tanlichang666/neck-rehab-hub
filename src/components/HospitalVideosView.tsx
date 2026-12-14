import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Play,
  QrCode,
  RefreshCw,
  Video,
  X,
} from 'lucide-react';
import { NECK_SCIENCE_CARDS } from '../data/neckScienceCards';
import { NDIAssessmentResult } from '../types/clinical';
import {
  MATERIAL_CATEGORIES,
  MaterialCategory,
  MaterialItem,
  MaterialsManifest,
} from '../types/materials';
import {
  resolveAssetUrl,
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
  return item.sourceType !== 'wechat_channel' && /\.(png|jpe?g|gif|webp|svg)$/i.test(item.fileName || item.url);
}
function isPDF(item: MaterialItem): boolean {
  return item.sourceType !== 'wechat_channel' && /\.pdf$/i.test(item.fileName || item.url);
}
function isMP4(item: MaterialItem): boolean {
  return item.sourceType !== 'wechat_channel' && /\.(mp4|webm|mov)$/i.test(item.fileName || item.url);
}

export const HospitalVideosView: React.FC<HospitalVideosViewProps> = ({
  manifest,
  latestNDI,
  loading,
  onRefresh,
  onBack,
}) => {
  const [filter, setFilter] = useState<'all' | 'matched' | 'neck_science' | MaterialCategory>('all');
  const [previewItem, setPreviewItem] = useState<MaterialItem | null>(null);
  const [channelModalItem, setChannelModalItem] = useState<MaterialItem | null>(null);
  const [copiedId, setCopiedId] = useState<string>('');
  const [expandedSciId, setExpandedSciId] = useState<string>(NECK_SCIENCE_CARDS[0].id);

  const scienceCards = useMemo(() => {
    if (filter === 'wechat_video' || filter === 'wechat_article') return [];
    if (filter === 'matched' && latestNDI) {
      return NECK_SCIENCE_CARDS.filter(
        (c) => c.targetTiers.includes('all') || c.targetTiers.includes(latestNDI.level)
      );
    }
    return NECK_SCIENCE_CARDS;
  }, [filter, latestNDI]);

  const items = useMemo(() => {
    if (filter === 'neck_science') return [];
    const visible = manifest.items.filter((item) => item.category !== 'ppt');
    return visible.filter((item) => {
      if (filter === 'all') return true;
      if (filter === 'matched' && latestNDI) {
        const tiers = item.targetTiers || ['all'];
        return tiers.includes('all') || tiers.includes(latestNDI.level);
      }
      if (filter === 'wechat_video') {
        return item.category === 'wechat_video' || item.sourceType === 'wechat_channel';
      }
      if (filter === 'wechat_article') {
        return (
          item.sourceType !== 'wechat_channel' &&
          (item.category === 'wechat_article' ||
            item.category === 'office_relax' ||
            item.category === 'neck_education' ||
            item.category === 'mckenzie_tips')
        );
      }
      return item.category === filter;
    });
  }, [manifest.items, filter, latestNDI]);

  const handleCopyKeyword = async (item: MaterialItem) => {
    const kw =
      item.searchKeyword?.trim() ||
      `${item.channelName || '广医附五院'} ${item.title.replace(/【[^】]+】/g, '').trim()}`;
    try {
      await navigator.clipboard.writeText(kw);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(''), 2600);
    } catch {
      // Fallback for older mobile WebViews
      const ta = document.createElement('textarea');
      ta.value = kw;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setCopiedId(item.id);
        window.setTimeout(() => setCopiedId(''), 2600);
      } finally {
        document.body.removeChild(ta);
      }
    }
  };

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

      {/* Editorial Warm Oat Header Banner */}
      <div className="paper-oat px-5 py-4 flex items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#3C6E8A]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D47847]" />
            <span>广州医科大学附属第五医院</span>
          </div>
          <div className="text-[13.5px] text-[#4C4943] leading-relaxed">
            颈椎解剖与循证科普、康复科视频号与公众号推文。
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
            { id: 'neck_science', label: '颈椎科普' },
            { id: 'wechat_video', label: '视频号' },
            { id: 'wechat_article', label: '公众号' },
          ] as { id: 'all' | 'matched' | 'neck_science' | MaterialCategory; label: string }[]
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

      {/* Dedicated Evidence-Based Cervical Spine Micro-Cards (Yang Yiqi) */}
      {scienceCards.length > 0 && (
        <div className="space-y-3">
          {filter === 'all' && (
            <div className="flex items-center justify-between px-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#23495E]">
                <BookOpen className="h-3.5 w-3.5 text-[#3C6E8A]" />
                <span>颈椎解剖与循证科普（站内速读）</span>
              </span>
              <span className="text-[11px] text-[#989389]">点击展开</span>
            </div>
          )}

          {scienceCards.map((card) => {
            const isOpen = expandedSciId === card.id;
            return (
              <article key={card.id} className="paper-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedSciId(isOpen ? '' : card.id)}
                  className="w-full p-4 sm:p-5 text-left space-y-2 hover:bg-[#FAF9F4]/60 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="rounded-lg border border-[#CEE0EA] bg-[#E8F1F5] px-2 py-0.5 font-semibold text-[#23495E]">
                      {card.tag}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#989389]">
                      <span>{card.readMinutes}</span>
                      {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    </span>
                  </div>
                  <h2 className="text-[15px] font-bold text-[#2B2A27] leading-snug">
                    {card.title}
                  </h2>
                  <p className="text-xs text-[#6E6A62] leading-relaxed">{card.summary}</p>
                </button>

                {isOpen && (
                  <div className="border-t border-[#EFEBE1] bg-[#FAF9F4]/75 px-4 sm:px-5 py-4 space-y-3">
                    {card.hasLoadVisual && (
                      <div className="rounded-2xl bg-white border border-[#E6E1D5] p-3.5 space-y-2">
                        <div className="text-[11px] font-semibold text-[#23495E]">
                          低头角度与颈椎承重示意图（约值）
                        </div>
                        <div className="grid grid-cols-5 gap-1.5 items-end text-center pt-1">
                          {[
                            { deg: '0°', kg: '5kg', h: 18, color: '#7FA876' },
                            { deg: '15°', kg: '12kg', h: 32, color: '#8AB2C6' },
                            { deg: '30°', kg: '18kg', h: 46, color: '#F4D57A' },
                            { deg: '45°', kg: '22kg', h: 56, color: '#E29A63' },
                            { deg: '60°', kg: '27kg', h: 68, color: '#C85C54' },
                          ].map((b) => (
                            <div key={b.deg} className="flex flex-col items-center gap-1">
                              <span className="text-[10px] font-bold text-[#2B2A27] tabular-nums">{b.kg}</span>
                              <div
                                className="w-full max-w-[30px] rounded-t-lg"
                                style={{ height: `${b.h}px`, backgroundColor: b.color }}
                              />
                              <span className="text-[10px] text-[#7D786F] tabular-nums">{b.deg}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <ul className="space-y-1.5 text-xs text-[#4C4943] leading-relaxed">
                      {card.keyPoints.map((pt, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3C6E8A]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="text-[11px] text-[#989389] pt-1 border-t border-[#EAE5D9]">
                      {card.evidenceNote}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Airy Editorial List of Hospital Videos & Posts */}
      <div className="space-y-4">
        {items.length === 0 && scienceCards.length === 0 ? (
          <div className="paper-card p-8 text-center text-sm text-[#989389]">
            当前分类下暂无内容
          </div>
        ) : (
          items.map((item) => {
            const meta = MATERIAL_CATEGORIES[item.category] || MATERIAL_CATEGORIES.other;
            const url = resolvePublicFileUrl(item);
            const isWechatChannel = item.sourceType === 'wechat_channel';
            const coverSrc = resolveAssetUrl(item.coverUrl);
            const canModal = isImage(item) || isPDF(item) || isMP4(item);

            return (
              <article key={item.id} className="paper-card overflow-hidden">
                {isWechatChannel && coverSrc ? (
                  <div className="p-4 space-y-3.5">
                    <div className="flex gap-3.5 items-start">
                      {/* Crisp Uncropped Portrait WeChat Channels Cover */}
                      <button
                        type="button"
                        onClick={() => setChannelModalItem(item)}
                        aria-label={`查看视频号：${item.title}`}
                        className="group relative w-[104px] sm:w-[114px] aspect-[3/4] shrink-0 overflow-hidden rounded-2xl border border-[#E6E1D5] bg-[#E8F1F5] shadow-[0_6px_16px_rgba(43,42,39,0.08)] cursor-pointer"
                      >
                        <img
                          src={coverSrc}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                        />
                      </button>

                      {/* Right Editorial Meta & Summary */}
                      <div className="min-w-0 flex-1 space-y-2 pt-0.5">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className={`rounded-lg border px-2 py-0.5 font-semibold ${meta.badgeClass}`}>
                            {meta.shortLabel}
                          </span>
                          {item.pinned && (
                            <span className="rounded-lg bg-[#FDF5DE] px-2 py-0.5 font-semibold text-[#8E4722]">
                              精选
                            </span>
                          )}
                        </div>

                        <h2
                          onClick={() => setChannelModalItem(item)}
                          className="text-[14.5px] font-bold text-[#2B2A27] leading-snug cursor-pointer hover:text-[#3C6E8A] transition"
                        >
                          {item.title}
                        </h2>

                        {item.description && (
                          <p className="text-[12px] text-[#6E6A62] leading-relaxed line-clamp-3">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setChannelModalItem(item)}
                        className="btn-ink flex-1 py-2.5 px-4 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <QrCode className="h-3.5 w-3.5 text-[#F4D57A]" strokeWidth={1.9} />
                        <span>打开视频号观看指引</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopyKeyword(item)}
                        className="btn-apricot py-2.5 px-3.5 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                            <span>已复制</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" strokeWidth={1.9} />
                            <span>复制搜索词</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-5 space-y-3">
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
                      {isWechatChannel ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setChannelModalItem(item)}
                            className="btn-ink flex-1 py-2.5 px-4 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <QrCode className="h-3.5 w-3.5 text-[#F4D57A]" strokeWidth={1.9} />
                            <span>打开视频号观看指引</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleCopyKeyword(item)}
                            className="btn-apricot py-2.5 px-3.5 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            {copiedId === item.id ? (
                              <>
                                <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                                <span>已复制</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" strokeWidth={1.9} />
                                <span>复制搜索词</span>
                              </>
                            )}
                          </button>
                        </>
                      ) : (
                        <>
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

                          {!canModal && url && (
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
                                  : item.category === 'wechat_article' || item.category === 'office_relax'
                                    ? '阅读公众号推文'
                                    : item.sourceType === 'file'
                                      ? '下载文件'
                                      : '打开链接'}
                              </span>
                            </a>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

      {/* WeChat Channels Smart Viewing Guide Modal */}
      {channelModalItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2A27]/65 p-4 backdrop-blur-xs"
          onClick={() => setChannelModalItem(null)}
        >
          <div
            className="w-full max-w-sm max-h-[88vh] flex flex-col rounded-[26px] bg-[#FAF9F4] border border-[#E6E1D5] overflow-hidden shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between px-5 py-3.5 border-b border-[#ECE7DC]">
              <div className="flex items-center gap-2 text-sm font-bold text-[#2B2A27]">
                <Video className="h-4 w-4 text-[#D47847]" />
                <span>微信视频号观看直达</span>
              </div>
              <button
                type="button"
                onClick={() => setChannelModalItem(null)}
                className="rounded-full p-1 text-[#7D786F] hover:bg-[#EFECE3] cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-3.5 overflow-y-auto">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-[#3C6E8A]">
                  视频号：{channelModalItem.channelName || '广医附五院'}
                </div>
                <h3 className="text-[15px] font-bold text-[#2B2A27] leading-snug">
                  {channelModalItem.title}
                </h3>
              </div>

              {/* QR Code if provided by team, otherwise compact crisp cover preview */}
              {channelModalItem.qrCodeUrl ? (
                <div className="rounded-2xl bg-white border border-[#E6E1D5] p-3.5 text-center space-y-2">
                  <img
                    src={resolveAssetUrl(channelModalItem.qrCodeUrl)}
                    alt="微信视频号二维码"
                    className="mx-auto h-40 w-40 rounded-xl object-contain"
                  />
                  <div className="text-xs font-semibold text-[#3C6E8A]">
                    微信内长按识别二维码，直达视频号播放
                  </div>
                </div>
              ) : channelModalItem.coverUrl ? (
                <div className="flex justify-center rounded-2xl bg-white border border-[#E6E1D5] p-3">
                  <img
                    src={resolveAssetUrl(channelModalItem.coverUrl)}
                    alt={channelModalItem.title}
                    className="max-h-52 w-auto rounded-xl object-contain shadow-xs"
                  />
                </div>
              ) : null}

              {/* Companion WeChat Official Account Article Link (if embedded inside a post!) */}
              {channelModalItem.articleUrl && (
                <a
                  href={channelModalItem.articleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-mineral w-full py-3 px-4 text-sm font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>打开含本视频的公众号推文</span>
                </a>
              )}

              {/* One-Tap Copy Search Keyword */}
              <div className="rounded-2xl bg-[#F2EFE5] p-4 space-y-3">
                <div className="text-xs text-[#625F58] space-y-1">
                  <div className="font-semibold text-[#2B2A27]">2 步快速在微信里打开：</div>
                  <div>1. 点击下方复制视频号搜索词：</div>
                  <div className="rounded-lg bg-white px-3 py-1.5 font-semibold text-[#23495E] text-xs select-all">
                    {channelModalItem.searchKeyword ||
                      `${channelModalItem.channelName || '广医附五院'} ${channelModalItem.title}`}
                  </div>
                  <div>2. 打开微信「发现 → 视频号」点右上角搜索粘贴即可观看</div>
                </div>

                <button
                  type="button"
                  onClick={() => void handleCopyKeyword(channelModalItem)}
                  className="btn-apricot w-full py-3 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedId === channelModalItem.id ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={2.2} />
                      <span>已复制，快去微信视频号粘贴搜索吧</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" strokeWidth={1.9} />
                      <span>一键复制视频号搜索词</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Inline Media Lightbox (MP4 / PDF / Poster Images) */}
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
