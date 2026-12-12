import React from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  ChevronLeft,
  Compass,
  Lock,
} from 'lucide-react';
import { CLINIC_REFERRAL_INFO } from '../data/ndiScale';
import { NDIAssessmentResult, UserProfile } from '../types/clinical';
import { hasAnyRedFlag, NDI_LEVEL_GUIDANCE } from '../utils/scoring';

interface GamesPickerViewProps {
  profile: UserProfile;
  latestNDI: NDIAssessmentResult | null;
  onStartStarfighter: () => void;
  onStartMcKenzie: () => void;
  onGoNDI: () => void;
  onBack: () => void;
}

export const GamesPickerView: React.FC<GamesPickerViewProps> = ({
  profile,
  latestNDI,
  onStartStarfighter,
  onStartMcKenzie,
  onGoNDI,
  onBack,
}) => {
  const redFlag = hasAnyRedFlag(profile);
  const guidance = latestNDI ? NDI_LEVEL_GUIDANCE[latestNDI.level] : null;
  const isLocked = redFlag || Boolean(guidance && !guidance.canStartDailyGame);

  return (
    <div className="min-h-[calc(100vh-24px)] px-7 py-7 sm:px-8 space-y-7 pb-12">
      {/* Top Bar */}
      <div className="relative flex items-center justify-center py-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回首页"
          className="absolute left-0 flex h-8 w-8 items-center justify-center rounded-full border border-[#D8D0C3] text-[#4E4942] hover:bg-[#F2EDE4] transition cursor-pointer"
        >
          <ChevronLeft className="h-4.5 w-4.5" strokeWidth={1.7} />
        </button>
        <h1 className="text-[17px] font-semibold text-[#33302C]">训练小游戏</h1>
      </div>

      {isLocked ? (
        <div className="cream-card p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F7E6E6] text-[#9C4444]">
              <Lock className="h-4.5 w-4.5" strokeWidth={1.7} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#33302C]">已为您暂缓训练小游戏</h2>
              <p className="mt-1.5 text-sm text-[#7A746B] leading-relaxed">
                当前测评提示中重度或存在红旗征象，建议先线下就诊，暂不自行开展游戏训练。
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F4F0E7] p-4 space-y-1 text-xs text-[#5A544C]">
            <div className="flex items-center gap-1.5 font-semibold text-[#2F5B6D]">
              <Building2 className="h-4 w-4" strokeWidth={1.6} />
              <span>{CLINIC_REFERRAL_INFO.hospitalName}</span>
            </div>
            <div>{CLINIC_REFERRAL_INFO.departments}</div>
            <div className="text-[#8A8378]">{CLINIC_REFERRAL_INFO.address}</div>
          </div>

          <button
            type="button"
            onClick={onGoNDI}
            className="btn-soft-blue w-full py-3.5 text-sm font-semibold cursor-pointer"
          >
            前往查看评估与随访
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          <p className="text-center text-xs text-[#8E877C] tracking-wide">
            {guidance
              ? `当前分层「${guidance.label}」· 轻缓无痛完成即可`
              : '选择适合此刻节奏的护颈小游戏'}
          </p>

          {/* Game 1: Starfighter */}
          <article className="cream-card p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F4E6CC] text-[#6A4F29]">
                  <Compass className="h-5 w-5" strokeWidth={1.6} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#33302C]">星际护颈战机</h2>
                  <div className="text-xs text-[#948D82] mt-0.5">日常活动 · 单次 1—3 分钟</div>
                </div>
              </div>
              {guidance?.recommendedPrimary === 'starfighter' && (
                <span className="rounded-xl bg-[#F4E6CC] px-2.5 py-1 text-[11px] font-medium text-[#6A4F29]">
                  推荐优先
                </span>
              )}
            </div>

            <p className="text-sm text-[#6E685F] leading-relaxed">
              久坐间隙轻松玩一会儿，通过温和转头驾驶战机，快速打断长时间低头。
            </p>

            <button
              type="button"
              onClick={onStartStarfighter}
              className="btn-soft-butter w-full py-3 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>开始星际战机</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
            </button>
          </article>

          {/* Game 2: McKenzie Sequence */}
          <article className="cream-card p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DCEBF2] text-[#2F5B6D]">
                  <Activity className="h-5 w-5" strokeWidth={1.6} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#33302C]">麦肯基坐位序列</h2>
                  <div className="text-xs text-[#948D82] mt-0.5">临床 5 步序列 · 慢速保持</div>
                </div>
              </div>
              {guidance?.recommendedPrimary === 'mckenzie' && (
                <span className="rounded-xl bg-[#DCEBF2] px-2.5 py-1 text-[11px] font-medium text-[#2F5B6D]">
                  核心推荐
                </span>
              )}
            </div>

            <p className="text-sm text-[#6E685F] leading-relaxed">
              按头部回缩、温和伸展、中立放松、左右旋转顺序点亮，慢节拍无痛打卡。
            </p>

            <button
              type="button"
              onClick={onStartMcKenzie}
              className="btn-soft-blue w-full py-3 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>进入麦肯基序列</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
            </button>
          </article>
        </div>
      )}
    </div>
  );
};
