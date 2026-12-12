import React from 'react';
import { Building2, MapPin } from 'lucide-react';
import { CLINIC_REFERRAL_INFO } from '../data/ndiScale';
import { NDIAssessmentResult } from '../types/clinical';
import { NDI_LEVEL_GUIDANCE } from '../utils/scoring';

interface MinimalResultCardProps {
  result: NDIAssessmentResult;
  onOpenReminderSetup: () => void;
  onGoHome: () => void;
}

const COPY_BY_LEVEL = {
  none_prevent: {
    title: '颈椎状况不错',
    summary: '根据测评结果，您的颈椎目前处于比较健康的状态，请继续保持，避免长时间低头。',
    goal1: '每天久坐间隙玩 1—3 分钟「星际护颈战机」，轻松打断久坐不动；',
    goal2: '每周完成 1—2 次「麦肯基坐位序列」，巩固正确坐姿、预防疲劳；',
    stickerBg: '#D8EAD9',
    stickerLine: '#5D8A65',
    happy: true,
  },
  mild: {
    title: '颈椎有轻度疲劳',
    summary: '您的颈椎已出现轻微不适提醒，适合通过日常小游戏和温和拉伸逐步舒缓。',
    goal1: '每天玩 2 次「星际护颈战机」（每次 1—3 分钟），舒缓肩颈紧绷；',
    goal2: '每周完成 2—3 次「麦肯基坐位序列」，缓慢微收下巴、稳定颈椎；',
    stickerBg: '#DCEBF2',
    stickerLine: '#4A7B8F',
    happy: true,
  },
  moderate: {
    title: '颈椎需要规律养护',
    summary: '颈部不适已对部分日常活动产生影响，建议规律进行慢节拍麦肯基训练并定期复评。',
    goal1: '每周至少 3 天完成「麦肯基坐位序列」（约 10 分钟），严格按序慢练；',
    goal2: '按 1 / 3 / 6 个月定期复评 NDI，观察症状改善并动态调整方案；',
    stickerBg: '#F4E4C8',
    stickerLine: '#9E753D',
    happy: false,
  },
  moderate_severe: {
    title: '建议优先线下就诊',
    summary: '测评提示颈部不适影响较明显，为保障安全，系统已为您暂缓自主游戏训练。',
    goal1: '建议尽快前往广医五院康复医学科/骨科（或当地医院专科）面对面评估；',
    goal2: '就诊前避免大幅度甩头或用力牵拉，平时多注意平视休息；',
    stickerBg: '#F5DFDF',
    stickerLine: '#A85555',
    happy: false,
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
    <div className="px-6 py-9 sm:px-8">
      <div className="relative rounded-[26px] border border-[#EAE4D8] bg-[#F4F0E7] px-6 py-8 sm:px-7 shadow-[0_10px_32px_rgba(72,62,48,0.045)]">
        {/* Soft Hand-Drawn Pastel Sticker (Top Right, echoing NeckGo Screenshot 2) */}
        <div className="absolute -top-5 right-5 h-15 w-15 select-none">
          <svg viewBox="0 0 72 72" className="h-15 w-15">
            <circle
              cx="36"
              cy="36"
              r="30"
              fill={copy.stickerBg}
              stroke={copy.stickerLine}
              strokeWidth="1.8"
            />
            <circle cx="27" cy="32" r="2.2" fill={copy.stickerLine} />
            <circle cx="45" cy="32" r="2.2" fill={copy.stickerLine} />
            {copy.happy ? (
              <path
                d="M 28 41 Q 36 47 44 41"
                fill="none"
                stroke={copy.stickerLine}
                strokeWidth="2"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M 29 44 Q 36 40 43 44"
                fill="none"
                stroke={copy.stickerLine}
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
            <path d="M 50 56 Q 59 54 61 45 Q 53 47 50 56 Z" fill="#FAF8F4" opacity="0.7" />
          </svg>
        </div>

        {/* Title & Quiet Summary */}
        <div className="pr-14 space-y-2.5">
          <div className="text-xs text-[#8A8378] tabular-nums">
            NDI 标准分 {result.equivalentScore50}/50 · {guidance.label}
          </div>
          <h1 className="font-editorial text-[26px] font-semibold text-[#2F2C28] tracking-wide">
            {copy.title}
          </h1>
          <p className="text-[15px] leading-relaxed text-[#676158]">{copy.summary}</p>
        </div>

        <hr className="my-6 border-[#E3DCCF]" />

        {/* Numbered Soft Recommendations */}
        <div className="space-y-4">
          <div className="inline-block text-[15px] font-semibold text-[#33302C] bg-gradient-to-t from-[#F2DEC0] via-[#F2DEC0] to-transparent bg-[length:100%_42%] bg-bottom bg-no-repeat px-0.5">
            为你推荐的护颈目标：
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F3E2C3] text-xs font-semibold text-[#6D5028]">
                1
              </span>
              <p className="text-[15px] leading-relaxed text-[#3E3A34]">{copy.goal1}</p>
            </div>

            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#DCEBF2] text-xs font-semibold text-[#2E596B]">
                2
              </span>
              <p className="text-[15px] leading-relaxed text-[#3E3A34]">{copy.goal2}</p>
            </div>
          </div>
        </div>

        {isSevere && (
          <div className="mt-5 rounded-2xl border border-[#EAE3D7] bg-white p-4 space-y-1.5 text-xs text-[#59534B]">
            <div className="flex items-center gap-1.5 font-semibold text-[#2F5B6D]">
              <Building2 className="h-4 w-4" strokeWidth={1.6} />
              <span>
                {CLINIC_REFERRAL_INFO.hospitalName} · {CLINIC_REFERRAL_INFO.departments}
              </span>
            </div>
            <div className="flex items-start gap-1.5 text-[#7A746B]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
              <span>{CLINIC_REFERRAL_INFO.address}</span>
            </div>
          </div>
        )}

        <hr className="my-6 border-[#E3DCCF]" />

        <p className="text-[13.5px] leading-relaxed text-[#726C63]">
          {isSevere
            ? '本结果为自我管理分层建议，不做临床诊断。您仍可在首页浏览广医五院康复科普内容。'
            : '坚持每日打卡（每天至少完成一项护颈小活动），既能舒缓肩颈，还能逐步点亮护颈勋章。'}
        </p>

        {/* Soft Butter-Cream CTA + Quiet Home Link */}
        <div className="mt-7 space-y-3 text-center">
          {!isSevere ? (
            <button
              type="button"
              onClick={onOpenReminderSetup}
              className="btn-soft-butter w-full py-3.5 px-5 text-[15px] font-semibold cursor-pointer"
            >
              开启每日护颈打卡提醒
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoHome}
              className="btn-soft-blue w-full py-3.5 px-5 text-[15px] font-semibold cursor-pointer"
            >
              返回首页浏览五院科普
            </button>
          )}

          {!isSevere && (
            <button
              type="button"
              onClick={onGoHome}
              className="inline-block py-2 px-4 text-sm text-[#999286] hover:text-[#3E3A34] transition cursor-pointer"
            >
              返回首页
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
