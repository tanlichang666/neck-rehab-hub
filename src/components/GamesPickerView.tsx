import React from 'react';
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  Lock,
} from 'lucide-react';
import { CLINIC_REFERRAL_INFO } from '../data/ndiScale';
import { NDIAssessmentResult, UserProfile } from '../types/clinical';
import { hasAnyRedFlag, NDI_LEVEL_GUIDANCE } from '../utils/scoring';
import { GameSpotIllustration } from './EditorialIllustrations';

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
        <h1 className="text-[17px] font-semibold text-[#2B2A27]">颈椎守护训练</h1>
      </div>

      {isLocked ? (
        <div className="paper-oat p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBF0EE] text-[#C85C54]">
              <Lock className="h-4.5 w-4.5" strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#2B2A27]">已为您暂缓训练小游戏</h2>
              <p className="mt-1.5 text-sm text-[#625F58] leading-relaxed">
                当前测评提示中重度或存在红旗征象，建议先前往线下医院专科评估，暂不自行开展游戏训练。
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-4 space-y-1 text-xs text-[#4C4943]">
            <div className="flex items-center gap-1.5 font-semibold text-[#3C6E8A]">
              <Building2 className="h-4 w-4" strokeWidth={1.7} />
              <span>{CLINIC_REFERRAL_INFO.hospitalName}</span>
            </div>
            <div>{CLINIC_REFERRAL_INFO.departments}</div>
            <div className="text-[#858077]">{CLINIC_REFERRAL_INFO.address}</div>
          </div>

          <button
            type="button"
            onClick={onGoNDI}
            className="btn-ink w-full py-3.5 text-sm font-medium cursor-pointer"
          >
            查看评估报告与随访指引
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          <p className="text-center text-xs text-[#8E897F] tracking-wide">
            {guidance
              ? `当前分层「${guidance.label}」· 轻缓无痛完成即可`
              : '选择适合此刻节奏的护颈训练模式'}
          </p>

          {/* Game 1: Starfighter */}
          <article className="paper-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-1">
                {guidance?.recommendedPrimary === 'starfighter' && (
                  <span className="inline-block rounded-lg bg-[#FDF5DE] px-2.5 py-0.5 text-[11px] font-semibold text-[#8E4722]">
                    当前分层优先推荐
                  </span>
                )}
                <h2 className="text-[18px] font-bold text-[#2B2A27]">星际护颈战机</h2>
                <div className="text-xs text-[#989389]">日常微活动 · 单次 1—3 分钟</div>
              </div>
              <GameSpotIllustration type="starfighter" />
            </div>

            <p className="text-[14px] text-[#625F58] leading-relaxed">
              久坐间隙轻松玩一会儿，通过温和转头驾驶战机，快速打断长时间屏幕低头。
            </p>

            <button
              type="button"
              onClick={onStartStarfighter}
              className="btn-apricot w-full py-3.5 text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>开始星际护颈战机</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.9} />
            </button>
          </article>

          {/* Game 2: McKenzie Sequence */}
          <article className="paper-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-1">
                {guidance?.recommendedPrimary === 'mckenzie' && (
                  <span className="inline-block rounded-lg bg-[#E8F1F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#23495E]">
                    当前分层核心推荐
                  </span>
                )}
                <h2 className="text-[18px] font-bold text-[#2B2A27]">麦肯基坐位序列</h2>
                <div className="text-xs text-[#989389]">临床 5 步序列 · 慢速保持</div>
              </div>
              <GameSpotIllustration type="mckenzie" />
            </div>

            <p className="text-[14px] text-[#625F58] leading-relaxed">
              按头部回缩、温和伸展、中立放松、左右旋转临床顺序点亮，配有动画节拍与 VAS 疼痛自评。
            </p>

            <button
              type="button"
              onClick={onStartMcKenzie}
              className="btn-ink w-full py-3.5 text-[15px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>进入麦肯基坐位序列</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.9} />
            </button>
          </article>
        </div>
      )}
    </div>
  );
};
