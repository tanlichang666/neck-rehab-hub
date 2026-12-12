import React from 'react';
import {
  Activity,
  ArrowRight,
  Ban,
  Building2,
  CalendarClock,
  CheckCircle2,
  Compass,
  Globe2,
  Home,
  Lock,
  MapPin,
  RefreshCcw,
  Rocket,
  Tag,
} from 'lucide-react';
import { CLINIC_REFERRAL_INFO } from '../data/ndiScale';
import {
  FOLLOW_UP_STAGE_META,
  NDIAssessmentResult,
  UserProfile,
} from '../types/clinical';
import { NDI_LEVEL_GUIDANCE } from '../utils/scoring';

interface NDIResultViewProps {
  result: NDIAssessmentResult;
  profile: UserProfile;
  onStartMcKenzie: () => void;
  onStartStarfighter: () => void;
  onGoHomeDashboard: () => void;
  onRetakeAssessment: () => void;
}

const SPECTRUM_BANDS = [
  { label: '无残疾/预防', range: '0—4分', color: '#0284C7', widthPct: 10 },
  { label: '轻度', range: '5—14分', color: '#16A34A', widthPct: 20 },
  { label: '中度', range: '15—24分', color: '#EA580C', widthPct: 20 },
  { label: '中重度(转线下)', range: '≥25分', color: '#DC2626', widthPct: 50 },
];

export const NDIResultView: React.FC<NDIResultViewProps> = ({
  result,
  profile,
  onStartMcKenzie,
  onStartStarfighter,
  onGoHomeDashboard,
  onRetakeAssessment,
}) => {
  const guidance = NDI_LEVEL_GUIDANCE[result.level];
  const stageMeta = FOLLOW_UP_STAGE_META[result.followUpStage || 'baseline'];
  const clampedPct = Math.max(0, Math.min(100, result.percentage));

  return (
    <div className="space-y-5">
      {/* BLOCK 1: Score & 4-Tier Self-Management Stratification */}
      <section className="rounded-2xl border-2 border-[#1E3A5F] bg-white p-5 sm:p-7 shadow-[4px_5px_0_rgba(30,58,95,0.12)] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#E0F2FE] px-3 py-1 text-xs font-bold text-[#0369A1]">
              {stageMeta.label}
            </span>
            <span className="text-xs font-semibold text-[#5E7690]">自我管理分层评估结果</span>
          </div>
          <span
            className={`inline-flex items-center rounded-full border-2 px-3.5 py-1 text-xs sm:text-sm font-extrabold ${guidance.badgeColor}`}
          >
            {guidance.label}（{guidance.scoreRangeLabel}）
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-stretch">
          <div className="rounded-2xl border border-[#BAE6FD] bg-[#F2FAFF] p-4">
            <div className="text-xs font-semibold text-[#4B6B8A]">NDI 标准分（50分制）</div>
            <div
              className="mt-1 text-4xl font-extrabold tabular-nums"
              style={{ color: guidance.accentHex }}
            >
              {result.equivalentScore50}
              <span className="text-base font-bold text-[#5E7690] ml-1">/ 50 分</span>
            </div>
            <div className="mt-0.5 text-[11px] text-[#647E99] tabular-nums">
              实答 {result.answeredCount} 题 · 原始分 {result.rawScore}/{result.maxPossibleScore}
            </div>
          </div>

          <div className="rounded-2xl border border-[#FDBA74]/70 bg-[#FFF8F1] p-4">
            <div className="text-xs font-semibold text-[#8A5128]">颈椎功能受损指数</div>
            <div
              className="mt-1 text-4xl font-extrabold tabular-nums"
              style={{ color: guidance.accentHex }}
            >
              {result.percentage}
              <span className="text-xl font-bold ml-0.5">%</span>
            </div>
            <div className="mt-0.5 text-[11px] text-[#8E6240]">
              {result.skippedItems.length > 0
                ? `未计入：${result.skippedItems.map((s) => `${s.shortTitle}(不适用)`).join('、')}`
                : '全部 10 题均已计入分母'}
            </div>
          </div>

          <div className="rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 flex flex-col justify-between">
            <div className="text-xs font-semibold text-[#475569]">系统核心推荐方向</div>
            <div className="mt-1 text-base font-extrabold text-[#153152]">
              {guidance.recommendedPrimary === 'starfighter'
                ? '日常活动游戏为主 + 麦肯基预防'
                : guidance.recommendedPrimary === 'mckenzie'
                  ? '麦肯基临床序列为核心 + 温和辅助'
                  : '安全锁定 · 优先广医五院线下就诊'}
            </div>
            <div className="mt-1 text-[11px] text-[#64748B]">不做临床诊断 · 仅作自我管理建议</div>
          </div>
        </div>

        {/* 4-Band Visual Spectrum (0-4 / 5-14 / 15-24 / >=25) */}
        <div className="pt-4">
          <div className="relative pt-5">
            <div
              className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-500"
              style={{ left: `${clampedPct}%` }}
            >
              <span
                className="rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums shadow-sm whitespace-nowrap"
                style={{ backgroundColor: guidance.accentHex }}
              >
                {result.equivalentScore50}分 ({result.percentage}%)
              </span>
              <span className="h-2 w-0.5" style={{ backgroundColor: guidance.accentHex }} />
            </div>

            <div className="flex gap-1 overflow-hidden rounded-full h-3">
              {SPECTRUM_BANDS.map((b) => (
                <div
                  key={b.label}
                  style={{ backgroundColor: b.color, width: `${b.widthPct}%` }}
                  className="opacity-90"
                />
              ))}
            </div>

            <div className="mt-1.5 flex gap-1 text-[10px] sm:text-[11px] text-[#5B728A]">
              {SPECTRUM_BANDS.map((b) => (
                <div key={b.label} style={{ width: `${b.widthPct}%` }} className="text-center truncate">
                  <div className="font-bold text-[#1E3A5F] truncate">{b.label}</div>
                  <div className="tabular-nums opacity-85">{b.range}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Discomfort & Lifestyle Tags */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E2EFF8]">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#486581]">
            <Tag className="h-3.5 w-3.5 text-[#0284C7]" />
            个人评估标签：
          </span>
          {result.userTags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[#EDF7FD] border border-[#C6E4F7] px-2.5 py-0.5 text-xs font-semibold text-[#1D4E75]"
            >
              {tag}
            </span>
          ))}
        </div>
      </section>

      {/* BLOCK 2: Self-Management Stratification Explanation */}
      <section className="rounded-2xl border-2 border-[#BAE6FD] bg-[#F4FAFF] p-5 space-y-1.5">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7]">
          自我管理分层建议 · 一句话解读
        </div>
        <p className="text-sm sm:text-base font-bold leading-relaxed text-[#153152]">
          {guidance.oneLineExplanation}
        </p>
        <p className="text-xs text-[#4C6884]">{guidance.recommendedPromoSummary}</p>
      </section>

      {/* BLOCK 3: Tailored Rehab Plan & Game Recommendations */}
      <section className="rounded-2xl border-2 border-[#B9DCF2] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-[#0284C7]" />
          <h2 className="text-lg font-extrabold text-[#153152]">为您匹配的康复训练方案与小游戏</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="rounded-2xl border border-[#BAE6FD] bg-[#F2FAFF] p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#0369A1]">
              <CheckCircle2 className="h-4 w-4 text-[#0284C7]" />
              <span>推荐执行方案</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-[#214261]">
              {guidance.primaryDirection}
            </p>
            <p className="text-xs leading-relaxed text-[#3B5E7D] pt-1.5 border-t border-[#D4ECFA]">
              <strong>麦肯基序列：</strong>
              {guidance.mckenzieAdvice}
            </p>
          </div>

          <div className="rounded-2xl border border-[#FECACA] bg-[#FFF8F8] p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#B91C1C]">
              <Ban className="h-4 w-4 text-[#DC2626]" />
              <span>安全边界 · 不建议这样做</span>
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm leading-relaxed text-[#5C3131]">
              {guidance.doNotList.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#DC2626]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs sm:text-sm text-[#78350F]">
          <CalendarClock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#EA580C]" />
          <div>
            <strong>长期随访周期：</strong>
            {guidance.reassessmentPlan}
          </div>
        </div>

        {/* Direct Game Launch or Clinical Safety Lock */}
        {guidance.canStartDailyGame || guidance.canStartMcKenzie ? (
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={onGoHomeDashboard}
              className="btn-sky inline-flex flex-1 items-center justify-center gap-2 px-5 py-3.5 text-sm sm:text-base font-extrabold cursor-pointer"
            >
              <Home className="h-4.5 w-4.5" />
              <span>进入康复主页（小游戏 + 广医五院宣教）</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={
                guidance.recommendedPrimary === 'mckenzie' ? onStartMcKenzie : onStartStarfighter
              }
              className="btn-orange inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-extrabold cursor-pointer"
            >
              {guidance.recommendedPrimary === 'mckenzie' ? (
                <>
                  <Activity className="h-4.5 w-4.5" />
                  <span>立即开始麦肯基训练</span>
                </>
              ) : (
                <>
                  <Rocket className="h-4.5 w-4.5" />
                  <span>立即试玩星际护颈战机</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-[#FCA5A5] bg-[#FEF2F2] p-5 space-y-3.5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#B91C1C]">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#451212]">
                  安全边界触发：暂不启动游戏干预，请优先线下就诊
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#6E2C2C] leading-relaxed">
                  您当前 NDI 标准分为 {result.equivalentScore50} 分（≥25 分中重度阈值），系统已自动锁定自主训练小游戏，保障您的颈椎安全。
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#BAE6FD] bg-white p-4 space-y-1.5 text-xs sm:text-sm text-[#1E3A5F]">
              <div className="flex items-center gap-1.5 font-extrabold text-[#0369A1]">
                <Building2 className="h-4 w-4 text-[#0284C7]" />
                <span>
                  {CLINIC_REFERRAL_INFO.hospitalName} · {CLINIC_REFERRAL_INFO.departments}
                </span>
              </div>
              <div className="flex items-start gap-1.5 text-[#475569]">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0284C7]" />
                <span>{CLINIC_REFERRAL_INFO.address}</span>
              </div>
              <div className="flex items-start gap-1.5 text-[#475569]">
                <Globe2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0284C7]" />
                <span>{CLINIC_REFERRAL_INFO.globalNote}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onGoHomeDashboard}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#0284C7] bg-white px-4 py-2 text-xs sm:text-sm font-bold text-[#0369A1] hover:bg-[#F0F9FF] cursor-pointer"
            >
              <Home className="h-4 w-4" />
              <span>返回主页浏览广医五院科普宣教</span>
            </button>
          </div>
        )}
      </section>

      {/* Footer Quick Re-assess */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E7690] px-1">
        <span>
          {profile.discomfortAreas.length > 0
            ? `已记录主诉不适部位：${profile.discomfortAreas.join('、')}`
            : '提示：建议每隔 1/3/6 个月定期在「NDI 长期随访」复评，动态调整训练方案'}
        </span>
        <button
          type="button"
          onClick={onRetakeAssessment}
          className="inline-flex items-center gap-1 font-bold text-[#0284C7] hover:underline cursor-pointer"
        >
          <RefreshCcw className="h-3.5 w-3.5" />
          <span>重新填写本次评估</span>
        </button>
      </div>
    </div>
  );
};
