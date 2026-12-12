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

const HEADLINE_BY_LEVEL = {
  none_prevent: {
    title: '颈椎状况不错',
    summary: '根据测评结果，您的颈椎目前处于比较健康的状态，请继续保持，别长时间低头哦。',
    goal1: '每天久坐间隙玩 1—3 分钟「星际护颈战机」，轻松打断低头久坐；',
    goal2: '每周做 1—2 次「麦肯基坐位序列」，巩固正确坐姿、预防颈痛；',
    stickerColor: '#38BDF8',
    stickerStroke: '#0369A1',
    mood: 'happy' as const,
  },
  mild: {
    title: '颈椎有轻度疲劳',
    summary: '您的颈椎已经发出轻微提醒信号，很适合通过轻松小游戏和习惯调整来舒缓放松。',
    goal1: '每天玩 2 次「星际护颈战机」（每次 1—3 分钟），温和活动肩颈；',
    goal2: '每周做 2—3 次「麦肯基坐位序列」，慢速微收下巴、缓解紧绷；',
    stickerColor: '#4ADE80',
    stickerStroke: '#15803D',
    mood: 'gentle' as const,
  },
  moderate: {
    title: '颈椎需要规律养护',
    summary: '颈部不适已影响到部分日常活动，建议以慢节拍麦肯基训练为主，循序改善。',
    goal1: '每周至少 3 天完成「麦肯基坐位序列」（约 10 分钟），严格按顺序慢练；',
    goal2: '久坐间隙温和活动，并按 1/3/6 个月定期复评，看看改善情况；',
    stickerColor: '#FB923C',
    stickerStroke: '#C2410C',
    mood: 'care' as const,
  },
  moderate_severe: {
    title: '建议优先线下就诊',
    summary: '您的评分提示颈部不适影响较明显，为保障安全，系统已暂停自主小游戏训练。',
    goal1: '请尽快前往广医五院康复医学科/骨科（或当地医院专科）面对面评估；',
    goal2: '就诊前避免自行大幅度甩头、拉伸或用力按摩，多注意平视休息；',
    stickerColor: '#F87171',
    stickerStroke: '#B91C1C',
    mood: 'alert' as const,
  },
};

export const MinimalResultCard: React.FC<MinimalResultCardProps> = ({
  result,
  onOpenReminderSetup,
  onGoHome,
}) => {
  const copy = HEADLINE_BY_LEVEL[result.level];
  const guidance = NDI_LEVEL_GUIDANCE[result.level];
  const isSevere = result.level === 'moderate_severe';

  return (
    <div className="px-4 py-6 sm:px-6">
      <div className="relative rounded-[28px] border-2 border-[#D4E9F7] bg-[#F7FBFE] px-6 py-8 sm:px-7 shadow-[0_14px_36px_rgba(14,116,179,0.09)]">
        {/* Cute Peeking Round Sticker Badge (Top-Right, matching NeckGo Screenshot 2) */}
        <div className="absolute -top-5 right-5 h-16 w-16 select-none">
          <svg viewBox="0 0 72 72" className="h-16 w-16 drop-shadow-sm">
            <circle
              cx="36"
              cy="36"
              r="30"
              fill={copy.stickerColor}
              stroke={copy.stickerStroke}
              strokeWidth="2.5"
            />
            <circle cx="26" cy="31" r="2.6" fill="#153152" />
            <circle cx="46" cy="31" r="2.6" fill="#153152" />
            {copy.mood === 'happy' || copy.mood === 'gentle' ? (
              <path
                d="M 27 42 Q 36 49 45 42"
                fill="none"
                stroke="#153152"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M 28 45 Q 36 40 44 45"
                fill="none"
                stroke="#153152"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            )}
            {/* Subtle peeled sticker corner */}
            <path d="M 50 56 Q 60 54 62 44 Q 54 46 50 56 Z" fill="#FFFFFF" opacity="0.65" />
          </svg>
        </div>

        {/* Title & Concise Summary */}
        <div className="pr-14 space-y-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#C6E3F6] px-3 py-0.5 text-xs font-bold text-[#0369A1] tabular-nums">
            <span>NDI 标准分 {result.equivalentScore50}/50</span>
            <span>·</span>
            <span>{guidance.label}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#153152] tracking-tight">
            {copy.title}
          </h1>
          <p className="text-base leading-relaxed text-[#435E7A]">{copy.summary}</p>
        </div>

        <hr className="my-6 border-[#CBE3F4]" />

        {/* Numbered Recommendations (Exact Screenshot 2 Rhythm!) */}
        <div className="space-y-4">
          <div className="inline-block text-base font-extrabold text-[#153152] bg-gradient-to-t from-[#FDBA74]/65 via-[#FDBA74]/55 to-transparent bg-[length:100%_42%] bg-bottom bg-no-repeat px-0.5">
            为你推荐的护颈目标：
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FB923C] text-sm font-extrabold text-white">
                1
              </span>
              <p className="text-base font-semibold leading-relaxed text-[#1E3A5F]">
                {copy.goal1}
              </p>
            </div>

            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0EA5E9] text-sm font-extrabold text-white">
                2
              </span>
              <p className="text-base font-semibold leading-relaxed text-[#1E3A5F]">
                {copy.goal2}
              </p>
            </div>
          </div>
        </div>

        {isSevere && (
          <div className="mt-5 rounded-2xl border border-[#FCA5A5] bg-white p-4 space-y-1.5 text-xs sm:text-sm text-[#1E3A5F]">
            <div className="flex items-center gap-1.5 font-extrabold text-[#0369A1]">
              <Building2 className="h-4 w-4 text-[#0284C7]" />
              <span>
                {CLINIC_REFERRAL_INFO.hospitalName} · {CLINIC_REFERRAL_INFO.departments}
              </span>
            </div>
            <div className="flex items-start gap-1.5 text-[#546E88]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0284C7]" />
              <span>{CLINIC_REFERRAL_INFO.address}</span>
            </div>
          </div>
        )}

        <hr className="my-6 border-[#CBE3F4]" />

        <p className="text-sm leading-relaxed text-[#4C6884]">
          {isSevere
            ? '本结果为自我管理分层建议，不做临床诊断。您仍可在首页查看广医五院康复科普视频。'
            : '坚持每日打卡（每天至少完成一项护颈小活动），不仅能舒缓颈椎疲劳，还能点亮护颈勋章，加油！'}
        </p>

        {/* Bottom Primary CTA + Return Home (Exact Screenshot 2 Footer!) */}
        <div className="mt-6 space-y-3 text-center">
          {!isSevere ? (
            <button
              type="button"
              onClick={onOpenReminderSetup}
              className="w-full rounded-2xl bg-gradient-to-r from-[#FB923C] to-[#F97316] py-4 px-5 text-base font-extrabold text-white shadow-[0_6px_18px_rgba(249,115,22,0.28)] hover:brightness-105 active:scale-[0.99] transition cursor-pointer"
            >
              开启每日护颈打卡提醒
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoHome}
              className="w-full rounded-2xl bg-[#0284C7] py-4 px-5 text-base font-extrabold text-white shadow-sm hover:bg-[#0369A1] cursor-pointer"
            >
              返回首页查看广医五院科普
            </button>
          )}

          {!isSevere && (
            <button
              type="button"
              onClick={onGoHome}
              className="inline-block py-2 px-4 text-sm font-semibold text-[#7A92AA] hover:text-[#153152] cursor-pointer"
            >
              直接返回首页
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
