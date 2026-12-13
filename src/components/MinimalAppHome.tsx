import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Gem,
  LogOut,
  MoreVertical,
} from 'lucide-react';
import {
  CheckInRecord,
  NDIAssessmentResult,
  PatientAccount,
  ReminderSettings,
  UserProfile,
} from '../types/clinical';
import { hasAnyRedFlag, NDI_LEVEL_GUIDANCE } from '../utils/scoring';
import { calmAudio } from '../utils/sound';
import { getTodayDateStr } from '../utils/storage';
import { HomePostureIllustration } from './EditorialIllustrations';

interface MinimalAppHomeProps {
  account: PatientAccount;
  profile: UserProfile;
  latestNDI: NDIAssessmentResult | null;
  checkIns: CheckInRecord[];
  reminder: ReminderSettings;
  promoCount: number;
  onOpenNDIFollowUp: () => void;
  onOpenGames: () => void;
  onOpenVideos: () => void;
  onOpenBadges: () => void;
  onOpenReminder: () => void;
  onReplayIntro: () => void;
  onLogout: () => void;
}

export const MinimalAppHome: React.FC<MinimalAppHomeProps> = ({
  account,
  profile,
  latestNDI,
  checkIns,
  reminder,
  promoCount,
  onOpenNDIFollowUp,
  onOpenGames,
  onOpenVideos,
  onOpenBadges,
  onOpenReminder,
  onReplayIntro,
  onLogout,
}) => {
  const [showRelief, setShowRelief] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);

  const guidance = latestNDI ? NDI_LEVEL_GUIDANCE[latestNDI.level] : null;
  const redFlag = hasAnyRedFlag(profile);
  const checkedToday = checkIns.some((c) => c.date === getTodayDateStr());
  const isClinicalCaution = redFlag || latestNDI?.level === 'moderate_severe';

  const handleTapArt = () => {
    const next = !showRelief;
    setShowRelief(next);
    if (next) calmAudio.playNodeComplete();
    else calmAudio.playPhaseStart();
  };

  return (
    <div className="min-h-[calc(100vh-48px)] flex flex-col justify-between px-7 py-8 sm:px-8 animate-fade-up">
      {/* ================= TOP AIRY BAR (NeckGo Editorial Rhythm) ================= */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2.5">
            <h1 className="font-brand text-[31px] font-extrabold tracking-tight text-[#2B2A27] leading-none italic">
              颈享安康
            </h1>
            <span className="text-[11px] font-medium tracking-wider text-[#3C6E8A]">
              广医五院
            </span>
          </div>

          {/* 3 Ultra-Clean Monochrome Line Icons */}
          <div className="relative flex items-center gap-1">
            <button
              type="button"
              onClick={onOpenBadges}
              title="打卡勋章"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#2B2A27] hover:bg-[#EFECE3] transition cursor-pointer"
            >
              <Gem className="h-[20px] w-[20px]" strokeWidth={1.65} />
              {!checkedToday && (
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#D47847]" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenReminder}
              title="打卡提醒"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#2B2A27] hover:bg-[#EFECE3] transition cursor-pointer"
            >
              <Bell className="h-[20px] w-[20px]" strokeWidth={1.65} />
              {!reminder.enabled && (
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#3C6E8A]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowAccountMenu((v) => !v)}
              title="更多与档案"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#2B2A27] hover:bg-[#EFECE3] transition cursor-pointer"
            >
              <MoreVertical className="h-[20px] w-[20px]" strokeWidth={1.65} />
            </button>

            {showAccountMenu && (
              <div className="absolute right-0 top-11 z-30 w-52 rounded-2xl border border-[#E6E1D5] bg-white p-2 shadow-[0_14px_36px_rgba(43,42,39,0.10)] space-y-1">
                <div className="px-3 py-2 border-b border-[#F2EFE5]">
                  <div className="text-sm font-semibold text-[#2B2A27] truncate">
                    {account.displayName}
                  </div>
                  <div className="text-[11px] text-[#989389] tabular-nums mt-0.5">
                    档案编号 {account.participantId}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowAccountMenu(false);
                    onOpenNDIFollowUp();
                  }}
                  className="w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-[#3D3B36] hover:bg-[#F5F2EA] cursor-pointer"
                >
                  长期随访与记录导出
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAccountMenu(false);
                    onOpenReminder();
                  }}
                  className="w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-[#3D3B36] hover:bg-[#F5F2EA] cursor-pointer"
                >
                  打卡与随访提醒设置
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAccountMenu(false);
                    onReplayIntro();
                  }}
                  className="w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-[#3C6E8A] hover:bg-[#E8F1F5]/70 cursor-pointer"
                >
                  重播山羽开场动画
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAccountMenu(false);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-1.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#C85C54] hover:bg-[#FBF0EE] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>切换用户档案</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Calm Human Tagline */}
        <p className="text-[18px] font-normal text-[#3F3D38] tracking-wide">
          动动脖子，放松一下
        </p>

        {/* Sunlit Apricot Compact Action Pill (Signature NeckGo Focal Accent) */}
        <div className="pt-0.5">
          <button
            type="button"
            onClick={onOpenNDIFollowUp}
            className={`inline-flex items-center gap-2 rounded-[14px] px-4 py-2.5 text-[13.5px] font-semibold transition cursor-pointer ${
              isClinicalCaution
                ? 'bg-[#FBF0EE] text-[#963B35] border border-[#EACBC6] hover:bg-[#F6E4E1]'
                : 'bg-[#F4D57A] text-[#352A14] hover:bg-[#ECC862]'
            }`}
          >
            <span>
              {redFlag
                ? '安全提醒 · 查看线下就诊指引'
                : guidance
                  ? `${guidance.label} · 随访复评`
                  : '完善我的颈椎测试'}
            </span>
          </button>
        </div>
      </div>

      {/* ================= ZERO-LATENCY FLOATING EDITORIAL SVG ================= */}
      <div className="my-3 flex flex-col items-center">
        <button
          type="button"
          onClick={handleTapArt}
          className="group w-full cursor-pointer focus:outline-none"
          aria-label="轻触切换久坐低头与坐直舒展姿态示意"
        >
          <HomePostureIllustration relaxed={showRelief} />
        </button>

        <div className="mt-0.5 flex items-center gap-2 text-[12px] text-[#989389]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                showRelief ? 'bg-[#7FA876]' : 'bg-[#D47847]'
              }`}
            />
            <span>{showRelief ? '坐直微收下巴 · 山羽伴你舒展' : '轻触画面 · 唤醒山羽舒颈示意'}</span>
          </span>
          <span className="text-[#DCD6C9]">/</span>
          <span className="tabular-nums">
            {checkedToday ? '今日已打卡' : `累计 ${checkIns.length} 天`}
          </span>
        </div>
      </div>

      {/* ================= CLEAN MINIMAL NAVIGATION & DEEP INK ANCHOR CTA ================= */}
      <div className="space-y-5 pt-2">
        {/* Minimal Slash-Separated Inline Text Strip (Exact NeckGo Rhythm) */}
        <div className="flex items-center justify-center gap-4 text-[14px] font-medium text-[#3F3D38]">
          <button
            type="button"
            onClick={onOpenVideos}
            className="relative hover:text-[#3C6E8A] transition cursor-pointer"
          >
            <span>五院科普</span>
            {promoCount > 0 && (
              <span className="absolute -right-2.5 -top-0.5 h-2 w-2 rounded-full bg-[#D86A5E]" />
            )}
          </button>
          <span className="text-[#D4CEC2] font-light">/</span>
          <button
            type="button"
            onClick={onOpenNDIFollowUp}
            className="hover:text-[#3C6E8A] transition cursor-pointer"
          >
            <span>长期随访</span>
          </button>
          <span className="text-[#D4CEC2] font-light">/</span>
          <button
            type="button"
            onClick={onOpenBadges}
            className="hover:text-[#3C6E8A] transition cursor-pointer"
          >
            <span>我的成就</span>
          </button>
        </div>

        {/* Anchored Deep Mineral Charcoal CTA Button */}
        <div className="space-y-3 text-center">
          <button
            type="button"
            onClick={onOpenGames}
            className="btn-ink w-full py-4 px-6 text-[16px] font-medium inline-flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <span>开启颈椎守护</span>
            <ArrowRight className="h-4.5 w-4.5" strokeWidth={1.9} />
          </button>

          <button
            type="button"
            onClick={onOpenVideos}
            className="inline-flex items-center gap-1.5 py-1 text-[13px] font-medium text-[#3C6E8A] hover:text-[#23495E] transition cursor-pointer"
          >
            <span>广医五院科普视频与推文专栏</span>
          </button>
        </div>
      </div>
    </div>
  );
};
