import React from 'react';
import { Building2, MapPin } from 'lucide-react';
import { CLINIC_REFERRAL_INFO } from '../data/ndiScale';
import { NDIAssessmentResult } from '../types/clinical';
import { NDI_LEVEL_GUIDANCE } from '../utils/scoring';
import { PeeledStickerBadge } from './EditorialIllustrations';

interface MinimalResultCardProps {
  result: NDIAssessmentResult;
  onOpenReminderSetup: () => void;
  onGoHome: () => void;
}

const COPY_BY_LEVEL = {
  none_prevent: {
    title: '颈椎状况不错',
    summary: '根据测评结果，您的颈椎目前处于比较健康的状态，请继续保持，平时避免长时间低头。',
    goal1: '每天久坐间隙玩 1—3 分钟「星际护颈战机」，轻松打断长时间不动；',
    goal2: '每周完成 1—2 次「麦肯基坐位序列」，巩固正确坐姿、舒缓肩颈疲劳；',
  },
  mild: {
    title: '颈椎有轻度疲劳',
    summary: '测评提示您的颈椎已出现轻度疲劳信号，适合通过日常小游戏和温和拉伸逐步舒缓。',
    goal1: '每天玩 2 次「星际护颈战机」（每次 1—3 分钟），轻松缓解颈后紧绷；',
    goal2: '每周完成 2—3 次「麦肯基坐位序列」，缓慢微收下巴、稳定颈椎轴线；',
  },
  moderate: {
    title: '颈椎需要规律养护',
    summary: '颈部不适已对部分日常活动产生影响，建议以慢节拍麦肯基训练为主，并按期复评。',
    goal1: '每周至少 3 天完成「麦肯基坐位序列」（约 10 分钟），严格按临床顺序慢练；',
    goal2: '按 1 / 3 / 6 个月定期复评 NDI，观察症状变化并动态调整自我管理方案；',
  },
  moderate_severe: {
    title: '建议优先线下就诊',
    summary: '测评提示颈部不适对日常生活影响较明显，为保障安全，系统已为您暂缓自主游戏训练。',
    goal1: '建议尽快前往广医五院康复医学科 / 骨科（或当地医院专科）面对面评估；',
    goal2: '就诊前避免大幅度甩头或用力牵拉，日常保持平视休息与颈部保暖；',
  },
};

export const MinimalResultCard: React.FC<MinimalResultCardProps> = ({
  result,
  onOpenReminderSetup,
  onGoHome,
}) => {
  const copy = COPY_BY_LEVEL[result.level];
  const guidance = NDI_LEVEL_GUIDANCE[result.level];
  const isSevere = result.level === 'moderate_severe';

  return (
    <div className="min-h-[calc(100vh-48px)] flex items-center px-6 py-10 sm:px-7 animate-fade-up">
      <div className="relative w-full rounded-[26px] bg-[#F2EFE5] px-6 py-8 sm:px-7">
        {/* Signature NeckGo Curled/Peeled Paper Sticker (Top Right) */}
        <div className="absolute -top-6 right-5">
          <PeeledStickerBadge level={result.level} size={72} />
        </div>

        {/* Title & Quiet Summary */}
        <div className="pr-14 space-y-2.5">
          <div className="text-xs font-medium text-[#7D786F] tabular-nums">
            NDI 标准分 {result.equivalentScore50}/50 · {guidance.label}
          </div>
          <h1 className="text-[25px] font-bold text-[#2B2A27] tracking-tight leading-snug">
            {copy.title}
          </h1>
          <p className="text-[15px] leading-[1.7] text-[#4C4943]">{copy.summary}</p>
        </div>

        <hr className="my-6 border-t border-[#9B968C]/50" />

        {/* Highlighter-Underlined Goals Section */}
        <div className="space-y-4.5">
          <div>
            <span className="marker-underline text-[16px] font-semibold text-[#2B2A27]">
              为你推荐的颈椎守护目标：
            </span>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-full bg-[#F4D57A] text-xs font-bold text-[#352A14]">
                1
              </span>
              <p className="text-[15px] leading-[1.7] text-[#35332E]">{copy.goal1}</p>
            </div>

            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-full bg-[#F4D57A] text-xs font-bold text-[#352A14]">
                2
              </span>
              <p className="text-[15px] leading-[1.7] text-[#35332E]">{copy.goal2}</p>
            </div>
          </div>
        </div>

        {isSevere && (
          <div className="mt-5 rounded-2xl bg-white p-4 space-y-1.5 text-xs text-[#4C4943]">
            <div className="flex items-center gap-1.5 font-semibold text-[#3C6E8A]">
              <Building2 className="h-4 w-4" strokeWidth={1.7} />
              <span>
                {CLINIC_REFERRAL_INFO.hospitalName} · {CLINIC_REFERRAL_INFO.departments}
              </span>
            </div>
            <div className="flex items-start gap-1.5 text-[#625F58]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3C6E8A]" strokeWidth={1.7} />
              <span>{CLINIC_REFERRAL_INFO.address}</span>
            </div>
          </div>
        )}

        <hr className="my-6 border-t border-[#9B968C]/50" />

        <p className="text-[14px] leading-[1.7] text-[#55524B]">
          {isSevere
            ? '本结果为自我管理分层建议，不做临床诊断。您仍可在首页浏览广医五院康复宣教内容。'
            : '坚持每日打卡（每天至少完成一项护颈活动），不仅有助于舒缓肩颈，还能逐步培养优雅体态，加油！'}
        </p>

        {/* Sunlit Apricot Full-Width CTA + Quiet Return Link */}
        <div className="mt-7 space-y-3 text-center">
          {!isSevere ? (
            <button
              type="button"
              onClick={onOpenReminderSetup}
              className="btn-apricot w-full py-3.5 px-5 text-[15.5px] font-semibold cursor-pointer"
            >
              开启颈椎守护打卡提醒
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoHome}
              className="btn-ink w-full py-3.5 px-5 text-[15.5px] font-medium cursor-pointer"
            >
              返回首页浏览五院科普
            </button>
          )}

          {!isSevere && (
            <button
              type="button"
              onClick={onGoHome}
              className="inline-block py-2 px-4 text-[14px] text-[#989389] hover:text-[#2B2A27] transition cursor-pointer"
            >
              返回首页
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
