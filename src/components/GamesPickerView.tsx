import React from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  ChevronLeft,
  Lock,
  Rocket,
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
    <div className="min-h-[calc(100vh-24px)] px-5 py-5 sm:px-6 space-y-5 pb-10">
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
        <h1 className="text-lg font-extrabold text-[#153152]">训练小游戏</h1>
      </div>

      {isLocked ? (
        <div className="rounded-3xl border-2 border-[#FCA5A5] bg-white p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626]">
              <Lock className="h-5.5 w-5.5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#451212]">
                已为您安全暂停训练小游戏
              </h2>
              <p className="mt-1 text-sm text-[#6E2C2C] leading-relaxed">
                您当前评估处于中重度或存在红旗征象，建议先线下就诊，暂不自行训练。
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F2FAFF] border border-[#BAE6FD] p-4 space-y-1 text-sm text-[#1E3A5F]">
            <div className="flex items-center gap-1.5 font-extrabold text-[#0369A1]">
              <Building2 className="h-4 w-4" />
              <span>{CLINIC_REFERRAL_INFO.hospitalName}</span>
            </div>
            <div className="text-xs text-[#4C6884]">{CLINIC_REFERRAL_INFO.departments}</div>
            <div className="text-xs text-[#5E7690]">{CLINIC_REFERRAL_INFO.address}</div>
          </div>

          <button
            type="button"
            onClick={onGoNDI}
            className="w-full rounded-full bg-[#0284C7] py-3.5 text-sm font-extrabold text-white cursor-pointer"
          >
            前往重新查看或复评
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-center text-sm text-[#546E88]">
            {guidance
              ? `根据您的「${guidance.label}」状态，为您推荐以下护颈游戏`
              : '请选择适合此刻节奏的护颈小游戏'}
          </p>

          {/* Game 1: Starfighter */}
          <article className="overflow-hidden rounded-[26px] border-2 border-[#CBE4F5] bg-white shadow-[0_10px_26px_rgba(14,116,179,0.08)]">
            <div className="relative h-44 bg-[#E6F4FC]">
              <img
                src="./art/card-starfighter-blue.jpg"
                alt="星际护颈战机"
                className="h-full w-full object-cover"
              />
              {guidance?.recommendedPrimary === 'starfighter' && (
                <span className="absolute left-3 top-3 rounded-full bg-[#F97316] px-3 py-1 text-xs font-extrabold text-white shadow-sm">
                  ★ 推荐优先玩
                </span>
              )}
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Rocket className="h-5 w-5 text-[#F97316]" />
                <h2 className="text-lg font-extrabold text-[#153152]">星际护颈战机</h2>
              </div>
              <p className="text-sm text-[#4F6A85] leading-relaxed">
                久坐间隙 1—3 分钟轻松玩，轻轻转头驾驶战机，打断长时间低头。
              </p>
              <button
                type="button"
                onClick={onStartStarfighter}
                className="w-full rounded-full bg-gradient-to-r from-[#FB923C] to-[#F97316] py-3.5 text-base font-extrabold text-white shadow-sm hover:brightness-105 transition inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>开始星际战机</span>
                <ArrowRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </article>

          {/* Game 2: McKenzie Sequence */}
          <article className="overflow-hidden rounded-[26px] border-2 border-[#CBE4F5] bg-white shadow-[0_10px_26px_rgba(14,116,179,0.08)]">
            <div className="relative h-44 bg-[#E6F4FC]">
              <img
                src="./art/hero-relief-blue.jpg"
                alt="麦肯基坐位序列训练"
                className="h-full w-full object-cover"
              />
              {guidance?.recommendedPrimary === 'mckenzie' && (
                <span className="absolute left-3 top-3 rounded-full bg-[#0284C7] px-3 py-1 text-xs font-extrabold text-white shadow-sm">
                  ★ 核心推荐方案
                </span>
              )}
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-[#0284C7]" />
                <h2 className="text-lg font-extrabold text-[#153152]">麦肯基坐位序列</h2>
              </div>
              <p className="text-sm text-[#4F6A85] leading-relaxed">
                慢速、小幅度、无痛 5 步临床序列（回缩 → 伸展 → 放松 → 旋转），跟着动画稳步打卡。
              </p>
              <button
                type="button"
                onClick={onStartMcKenzie}
                className="w-full rounded-full bg-[#0284C7] py-3.5 text-base font-extrabold text-white shadow-sm hover:bg-[#0369A1] transition inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>进入麦肯基序列</span>
                <ArrowRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </article>
        </div>
      )}
    </div>
  );
};
