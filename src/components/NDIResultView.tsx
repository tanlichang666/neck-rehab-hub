import React from 'react';
import {
  Activity,
  ArrowRight,
  Ban,
  Building2,
  CalendarClock,
  CheckCircle2,
  Home,
  Lock,
  MapPin,
  RefreshCcw,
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
  const isSevere = result.level === 'moderate_severe';

  return (
    <div className="space-y-5">
      {/* Score Summary */}
      <section className="paper-oat p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#7D786F]">{stageMeta.label}</span>
          <span className={`rounded-xl border px-3 py-1 text-xs font-semibold ${guidance.badgeColor}`}>
            {guidance.label}（{guidance.scoreRangeLabel}）
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white p-4">
            <div className="text-xs text-[#8E897F]">NDI 标准分</div>
            <div className="mt-1 text-3xl font-bold text-[#23495E] tabular-nums">
              {result.equivalentScore50}
              <span className="text-sm font-normal text-[#989389] ml-1">/ 50</span>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-4">
            <div className="text-xs text-[#8E897F]">受损指数</div>
            <div className="mt-1 text-3xl font-bold text-[#8E4722] tabular-nums">
              {result.percentage}
              <span className="text-base font-normal ml-0.5">%</span>
            </div>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[#4C4943]">{guidance.oneLineExplanation}</p>
      </section>

      {/* Recommendations */}
      <section className="paper-card p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="rounded-2xl bg-[#E8F1F5]/65 p-4 space-y-2">
            <div className="flex items-center gap-1.5 font-semibold text-[#23495E]">
              <CheckCircle2 className="h-4 w-4 text-[#3C6E8A]" strokeWidth={1.8} />
              <span>自我管理建议</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-[#395565]">
              {guidance.primaryDirection}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FBF0EE]/75 p-4 space-y-2">
            <div className="flex items-center gap-1.5 font-semibold text-[#963B35]">
              <Ban className="h-4 w-4 text-[#C85C54]" strokeWidth={1.8} />
              <span>不建议这样做</span>
            </div>
            <ul className="space-y-1 text-xs sm:text-sm text-[#7A4B47]">
              {guidance.doNotList.map((item) => (
                <li key={item}>· {item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-2xl bg-[#FDF5DE]/80 px-4 py-3 text-xs text-[#6B501B]">
          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[#D47847]" strokeWidth={1.7} />
          <span>{guidance.reassessmentPlan}</span>
        </div>

        {!isSevere ? (
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={onGoHomeDashboard}
              className="btn-paper flex-1 py-3 px-5 text-sm font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Home className="h-4 w-4" strokeWidth={1.8} />
              <span>返回首页</span>
            </button>
            <button
              type="button"
              onClick={
                guidance.recommendedPrimary === 'mckenzie' ? onStartMcKenzie : onStartStarfighter
              }
              className="btn-apricot flex-1 py-3 px-5 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Activity className="h-4 w-4" strokeWidth={1.8} />
              <span>
                {guidance.recommendedPrimary === 'mckenzie' ? '去练麦肯基序列' : '去玩星际护颈战机'}
              </span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#EACBC6] bg-[#FBF0EE]/70 p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#963B35]">
              <Lock className="h-4 w-4 text-[#C85C54]" strokeWidth={1.8} />
              <span>安全边界已生效 · 暂不启动自主游戏训练</span>
            </div>
            <div className="rounded-xl bg-white p-3.5 text-xs text-[#4C4943] space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-[#3C6E8A]">
                <Building2 className="h-4 w-4" strokeWidth={1.7} />
                <span>
                  {CLINIC_REFERRAL_INFO.hospitalName} · {CLINIC_REFERRAL_INFO.departments}
                </span>
              </div>
              <div className="flex items-start gap-1.5 text-[#7D786F]">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3C6E8A]" strokeWidth={1.7} />
                <span>{CLINIC_REFERRAL_INFO.address}</span>
              </div>
            </div>
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8E897F] px-1">
        <span>
          {profile.discomfortAreas.length > 0
            ? `已记录不适：${profile.discomfortAreas.slice(0, 3).join('、')}`
            : '建议按 1 / 3 / 6 个月定期复评'}
        </span>
        <button
          type="button"
          onClick={onRetakeAssessment}
          className="inline-flex items-center gap-1 font-medium text-[#3C6E8A] hover:underline cursor-pointer"
        >
          <RefreshCcw className="h-3.5 w-3.5" strokeWidth={1.8} />
          <span>重新测评</span>
        </button>
      </div>
    </div>
  );
};
