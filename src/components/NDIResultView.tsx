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
  History,
  Lock,
  MapPin,
  RefreshCcw,
  Sparkles,
  Tag,
} from 'lucide-react';
import { CLINIC_REFERRAL_INFO } from '../data/ndiScale';
import { NDIAssessmentResult, UserProfile } from '../types/clinical';
import { NDI_LEVEL_GUIDANCE } from '../utils/scoring';

interface NDIResultViewProps {
  result: NDIAssessmentResult;
  profile: UserProfile;
  onStartMcKenzie: () => void;
  onStartDailyGame: () => void;
  onRetakeAssessment: () => void;
  onOpenHistory: () => void;
}

const SPECTRUM_BANDS = [
  { label: '轻度', range: '0-20%', color: '#2C6E58' },
  { label: '中度', range: '21-40%', color: '#C98643' },
  { label: '重度', range: '41-60%', color: '#D0654A' },
  { label: '极重度', range: '61-80%', color: '#B83B3B' },
  { label: '完全', range: '81-100%', color: '#8C1D2C' },
];

export const NDIResultView: React.FC<NDIResultViewProps> = ({
  result,
  profile,
  onStartMcKenzie,
  onStartDailyGame,
  onRetakeAssessment,
  onOpenHistory,
}) => {
  const guidance = NDI_LEVEL_GUIDANCE[result.level];
  const displayName = profile.nickname.trim() ? `${profile.nickname.trim()}，` : '';
  const clampedPct = Math.max(0, Math.min(100, result.percentage));

  return (
    <div className="space-y-5 pb-12">
      {/* BLOCK 1: Score & Classification (Most Prominent) */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E2DED5] bg-white p-6 sm:p-8 shadow-[0_12px_36px_rgba(31,41,38,0.06)]">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full opacity-15 blur-2xl"
          style={{ backgroundColor: guidance.accentHex }}
        />

        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6A7873]">
              NDI 颈椎功能评估结果
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs sm:text-sm font-bold ${guidance.badgeColor}`}
            >
              {guidance.label}（{guidance.rangeLabel}）
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <div className="text-xs text-[#687671]">颈椎功能受损指数</div>
              <div
                className="mt-1 text-5xl sm:text-6xl font-extrabold tracking-tight tabular-nums"
                style={{ color: guidance.accentHex }}
              >
                {result.percentage}
                <span className="text-2xl sm:text-3xl font-bold ml-0.5">%</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#ECE8DF] bg-[#FAF9F5] px-4 py-3 space-y-1">
              <div className="text-xs text-[#697772]">您的 NDI 原始得分</div>
              <div className="text-xl font-bold text-[#1F2926] tabular-nums">
                {result.rawScore} 分
                <span className="ml-2 text-xs font-medium text-[#64726D]">
                  （完成 {result.answeredCount} 题，满分 {result.maxPossibleScore} 分）
                </span>
              </div>
              {result.skippedItems.length > 0 && (
                <div className="text-[11px] text-[#847563]">
                  未计入项：
                  {result.skippedItems
                    .map((s) => `${s.shortTitle}${s.reason === 'na' ? '(不适用)' : '(未答)'}`)
                    .join('、')}
                </div>
              )}
            </div>
          </div>

          {/* 5-Band Clinical Spectrum */}
          <div className="mt-6">
            <div className="relative pt-5">
              <div
                className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-500"
                style={{ left: `${clampedPct}%` }}
              >
                <span
                  className="rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums shadow-sm"
                  style={{ backgroundColor: guidance.accentHex }}
                >
                  {result.percentage}%
                </span>
                <span
                  className="h-2 w-0.5"
                  style={{ backgroundColor: guidance.accentHex }}
                />
              </div>

              <div className="grid grid-cols-5 gap-1 overflow-hidden rounded-full h-2.5">
                {SPECTRUM_BANDS.map((b) => (
                  <div key={b.label} style={{ backgroundColor: b.color }} className="opacity-85" />
                ))}
              </div>

              <div className="mt-1.5 grid grid-cols-5 gap-1 text-center text-[10px] sm:text-[11px] text-[#6B7974]">
                {SPECTRUM_BANDS.map((b) => (
                  <div key={b.label}>
                    <div className="font-semibold text-[#3C4A45]">{b.label}</div>
                    <div className="tabular-nums opacity-80">{b.range}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Lifestyle Tags from Step 1 */}
          <div className="mt-5 flex flex-wrap items-center gap-2 pt-4 border-t border-[#EFECE5]">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#697772]">
              <Tag className="h-3.5 w-3.5" />
              生活画像标签：
            </span>
            {result.userTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#F3F1EB] px-3 py-1 text-xs font-medium text-[#42514B]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* BLOCK 2: One-Line Plain Language Interpretation */}
      <section className="rounded-3xl border border-[#E4E0D8] bg-white/95 p-5 sm:p-6 shadow-[0_6px_20px_rgba(31,41,38,0.03)]">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#2C6E58]">
          结果解读 · 一句话看懂
        </div>
        <p className="mt-2 text-base sm:text-lg font-medium leading-relaxed text-[#1F2926]">
          {displayName}
          {guidance.oneLineExplanation}
        </p>
      </section>

      {/* BLOCK 3: Training Direction & Action Entry */}
      <section className="rounded-3xl border border-[#E4E0D8] bg-white/95 p-5 sm:p-7 shadow-[0_8px_24px_rgba(31,41,38,0.04)] space-y-5">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-[#2C6E58]" />
          <h2 className="text-lg font-bold text-[#1A2622]">您的分层训练方向</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Recommended Do */}
          <div className="rounded-2xl border border-[#D4E6DC] bg-[#F5FAF7] p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-sm font-bold text-[#1E5945]">
              <CheckCircle2 className="h-4 w-4 text-[#2C6E58]" />
              <span>建议做什么</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-[#2F453D]">
              {guidance.primaryDirection}
            </p>
            <p className="text-xs leading-relaxed text-[#486359] pt-1 border-t border-[#DFECE5]">
              <strong>麦肯基模块：</strong>
              {guidance.mckenzieAdvice}
            </p>
          </div>

          {/* Avoid */}
          <div className="rounded-2xl border border-[#EED9D6] bg-[#FFF9F8] p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-sm font-bold text-[#9A312C]">
              <Ban className="h-4 w-4 text-[#B83B3B]" />
              <span>不建议做什么</span>
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm leading-relaxed text-[#573A38]">
              {guidance.doNotList.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C75450]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Reassessment plan */}
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#ECE6D9] bg-[#FCFBF7] px-4 py-3 text-xs sm:text-sm text-[#4A5752]">
          <CalendarClock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#C98643]" />
          <div>
            <strong className="text-[#1F2926]">复评周期：</strong>
            {guidance.reassessmentPlan}
          </div>
        </div>

        {/* Interactive Entry Cards (Gated for Severe+) */}
        {guidance.canStartDailyGame || guidance.canStartMcKenzie ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            {/* McKenzie Card */}
            <div
              className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                guidance.recommendedPrimary === 'mckenzie'
                  ? 'border-[#2C6E58] bg-[#F2F9F5] shadow-[0_6px_20px_rgba(44,110,88,0.1)]'
                  : 'border-[#DFDBD1] bg-[#FAF9F5]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2C6E58]">
                    <Activity className="h-3.5 w-3.5" />
                    麦肯基临床序列引导
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      guidance.recommendedPrimary === 'mckenzie'
                        ? 'bg-[#2C6E58] text-white'
                        : 'bg-[#E7E3D9] text-[#53605B]'
                    }`}
                  >
                    {guidance.recommendedPrimary === 'mckenzie' ? '核心推荐' : '预防可选'}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-bold text-[#1A2622]">
                  坐位序列地图（5 节点）
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#55635E]">
                  头部回缩 → 颈部伸展 → 中立放松 → 左右旋转 → 侧屈(可选)。慢节拍保持、动画示范与 0—10 疼痛自评。
                </p>
              </div>
              <button
                type="button"
                onClick={onStartMcKenzie}
                className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition cursor-pointer ${
                  guidance.recommendedPrimary === 'mckenzie'
                    ? 'bg-[#2C6E58] text-white hover:bg-[#225846]'
                    : 'border border-[#2C6E58] bg-white text-[#235D49] hover:bg-[#EDF6F1]'
                }`}
              >
                <span>进入麦肯基序列训练</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Daily Mobility Game Card */}
            <div
              className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                guidance.recommendedPrimary === 'daily'
                  ? 'border-[#2C6E58] bg-[#F2F9F5] shadow-[0_6px_20px_rgba(44,110,88,0.1)]'
                  : 'border-[#DFDBD1] bg-[#FAF9F5]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B3712D]">
                    <Sparkles className="h-3.5 w-3.5" />
                    日常久坐微放松游戏
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      guidance.recommendedPrimary === 'daily'
                        ? 'bg-[#2C6E58] text-white'
                        : 'bg-[#F5E8D5] text-[#8E561C]'
                    }`}
                  >
                    {guidance.recommendedPrimary === 'daily' ? '主要推荐' : '久坐搭配'}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-bold text-[#1A2622]">
                  工位微风 · 2 分钟舒颈小憩
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#55635E]">
                  轻快温和的即时互动反馈：远眺眨眼、微幅颔首、提肩沉落、左右缓望，适合办公间隙每天 2—3 次。
                </p>
              </div>
              <button
                type="button"
                onClick={onStartDailyGame}
                className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition cursor-pointer ${
                  guidance.recommendedPrimary === 'daily'
                    ? 'bg-[#2C6E58] text-white hover:bg-[#225846]'
                    : 'border border-[#C98643] bg-white text-[#94581B] hover:bg-[#FDF5EA]'
                }`}
              >
                <span>开启日常颈椎活动游戏</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          /* Clinical Safety Lock for Severe / Crippling / Complete (>=41%) */
          <div className="rounded-2xl border-2 border-[#E9BEBE] bg-[#FDF6F6] p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F9DFDF] text-[#A22929]">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#3D1D1D]">
                  已为您安全暂停自主游戏训练
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#664141] leading-relaxed">
                  您当前的 NDI 受损指数为 {result.percentage}%（{guidance.label}），超出居家自我训练建议安全阈值（≤40%）。请优先完成线下康复科或骨科专业评估。
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#DCE6E0] bg-white p-4 space-y-2 text-xs sm:text-sm text-[#354640]">
              <div className="flex items-center gap-1.5 font-bold text-[#1E5340]">
                <Building2 className="h-4 w-4 text-[#2C6E58]" />
                <span>
                  {CLINIC_REFERRAL_INFO.hospitalName} · {CLINIC_REFERRAL_INFO.departments}
                </span>
              </div>
              <div className="flex items-start gap-1.5 text-[#54635E]">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2C6E58]" />
                <span>{CLINIC_REFERRAL_INFO.address}</span>
              </div>
              <div className="flex items-start gap-1.5 text-[#54635E]">
                <Globe2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2C6E58]" />
                <span>{CLINIC_REFERRAL_INFO.globalNote}</span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* BLOCK 4: Personalized Habit Tips + Footer Actions */}
      <section className="rounded-3xl border border-[#E4E0D8] bg-[#FAF8F3] p-5 sm:p-6 space-y-4">
        <div className="text-sm font-bold text-[#1F2926]">基于您基本信息的日常养护贴士</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed text-[#52605B]">
          {(profile.sedentaryTime === '≥6小时' || profile.sedentaryTime === '4—6小时') && (
            <div className="rounded-xl bg-white border border-[#EAE6DD] p-3.5">
              <strong className="text-[#235946]">久坐间断提醒：</strong>
              您日均久坐 {profile.sedentaryTime}，建议每 45 分钟起身接水或站立 1 分钟，配合温和收下巴回中立。
            </div>
          )}
          {(profile.screenTime === '≥6小时' || profile.screenTime === '4—6小时') && (
            <div className="rounded-xl bg-white border border-[#EAE6DD] p-3.5">
              <strong className="text-[#235946]">屏幕高度调整：</strong>
              您日均用屏 {profile.screenTime}，建议垫高显示器使屏幕上沿与视线齐平，看手机时将手机抬高而非低头。
            </div>
          )}
          <div className="rounded-xl bg-white border border-[#EAE6DD] p-3.5">
            <strong className="text-[#235946]">呼吸与放松原则：</strong>
            工作专注时容易不自觉耸肩和屏气，随时提醒自己“呼气、沉肩、微收下巴”。
          </div>
          <div className="rounded-xl bg-white border border-[#EAE6DD] p-3.5">
            <strong className="text-[#235946]">课题与医疗声明：</strong>
            本结果仅作功能分层参考与记录，具体康复方案以课题规范及康复科治疗师审核为准。
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E8E4DB]">
          <button
            type="button"
            onClick={onRetakeAssessment}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D7D2C8] bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#42504B] hover:bg-[#F3F1EC] cursor-pointer"
          >
            <RefreshCcw className="h-3.5 w-3.5" />
            <span>重新填写评估</span>
          </button>
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C6DDD1] bg-[#EFF7F3] px-4 py-2 text-xs sm:text-sm font-semibold text-[#215A46] hover:bg-[#E3F1EA] cursor-pointer"
          >
            <History className="h-3.5 w-3.5" />
            <span>查看评估与训练记录 / 导出</span>
          </button>
        </div>
      </section>
    </div>
  );
};
