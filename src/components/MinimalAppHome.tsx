import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Bell,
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
  onLogout,
}) => {
  const [showRelief, setShowRelief] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);

  const guidance = latestNDI ? NDI_LEVEL_GUIDANCE[latestNDI.level] : null;
  const redFlag = hasAnyRedFlag(profile);
  const checkedToday = checkIns.some((c) => c.date === getTodayDateStr());

  const handleTapArt = () => {
    const next = !showRelief;
    setShowRelief(next);
    if (next) calmAudio.playNodeComplete();
    else calmAudio.playPhaseStart();
  };

  return (
    <div className="min-h-[calc(100vh-24px)] flex flex-col justify-between px-7 py-8 sm:px-9">
      {/* ================= TOP AIRY BAR (NeckGo Cream Rhythm) ================= */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2.5">
            <h1 className="font-editorial text-[30px] font-semibold tracking-wider text-[#2F2C28] leading-none">
              颈享安康
            </h1>
            <span className="text-[11px] tracking-widest text-[#8E867B]">
              广医五院
            </span>
          </div>

          {/* 3 Hairline Minimal Icons */}
          <div className="relative flex items-center gap-1">
            <button
              type="button"
              onClick={onOpenBadges}
              title="打卡勋章"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#4D4841] hover:bg-[#F1ECE2] transition cursor-pointer"
            >
              <Award className="h-[19px] w-[19px]" strokeWidth={1.6} />
              {!checkedToday && (
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#D99B66]" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenReminder}
              title="打卡提醒"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#4D4841] hover:bg-[#F1ECE2] transition cursor-pointer"
            >
              <Bell className="h-[19px] w-[19px]" strokeWidth={1.6} />
              {!reminder.enabled && (
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#7AA6BA]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowAccountMenu((v) => !v)}
              title="档案设置"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#4D4841] hover:bg-[#F1ECE2] transition cursor-pointer"
            >
              <MoreVertical className="h-[19px] w-[19px]" strokeWidth={1.6} />
            </button>

            {showAccountMenu && (
              <div className="absolute right-0 top-11 z-30 w-52 rounded-2xl border border-[#EAE3D7] bg-white p-2.5 shadow-[0_12px_32px_rgba(60,52,40,0.09)] space-y-1">
                <div className="px-3 py-2 border-b border-[#F2ECE2]">
                  <div className="text-sm font-semibold text-[#33302C] truncate">
                    {account.displayName}
                  </div>
                  <div className="text-[11px] text-[#9E978C] tabular-nums mt-0.5">
                    {account.participantId}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowAccountMenu(false);
                    onOpenNDIFollowUp();
                  }}
                  className="w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-[#4D4841] hover:bg-[#F7F4EE] cursor-pointer"
                >
                  长期随访与数据导出
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAccountMenu(false);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-1.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#A65353] hover:bg-[#FAF1F1] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>切换账号</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Soft Breathing Subtitle */}
        <p className="text-[17px] font-normal text-[#59534B]">
          动动脖子，放松一下
        </p>

        {/* Soft Butter-Cream Pill (Delicate, understated — echoing NeckGo!) */}
        <div className="pt-0.5">
          <button
            type="button"
            onClick={onOpenNDIFollowUp}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-[13px] font-medium transition cursor-pointer ${
              redFlag || latestNDI?.level === 'moderate_severe'
                ? 'bg-[#F7E6E6] text-[#9A4242] hover:bg-[#F1D8D8]'
                : 'bg-[#F4E6CC] text-[#664D29] hover:bg-[#ECDBBA]'
            }`}
          >
            <span>
              {redFlag
                ? '安全提醒 · 查看线下就诊指引'
                : guidance
                  ? `${guidance.label} · 长期随访复评`
                  : '完善我的颈椎测试'}
            </span>
          </button>
        </div>
      </div>

      {/* ================= MASSIVE BREATHABLE CENTERPIECE ART ================= */}
      <div className="my-6 flex flex-col items-center">
        <button
          type="button"
          onClick={handleTapArt}
          className="group relative w-full max-w-[320px] cursor-pointer focus:outline-none"
        >
          <div className="relative aspect-[4/4] w-full">
            <img
              src="./art/ins-home-hero.jpg"
              alt="颈部疲劳手绘水彩插画"
              className={`absolute inset-0 h-full w-full object-contain mix-blend-multiply transition-all duration-700 ${
                showRelief ? 'opacity-0 scale-[0.98]' : 'opacity-100 scale-100'
              }`}
            />
            <img
              src="./art/ins-home-relief.jpg"
              alt="坐直舒颈手绘水彩插画"
              className={`absolute inset-0 h-full w-full object-contain mix-blend-multiply transition-all duration-700 ${
                showRelief ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02]'
              }`}
            />
          </div>
        </button>

        <div className="mt-1 text-[12px] text-[#9E978C] tracking-wide">
          {showRelief ? '坐直微收下巴，放松双肩' : '轻触画面 · 切换坐直舒展示意'}
          <span className="mx-2 text-[#DCD5C9]">·</span>
          <span>{checkedToday ? '今日已打卡' : `已累计 ${checkIns.length} 天`}</span>
        </div>
      </div>

      {/* ================= QUIET MINIMAL BOTTOM ACTIONS (NO DARK OVALS!) ================= */}
      <div className="space-y-4">
        {/* Clean Text Link Divider Row */}
        <div className="flex items-center justify-center gap-5 text-[13px] font-medium text-[#5B554D]">
          <button
            type="button"
            onClick={onOpenVideos}
            className="relative hover:text-[#2F5B6D] transition cursor-pointer"
          >
            <span>五院科普</span>
            {promoCount > 0 && (
              <span className="absolute -right-2 -top-0.5 h-1.5 w-1.5 rounded-full bg-[#D99B66]" />
            )}
          </button>
          <span className="text-[#DFD8CC]">|</span>
          <button
            type="button"
            onClick={onOpenNDIFollowUp}
            className="hover:text-[#2F5B6D] transition cursor-pointer"
          >
            <span>长期随访</span>
          </button>
          <span className="text-[#DFD8CC]">|</span>
          <button
            type="button"
            onClick={onOpenBadges}
            className="hover:text-[#2F5B6D] transition cursor-pointer"
          >
            <span>我的勋章</span>
          </button>
        </div>

        {/* Soft Mist-Blue Primary Button (Clean rounded rectangle, light & soothing!) */}
        <button
          type="button"
          onClick={onOpenGames}
          className="btn-soft-blue w-full py-3.5 px-6 text-[15px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>开启训练小游戏</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
        </button>

        {/* Whisper-Light Milk-White Secondary Button */}
        <button
          type="button"
          onClick={onOpenVideos}
          className="btn-soft-ghost w-full py-3.5 px-6 text-[15px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>广医五院科普视频与推文</span>
        </button>
      </div>
    </div>
  );
};
