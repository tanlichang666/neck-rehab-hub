import React from 'react';
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  ClipboardCheck,
  Lock,
  ShieldAlert,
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
    <div className="min-h-[calc(100vh-48px)] px-6 py-7 sm:px-8 space-y-5 pb-12 animate-fade-up">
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
        <h1 className="text-[17px] font-semibold text-[#2B2A27]">护颈操与体感训练</h1>
      </div>

      {isLocked ? (
        <div className="paper-oat p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBF0EE] text-[#C85C54]">
              <Lock className="h-4.5 w-4.5" strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#2B2A27]">已暂缓自主训练</h2>
              <p className="mt-1.5 text-sm text-[#625F58] leading-relaxed">
                当前测评提示中重度或存在红旗征象，请先到线下医院专科评估，暂不自行跟练。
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
            查看评估报告与就诊指引
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Safety-First Pre-Assessment Banner if user skipped testing (Huang Minglei) */}
          {!latestNDI && (
            <div className="rounded-2xl border border-[#EACBC6] bg-[#FBF0EE]/75 p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#C85C54]" strokeWidth={1.9} />
                <div className="space-y-1">
                  <div className="text-sm font-bold text-[#4A2522]">
                    建议先完成 1 分钟颈椎安全测试
                  </div>
                  <p className="text-xs text-[#7F5652] leading-relaxed">
                    若存在手麻无力、行走踩棉花感或外伤后疼痛，不适合自行训练。先测一测更安全。
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onGoNDI}
                className="btn-ink w-full py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ClipboardCheck className="h-4 w-4 text-[#F4D57A]" />
                <span>先做 1 分钟颈椎安全测试（推荐）</span>
              </button>
            </div>
          )}

          {guidance && (
            <p className="text-center text-xs text-[#8E897F] tracking-wide">
              当前分层「{guidance.label}」· 慢速无痛完成即可
            </p>
          )}

          {/* Mode 1: Starfighter (Anti-Flexion 6-Stage Face Tracking) */}
          <article className="paper-card p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-1">
                {guidance?.recommendedPrimary === 'starfighter' && (
                  <span className="inline-block rounded-lg bg-[#FDF5DE] px-2.5 py-0.5 text-[11px] font-semibold text-[#8E4722]">
                    推荐优先
                  </span>
                )}
                <h2 className="text-[17.5px] font-bold text-[#2B2A27]">星际护颈战机（人脸体感）</h2>
                <div className="text-xs text-[#989389]">实时识别人脸 · 6 关无低头版 · 1—3 分钟</div>
              </div>
              <GameSpotIllustration type="starfighter" />
            </div>

            <p className="text-[13.5px] text-[#625F58] leading-relaxed">
              前置摄像头识别抬头、侧屈与转头控战机，已按临床建议移除低头屈曲。
            </p>

            <button
              type="button"
              onClick={onStartStarfighter}
              className="btn-apricot w-full py-3.5 text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>开始人脸体感游戏</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.9} />
            </button>
          </article>

          {/* Mode 2: Seated Neck Exercise (McKenzie 5-Step) */}
          <article className="paper-card p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-1">
                {guidance?.recommendedPrimary === 'mckenzie' && (
                  <span className="inline-block rounded-lg bg-[#E8F1F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#23495E]">
                    推荐优先
                  </span>
                )}
                <h2 className="text-[17.5px] font-bold text-[#2B2A27]">坐位护颈操（麦肯基 5 步）</h2>
                <div className="text-xs text-[#989389]">慢节拍动画跟练 · 动作间留停顿</div>
              </div>
              <GameSpotIllustration type="mckenzie" />
            </div>

            <p className="text-[13.5px] text-[#625F58] leading-relaxed">
              依次跟练微收下巴、温和后仰、中立放松与左右慢转，练后记录体感反馈。
            </p>

            <button
              type="button"
              onClick={onStartMcKenzie}
              className="btn-ink w-full py-3.5 text-[15px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>开始坐位护颈操</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.9} />
            </button>
          </article>
        </div>
      )}
    </div>
  );
};
