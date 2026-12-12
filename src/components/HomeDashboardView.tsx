import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BellRing,
  BookOpen,
  CalendarClock,
  ClipboardCheck,
  Download,
  ExternalLink,
  Eye,
  FileImage,
  FileText,
  Gamepad2,
  Hand,
  Lock,
  Newspaper,
  Pin,
  Play,
  Presentation,
  RefreshCw,
  Rocket,
  Search,
  ShieldAlert,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import { CLINIC_REFERRAL_INFO } from '../data/ndiScale';
import {
  NDIAssessmentResult,
  PatientAccount,
  TrainingSessionRecord,
  UserProfile,
} from '../types/clinical';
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
import {
  analyzeLongitudinalProgress,
  hasAnyRedFlag,
  NDI_LEVEL_GUIDANCE,
} from '../utils/scoring';
import { calmAudio } from '../utils/sound';

export type MainTab = 'home' | 'ndi_followup' | 'mckenzie' | 'starfighter';

interface HomeDashboardViewProps {
  account: PatientAccount;
  profile: UserProfile;
  ndiHistory: NDIAssessmentResult[];
  trainingHistory: TrainingSessionRecord[];
  manifest: MaterialsManifest;
  loadingManifest: boolean;
  onRefreshManifest: () => void;
  onNavigate: (tab: MainTab) => void;
}

function isPreviewableImage(item: MaterialItem): boolean {
  const lower = (item.fileName || item.url).toLowerCase();
  return /\.(png|jpe?g|gif|webp|svg)$/i.test(lower) || Boolean(item.mimeType?.startsWith('image/'));
}

function isPreviewablePDF(item: MaterialItem): boolean {
  const lower = (item.fileName || item.url).toLowerCase();
  return lower.endsWith('.pdf') || item.mimeType === 'application/pdf';
}

function isDirectVideo(item: MaterialItem): boolean {
  const lower = (item.fileName || item.url).toLowerCase();
  return /\.(mp4|webm|mov)$/i.test(lower) || Boolean(item.mimeType?.startsWith('video/'));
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

export const HomeDashboardView: React.FC<HomeDashboardViewProps> = ({
  account,
  profile,
  ndiHistory,
  trainingHistory,
  manifest,
  loadingManifest,
  onRefreshManifest,
  onNavigate,
}) => {
  const [postureRelieved, setPostureRelieved] = useState(false);
  const [promoFilter, setPromoFilter] = useState<'matched' | 'all' | MaterialCategory>('all');
  const [promoSearch, setPromoSearch] = useState('');
  const [previewItem, setPreviewItem] = useState<MaterialItem | null>(null);

  const latestNDI = ndiHistory[0] ?? null;
  const redFlagBlocked = hasAnyRedFlag(profile);
  const guidance = latestNDI ? NDI_LEVEL_GUIDANCE[latestNDI.level] : null;
  const isGamesLocked = redFlagBlocked || Boolean(guidance && !guidance.canStartDailyGame);
  const progressInfo = analyzeLongitudinalProgress(ndiHistory);

  const mckenzieCompletedCount = trainingHistory.filter(
    (t) => t.type === 'mckenzie' && !t.stoppedEarlyForDiscomfort
  ).length;
  const totalTrainingCount = trainingHistory.filter((t) => !t.stoppedEarlyForDiscomfort).length;

  // Low-frequency behavioral notification banner (Word Doc Section 3)
  const smartReminder = useMemo(() => {
    if (redFlagBlocked || latestNDI?.level === 'moderate_severe') {
      return {
        tone: 'danger' as const,
        text: '安全触达提示：您当前评估处于中重度或存在红旗征象，请勿自行开展游戏干预，建议尽快预约广医五院康复医学科/骨科线下评估。',
      };
    }
    if (progressInfo.status === 'worsened') {
      return {
        tone: 'warn' as const,
        text: `随访复评提醒：${progressInfo.headline}，建议重新调整康复训练方案并关注线下就诊指引。`,
      };
    }
    if (latestNDI) {
      const daysSinceLastNDI = Math.floor(
        (Date.now() - new Date(latestNDI.timestamp).getTime()) / (1000 * 60 * 60 * 24)
      );
      if (daysSinceLastNDI >= 28) {
        return {
          tone: 'orange' as const,
          text: `长期随访提醒：距您上次 NDI 评估已满 ${daysSinceLastNDI} 天，建议前往「NDI 长期随访」复评一次，看看颈部症状改善情况！`,
        };
      }
    }
    if (trainingHistory.length === 0) {
      return {
        tone: 'blue' as const,
        text: guidance
          ? `分层推荐提醒：系统已根据您的「${guidance.label}」结果匹配好小游戏与广医五院康复宣教内容，今天花 2 分钟开启首次练习吧。`
          : '欢迎使用颈享安康！建议先完成基线 NDI 问卷，系统将为您生成个性化分层训练方案。',
      };
    }
    const daysSinceLastTrain = Math.floor(
      (Date.now() - new Date(trainingHistory[0].timestamp).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (daysSinceLastTrain >= 3) {
      return {
        tone: 'orange' as const,
        text: `温和活动提醒：您已连续 ${daysSinceLastTrain} 天未打卡护颈练习，久坐电脑间隙花 2 分钟活动一下颈部吧。`,
      };
    }
    return {
      tone: 'blue' as const,
      text: `依从性追踪良好：已累计完成 ${totalTrainingCount} 次护颈练习（麦肯基 ${mckenzieCompletedCount} 次），坚持 1·3·6 个月随访复评效果更直观！`,
    };
  }, [
    redFlagBlocked,
    latestNDI,
    progressInfo,
    trainingHistory,
    guidance,
    totalTrainingCount,
    mckenzieCompletedCount,
  ]);

  // Filter Hospital Promo Column items
  const filteredPromoItems = useMemo(() => {
    const q = promoSearch.trim().toLowerCase();
    return manifest.items.filter((item) => {
      if (promoFilter === 'matched' && latestNDI) {
        const targets = item.targetTiers || ['all'];
        if (!targets.includes('all') && !targets.includes(latestNDI.level)) return false;
      } else if (promoFilter !== 'all' && promoFilter !== 'matched') {
        if (item.category !== promoFilter) return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.channelSource || '').toLowerCase().includes(q)
      );
    });
  }, [manifest.items, promoFilter, promoSearch, latestNDI]);

  const handleTogglePostureDemo = () => {
    const next = !postureRelieved;
    setPostureRelieved(next);
    if (next) calmAudio.playNodeComplete();
    else calmAudio.playPhaseStart();
  };

  return (
    <div className="space-y-8 pb-14">
      {/* ===================================================================== */}
      {/* TOP BANNER: SKY-BLUE & ORANGE HAND-INKED STORYBOOK HERO               */}
      {/* ===================================================================== */}
      <section className="sketch-card overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Illustrated Banner Stage */}
          <div className="relative lg:col-span-7 min-h-[240px] sm:min-h-[300px] overflow-hidden border-b-2 lg:border-b-0 lg:border-r-2 border-[#1E3A5F] bg-[#E8F5FD]">
            <img
              src="./art/hero-stiff-blue.jpg"
              alt="手绘插画：久坐低头时颈肩紧绷被小怪手捏住"
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${
                postureRelieved ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
              }`}
            />
            <img
              src="./art/hero-relief-blue.jpg"
              alt="手绘插画：坐直微收下巴后舒颈光环惊退紧绷小怪手"
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${
                postureRelieved ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
              }`}
            />

            {/* Speech Bubble Caption (Strictly clinical & witty, zero copyrighted jargon) */}
            <div className="absolute left-3 top-3 sm:left-4 sm:top-4 z-10 max-w-[270px] sm:max-w-xs">
              <div className="rounded-2xl border-2 border-[#1E3A5F] bg-white/95 px-3.5 py-2 text-xs font-bold text-[#153152] shadow-[3px_3px_0_rgba(30,58,95,0.2)]">
                {postureRelieved
                  ? '✨ “坐直、沉肩、下巴水平微收！颈椎深层稳定肌启动，紧绷感退散！”'
                  : '😣 “久坐低头 1 小时，颈后肌群压力飙升！感觉像有双看不见的手死死捏住后颈…”'}
              </div>
            </div>

            {/* Interactive Posture Toggle Pill */}
            <button
              type="button"
              onClick={handleTogglePostureDemo}
              className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-10 btn-orange inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold cursor-pointer"
            >
              <Hand className="h-3.5 w-3.5" />
              <span>{postureRelieved ? '切回久坐低头对比' : '点我坐直收下巴 · 赶走紧绷感'}</span>
            </button>
          </div>

          {/* Right Clinical Status & Stratified Recommendation Summary */}
          <div className="lg:col-span-5 p-5 sm:p-6 bg-gradient-to-br from-white via-[#F6FBFF] to-[#FFF9F3] flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7DD3FC] bg-[#E0F2FE] px-3 py-0.5 text-[11px] font-bold text-[#0369A1]">
                  <span>受试者档案：{account.participantId}</span>
                </span>
                {guidance && (
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${guidance.badgeColor}`}
                  >
                    {guidance.label}
                  </span>
                )}
              </div>

              <h1 className="font-display-art text-2xl sm:text-3xl font-bold leading-snug text-[#153152]">
                <span className="brand-orange-grad">颈</span>
                <span className="brand-blue-grad">享安康</span>
                <span className="ml-2 font-heading text-base sm:text-lg font-extrabold text-[#1E3A5F]">
                  · {account.displayName}的护颈空间
                </span>
              </h1>

              <p className="text-xs sm:text-sm leading-relaxed text-[#435E7A]">
                {redFlagBlocked
                  ? '【安全前置拦截】您此前勾选了红旗征象，系统已锁定自主训练，请优先前往广医五院康复科/骨科线下评估。'
                  : guidance
                    ? guidance.oneLineExplanation
                    : '您尚未完成基线 NDI 评估，建议先做一次 3 分钟评估，让系统为您精准匹配康复训练方案与小游戏。'}
              </p>
            </div>

            {/* 3 Clinical Metrics (Formal medical terminology only!) */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-[#C6E4F7] bg-white p-2.5 text-center">
                <div className="text-[10px] font-bold text-[#5D7792]">当前 NDI 标准分</div>
                <div className="mt-0.5 text-lg font-extrabold text-[#0284C7] tabular-nums">
                  {latestNDI ? `${latestNDI.equivalentScore50}` : '--'}
                  <span className="text-[10px] font-semibold text-[#647E99]">/50</span>
                </div>
              </div>
              <div className="rounded-xl border border-[#FDBA74]/80 bg-white p-2.5 text-center">
                <div className="text-[10px] font-bold text-[#8A5128]">累计训练打卡</div>
                <div className="mt-0.5 text-lg font-extrabold text-[#EA580C] tabular-nums">
                  {totalTrainingCount}
                  <span className="text-[10px] font-semibold text-[#9A6338] ml-0.5">次</span>
                </div>
              </div>
              <div className="rounded-xl border border-[#C6E4F7] bg-white p-2.5 text-center">
                <div className="text-[10px] font-bold text-[#5D7792]">长期随访记录</div>
                <div className="mt-0.5 text-lg font-extrabold text-[#153152] tabular-nums">
                  {ndiHistory.length}
                  <span className="text-[10px] font-semibold text-[#647E99] ml-0.5">期</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('ndi_followup')}
              className="btn-sky inline-flex w-full items-center justify-center gap-2 py-2.5 text-xs sm:text-sm font-extrabold cursor-pointer"
            >
              <CalendarClock className="h-4 w-4" />
              <span>
                {latestNDI ? '进入 NDI 长期随访（1·3·6月复评与趋势）' : '立即完成基线 NDI 评估'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Low-Frequency Smart Reminder Ribbon */}
        <div
          className={`flex items-start sm:items-center gap-2.5 border-t-2 border-[#1E3A5F]/15 px-5 py-3 text-xs sm:text-sm font-semibold ${
            smartReminder.tone === 'danger'
              ? 'bg-[#FEF2F2] text-[#991B1B]'
              : smartReminder.tone === 'warn' || smartReminder.tone === 'orange'
                ? 'bg-[#FFF7ED] text-[#9A3412]'
                : 'bg-[#F0F9FF] text-[#075985]'
          }`}
        >
          <BellRing className="mt-0.5 sm:mt-0 h-4 w-4 shrink-0 text-[#EA580C]" />
          <span>{smartReminder.text}</span>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* MODULE 1: REHAB MINI-GAMES MODULE (2 GAMES)                           */}
      {/* ===================================================================== */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#1E3A5F] bg-[#E0F2FE] text-[#0284C7] shadow-[2px_3px_0_rgba(30,58,95,0.18)]">
              <Gamepad2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#EA580C]">
                MODULE 01 · 双模式康复干预小游戏
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#153152]">
                康复训练小游戏模块
              </h2>
            </div>
          </div>
          <span className="text-xs font-medium text-[#546E88]">
            游戏化服务于临床逻辑：日常低门槛打断久坐 + 结构化麦肯基序列
          </span>
        </div>

        {isGamesLocked && (
          <div className="rounded-2xl border-2 border-[#FCA5A5] bg-[#FEF2F2] p-4 flex items-start gap-3 text-xs sm:text-sm text-[#991B1B]">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
            <div>
              <strong>安全边界提示：</strong>
              您当前处于中重度功能障碍（NDI ≥ 25分）或存在红旗征象，系统已锁定以下两个自主训练小游戏，请优先前往广医五院康复医学科/骨科接受线下专业评估。
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Game 1: Daily Neck Mobility — Starfighter */}
          <article className="sketch-card overflow-hidden flex flex-col">
            <div className="relative h-52 overflow-hidden border-b-2 border-[#1E3A5F] bg-[#E6F4FC]">
              <img
                src="./art/card-starfighter-blue.jpg"
                alt="日常颈椎活动小游戏：星际护颈战机"
                className="h-full w-full object-cover transition duration-500 hover:scale-105"
              />
              <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                <span className="rounded-full border border-[#1E3A5F] bg-white/95 px-3 py-1 text-xs font-extrabold text-[#0369A1] shadow-xs">
                  小游戏 01 · 日常活动打断久坐
                </span>
                {guidance?.recommendedPrimary === 'starfighter' && !isGamesLocked && (
                  <span className="rounded-full border border-[#7C2D12] bg-[#F97316] px-2.5 py-1 text-xs font-extrabold text-white shadow-xs">
                    ★ 当前分层主推
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
              <div className="space-y-2">
                <h3 className="text-lg font-extrabold text-[#153152] flex items-center gap-2">
                  <Rocket className="h-5 w-5 text-[#EA580C]" />
                  <span>星际护颈战机（日常颈椎活动游戏）</span>
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-[#49637E]">
                  面向“久坐电脑前，想立刻活动 1—3 分钟”的轻快需求。通过前置摄像头体感（或无镜头触控试玩）实现“颈动—屏动”，60 秒内即可获得即时胜任感反馈，轻松打破静态低头姿势。
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-bold">
                  <span className="rounded-lg bg-[#E0F2FE] px-2.5 py-1 text-[#0369A1]">单次 1—3 分钟</span>
                  <span className="rounded-lg bg-[#FFEDD5] px-2.5 py-1 text-[#C2410C]">7 关温和活动</span>
                  <span className="rounded-lg bg-[#F1F5F9] px-2.5 py-1 text-[#475569]">支持触控 / 摄像头</span>
                </div>
              </div>

              <button
                type="button"
                disabled={isGamesLocked}
                onClick={() => onNavigate('starfighter')}
                className={`inline-flex w-full items-center justify-center gap-2 py-3 text-sm font-extrabold ${
                  isGamesLocked
                    ? 'rounded-2xl border-2 border-[#CBD5E1] bg-[#E2E8F0] text-[#64748B] cursor-not-allowed'
                    : 'btn-orange cursor-pointer'
                }`}
              >
                {isGamesLocked ? (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>当前分层暂不开启（请优先线下评估）</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>启动「星际护颈战机」</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </article>

          {/* Game 2: Structured Clinical Sequence — McKenzie */}
          <article className="sketch-card overflow-hidden flex flex-col">
            <div className="relative h-52 overflow-hidden border-b-2 border-[#1E3A5F] bg-[#E6F4FC]">
              <img
                src="./art/hero-relief-blue.jpg"
                alt="麦肯基坐位临床序列训练小游戏"
                className="h-full w-full object-cover transition duration-500 hover:scale-105"
              />
              <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                <span className="rounded-full border border-[#1E3A5F] bg-white/95 px-3 py-1 text-xs font-extrabold text-[#0369A1] shadow-xs">
                  小游戏 02 · 结构化临床序列
                </span>
                {guidance?.recommendedPrimary === 'mckenzie' && !isGamesLocked && (
                  <span className="rounded-full border border-[#7C2D12] bg-[#F97316] px-2.5 py-1 text-xs font-extrabold text-white shadow-xs">
                    ★ 当前分层核心推荐
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
              <div className="space-y-2">
                <h3 className="text-lg font-extrabold text-[#153152] flex items-center gap-2">
                  <Activity className="h-5 w-5 text-[#0284C7]" />
                  <span>麦肯基坐位临床序列训练</span>
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-[#49637E]">
                  有意克制闯关打怪，采用“序列解锁 + 完成度可视化”。严格按<strong>头部回缩 → 颈部伸展 → 中立放松 → 左右旋转 → 温和侧屈（可选）</strong>依次点亮，配动画示范、2—3 秒保持倒计时与 VAS 0—10 疼痛自评。
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-bold">
                  <span className="rounded-lg bg-[#E0F2FE] px-2.5 py-1 text-[#0369A1]">每周 ≥3 天 · 每次 10 分钟</span>
                  <span className="rounded-lg bg-[#DCFCE7] px-2.5 py-1 text-[#15803D]">无痛慢节拍</span>
                  <span className="rounded-lg bg-[#FFEDD5] px-2.5 py-1 text-[#C2410C]">随时不适即停</span>
                </div>
              </div>

              <button
                type="button"
                disabled={isGamesLocked}
                onClick={() => onNavigate('mckenzie')}
                className={`inline-flex w-full items-center justify-center gap-2 py-3 text-sm font-extrabold ${
                  isGamesLocked
                    ? 'rounded-2xl border-2 border-[#CBD5E1] bg-[#E2E8F0] text-[#64748B] cursor-not-allowed'
                    : 'btn-sky cursor-pointer'
                }`}
              >
                {isGamesLocked ? (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>当前分层暂不开启（请优先线下评估）</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>进入麦肯基序列解锁地图</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* MODULE 2: GUANGYI 5TH HOSPITAL EDUCATION & PROMO COLUMN               */}
      {/* (WeChat Official Account Articles, Channels Videos, PPTs & Docs)      */}
      {/* ===================================================================== */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#1E3A5F] bg-[#FFEDD5] text-[#EA580C] shadow-[2px_3px_0_rgba(30,58,95,0.18)]">
              <Newspaper className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284C7]">
                MODULE 02 · 广医五院康复宣教触达与课题资料
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#153152]">
                广医五院公众号推文 · 视频号科普栏目
              </h2>
            </div>
          </div>

          <button
            type="button"
            disabled={loadingManifest}
            onClick={onRefreshManifest}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#B8DAF0] bg-white px-3.5 py-1.5 text-xs font-bold text-[#0369A1] hover:border-[#0284C7] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingManifest ? 'animate-spin' : ''}`} />
            <span>{loadingManifest ? '同步中...' : '刷新最新推文与视频'}</span>
          </button>
        </div>

        {/* Illustrated Promo Header Card */}
        <div className="sketch-card overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] items-center bg-gradient-to-r from-[#EBF7FE] via-white to-[#FFF8F1]">
            <div className="h-40 sm:h-full overflow-hidden border-b-2 sm:border-b-0 sm:border-r-2 border-[#1E3A5F]">
              <img
                src="./art/card-hospital-edu.jpg"
                alt="广医五院康复宣教栏目"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-4 sm:p-5 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E0F2FE] border border-[#7DD3FC] px-2.5 py-0.5 text-[11px] font-bold text-[#0369A1]">
                  <BookOpen className="h-3 w-3" />
                  <span>广州医科大学附属第五医院 · 院外康复健康教育延伸</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFEDD5] border border-[#FDBA74] px-2.5 py-0.5 text-[11px] font-bold text-[#C2410C]">
                  <Video className="h-3 w-3" />
                  <span>实时对接团队后台上传</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-[#3D5875]">
                {manifest.announcement}
              </p>

              {/* Search + Category Pills */}
              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A94AD]" />
                  <input
                    type="text"
                    value={promoSearch}
                    onChange={(e) => setPromoSearch(e.target.value)}
                    placeholder="搜索广医五院推文、视频号科普、麦肯基误区或课题 PPT..."
                    className="w-full rounded-xl border border-[#BEDBF0] bg-white pl-9 pr-3 py-2 text-xs sm:text-sm text-[#153152] placeholder:text-[#8DA4BA] focus:border-[#0284C7] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Filter Strip */}
          <div className="flex flex-wrap gap-2 border-t border-[#D6E9F7] bg-[#F6FBFF] px-4 py-3">
            <button
              type="button"
              onClick={() => setPromoFilter('all')}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                promoFilter === 'all'
                  ? 'border-[#0284C7] bg-[#0284C7] text-white'
                  : 'border-[#C5DDF0] bg-white text-[#2F4E6E] hover:border-[#0284C7]'
              }`}
            >
              全部内容（{manifest.items.length}）
            </button>

            {latestNDI && (
              <button
                type="button"
                onClick={() => setPromoFilter('matched')}
                className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  promoFilter === 'matched'
                    ? 'border-[#EA580C] bg-[#EA580C] text-white'
                    : 'border-[#FDBA74] bg-[#FFF7ED] text-[#C2410C] hover:border-[#EA580C]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>匹配我的分层（{guidance?.label}）</span>
              </button>
            )}

            {(
              [
                'wechat_article',
                'wechat_video',
                'office_relax',
                'mckenzie_tips',
                'neck_education',
                'ppt',
                'clinical',
              ] as MaterialCategory[]
            ).map((cat) => {
              const meta = MATERIAL_CATEGORIES[cat];
              const count = manifest.items.filter((i) => i.category === cat).length;
              if (count === 0 && cat !== 'wechat_article' && cat !== 'wechat_video' && cat !== 'ppt') {
                return null;
              }
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPromoFilter(cat)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    promoFilter === cat
                      ? 'border-[#0284C7] bg-[#0284C7] text-white'
                      : 'border-[#C5DDF0] bg-white text-[#355575] hover:border-[#0284C7]'
                  }`}
                >
                  {meta.shortLabel}（{count}）
                </button>
              );
            })}
          </div>

          {/* Promo Items Grid */}
          <div className="p-4 sm:p-5 bg-white">
            {filteredPromoItems.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-[#C5DDF0] bg-[#F8FCFF] p-8 text-center text-sm text-[#607A94]">
                当前筛选下暂无推文或资料，课题组在管理后台上传后此处将自动更新。
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredPromoItems.map((item) => {
                  const catMeta = MATERIAL_CATEGORIES[item.category] || MATERIAL_CATEGORIES.other;
                  const resolvedUrl = resolvePublicFileUrl(item);
                  const officePreview = resolveAbsoluteUrlForOfficeViewer(item);
                  const isMatchedToUser = Boolean(
                    latestNDI &&
                      item.targetTiers &&
                      item.targetTiers.includes(latestNDI.level)
                  );
                  const canInlineModal =
                    isPreviewableImage(item) || isPreviewablePDF(item) || isDirectVideo(item);
                  const isInternalNDI = item.url === './index.html#ndi';

                  return (
                    <article
                      key={item.id}
                      className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 transition ${
                        isMatchedToUser
                          ? 'border-[#FB923C] bg-gradient-to-br from-[#FFFBF6] to-white shadow-[0_6px_18px_rgba(249,115,22,0.08)]'
                          : 'border-[#CFE5F5] bg-[#FAFDFE] hover:border-[#0EA5E9]'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${catMeta.badgeClass}`}
                          >
                            {item.category === 'wechat_video' ? (
                              <Video className="h-3 w-3" />
                            ) : item.category === 'ppt' ? (
                              <Presentation className="h-3 w-3" />
                            ) : isPreviewableImage(item) ? (
                              <FileImage className="h-3 w-3" />
                            ) : (
                              <FileText className="h-3 w-3" />
                            )}
                            <span>{catMeta.shortLabel}</span>
                          </span>

                          {isMatchedToUser && (
                            <span className="rounded-full bg-[#EA580C] px-2 py-0.5 text-[10px] font-extrabold text-white">
                              匹配当前分层
                            </span>
                          )}

                          {item.pinned && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#E0F2FE] px-2 py-0.5 text-[10px] font-bold text-[#0369A1]">
                              <Pin className="h-2.5 w-2.5" />
                              置顶
                            </span>
                          )}
                        </div>

                        <h3 className="text-sm sm:text-base font-extrabold text-[#153152] leading-snug">
                          {item.title}
                        </h3>

                        {item.channelSource && (
                          <div className="text-[11px] font-semibold text-[#0284C7]">
                            来源：{item.channelSource}
                          </div>
                        )}

                        {item.description && (
                          <p className="text-xs leading-relaxed text-[#526C86]">
                            {item.description}
                          </p>
                        )}

                        {isPreviewableImage(item) && (
                          <button
                            type="button"
                            onClick={() => setPreviewItem(item)}
                            className="block w-full overflow-hidden rounded-xl border border-[#C6E2F5] cursor-pointer"
                          >
                            <img
                              src={resolvedUrl}
                              alt={item.title}
                              className="h-36 w-full object-cover transition hover:scale-105"
                            />
                          </button>
                        )}

                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#7A91A8] tabular-nums">
                          <span>{item.uploader || '广医五院康复宣教'}</span>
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

                      <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E3F0FA]">
                        {isInternalNDI ? (
                          <button
                            type="button"
                            onClick={() => onNavigate('ndi_followup')}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0284C7] px-3 py-2 text-xs font-bold text-white hover:bg-[#0369A1] cursor-pointer"
                          >
                            <ClipboardCheck className="h-3.5 w-3.5" />
                            <span>前往 NDI 长期随访</span>
                          </button>
                        ) : (
                          <>
                            {canInlineModal && (
                              <button
                                type="button"
                                onClick={() => setPreviewItem(item)}
                                className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-[#7DD3FC] bg-[#F0F9FF] px-3 py-2 text-xs font-bold text-[#0369A1] hover:bg-[#E0F2FE] cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                <span>{isDirectVideo(item) ? '在线播放视频' : '页内预览'}</span>
                              </button>
                            )}

                            {officePreview && (
                              <a
                                href={officePreview}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-[#FDBA74] bg-[#FFF7ED] px-3 py-2 text-xs font-bold text-[#C2410C] hover:bg-[#FFEDD5]"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                <span>在线看 PPT/文档</span>
                              </a>
                            )}

                            {item.sourceType === 'file' ? (
                              <a
                                href={resolvedUrl}
                                download={item.fileName || item.title}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#0284C7] px-3 py-2 text-xs font-bold text-white hover:bg-[#0369A1]"
                              >
                                <Download className="h-3.5 w-3.5" />
                                <span>下载原文件</span>
                              </a>
                            ) : (
                              <a
                                href={resolvedUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#0284C7] px-3 py-2 text-xs font-bold text-white hover:bg-[#0369A1]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                <span>
                                  {item.category === 'wechat_video'
                                    ? '前往观看视频'
                                    : item.category === 'wechat_article'
                                      ? '阅读公众号推文'
                                      : '打开资料链接'}
                                </span>
                              </a>
                            )}
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Clinical Safety Footer Card */}
      <section className="sketch-card-soft p-5 text-xs leading-relaxed text-[#4E6984] space-y-1.5">
        <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#153152]">
          <ShieldAlert className="h-4.5 w-4.5 text-[#EA580C]" />
          <span>临床安全边界与科研伦理声明</span>
        </div>
        <p>{CLINIC_REFERRAL_INFO.disclaimer}</p>
        <p className="text-[#69829B]">
          线下专科就诊参考：{CLINIC_REFERRAL_INFO.hospitalName} {CLINIC_REFERRAL_INFO.departments}（
          {CLINIC_REFERRAL_INFO.address}）
        </p>
      </section>

      {/* Inline Preview Modal for Uploaded Images / PDFs / MP4 Videos */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F243D]/70 p-4 backdrop-blur-xs">
          <div className="sketch-card w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b-2 border-[#D4E7F5] bg-[#F2FAFF] px-5 py-3.5">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-extrabold text-[#153152] truncate">
                  {previewItem.title}
                </h3>
                {previewItem.fileName && (
                  <div className="text-[11px] text-[#5B7590] truncate">{previewItem.fileName}</div>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={resolvePublicFileUrl(previewItem)}
                  download={previewItem.fileName || previewItem.title}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl bg-[#0284C7] px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>下载</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="rounded-xl border border-[#B8D9EF] bg-white p-1.5 text-[#1E3A5F] hover:bg-[#E0F2FE] cursor-pointer"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-[#0F172A] p-3 flex items-center justify-center">
              {isPreviewableImage(previewItem) ? (
                <img
                  src={resolvePublicFileUrl(previewItem)}
                  alt={previewItem.title}
                  className="max-h-[75vh] w-auto rounded-lg object-contain"
                />
              ) : isDirectVideo(previewItem) ? (
                <video
                  src={resolvePublicFileUrl(previewItem)}
                  controls
                  playsInline
                  className="max-h-[75vh] w-full rounded-lg bg-black"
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
