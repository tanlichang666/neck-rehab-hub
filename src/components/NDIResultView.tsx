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
      <section className="cream-panel p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[#8E877C]">{stageMeta.label}</span>
          <span className="rounded-xl bg-white border border-[#EAE4D8] px-3 py-1 text-xs font-medium text-[#3B3732]">
            {guidance.label}（{guidance.scoreRangeLabel}）
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white p-4 border border-[#EFEAE0]">
            <div className="text-xs text-[#8E877C]">NDI 标准分</div>
            <div className="mt-1 font-editorial text-3xl font-semibold text-[#2F5B6D] tabular-nums">
              {result.equivalentScore50}
              <span className="text-sm font-normal text-[#9E978C] ml-1">/ 50</span>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-4 border border-[#EFEAE0]">
            <div className="text-xs text-[#8E877C]">受损指数</div>
            <div className="mt-1 font-editorial text-3xl font-semibold text-[#6A4F29] tabular-nums">
              {result.percentage}
              <span className="text-base font-normal ml-0.5">%</span>
            </div>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[#57524A]">{guidance.oneLineExplanation}</p>
      </section>

      {/* Recommendations */}
      <section className="cream-card p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="rounded-2xl bg-[#F4F8FA] p-4 space-y-2">
            <div className="flex items-center gap-1.5 font-semibold text-[#2F5B6D]">
              <CheckCircle2 className="h-4 w-4" strokeWidth={1.7} />
              <span>自我管理建议</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-[#4F626B]">
              {guidance.primaryDirection}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FCF6F6] p-4 space-y-2">
            <div className="flex items-center gap-1.5 font-semibold text-[#9C4444]">
              <Ban className="h-4 w-4" strokeWidth={1.7} />
              <span>不建议这样做</span>
            </div>
            <ul className="space-y-1 text-xs sm:text-sm text-[#7A5757]">
              {guidance.doNotList.map((item) => (
                <li key={item}>· {item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-2xl bg-[#FAF6EE] px-4 py-3 text-xs text-[#6E5C42]">
          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7A4C]" strokeWidth={1.6} />
          <span>{guidance.reassessmentPlan}</span>
        </div>

        {!isSevere ? (
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={onGoHomeDashboard}
              className="btn-soft-blue flex-1 py-3 px-5 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Home className="h-4 w-4" strokeWidth={1.7} />
              <span>返回首页</span>
            </button>
            <button
              type="button"
              onClick={
                guidance.recommendedPrimary === 'mckenzie' ? onStartMcKenzie : onStartStarfighter
              }
              className="btn-soft-butter flex-1 py-3 px-5 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Activity className="h-4 w-4" strokeWidth={1.7} />
              <span>
                {guidance.recommendedPrimary === 'mckenzie' ? '去练麦肯基序列' : '去玩星际护颈战机'}
              </span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#EED5D5] bg-[#FCF7F7] p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#9C4444]">
              <Lock className="h-4 w-4" strokeWidth={1.7} />
              <span>安全边界已生效 · 暂不启动自主游戏训练</span>
            </div>
            <div className="rounded-xl bg-white p-3.5 text-xs text-[#59534B] space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-[#2F5B6D]">
                <Building2 className="h-4 w-4" strokeWidth={1.6} />
                <span>
                  {CLINIC_REFERRAL_INFO.hospitalName} · {CLINIC_REFERRAL_INFO.departments}
                </span>
              </div>
              <div className="flex items-start gap-1.5 text-[#857E73]">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                <span>{CLINIC_REFERRAL_INFO.address}</span>
              </div>
            </div>
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#948D82] px-1">
        <span>
          {profile.discomfortAreas.length > 0
            ? `已记录不适：${profile.discomfortAreas.slice(0, 3).join('、')}`
            : '建议按 1 / 3 / 6 个月定期复评'}
        </span>
        <button
          type="button"
          onClick={onRetakeAssessment}
          className="inline-flex items-center gap-1 text-[#4E7B8E] hover:underline cursor-pointer"
        >
          <RefreshCcw className="h-3.5 w-3.5" strokeWidth={1.7} />
          <span>重新测评</span>
        </button>
      </div>
    </div>
  );
};
