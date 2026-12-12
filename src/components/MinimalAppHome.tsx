import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Bell,
  Gamepad2,
  LogOut,
  PlayCircle,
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
    <div className="min-h-[calc(100vh-24px)] flex flex-col justify-between px-5 py-6 sm:px-7">
      {/* ================= TOP APP HEADER (NeckGo Screenshot 1 Style) ================= */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <h1 className="font-display-art text-3xl sm:text-[34px] font-bold leading-none">
              <span className="brand-orange-grad">颈</span>
              <span className="brand-blue-grad">享安康</span>
            </h1>
            <span className="rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-[11px] font-bold text-[#0369A1]">
              广医五院
            </span>
          </div>

          {/* 3 Clean Top-Right Icons: Medals / Bell / Account */}
          <div className="relative flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenBadges}
              title="打卡与勋章"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#1E3A5F] hover:bg-[#E4F3FC] transition cursor-pointer"
            >
              <Award className="h-5.5 w-5.5" />
              {!checkedToday && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#F97316]" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenReminder}
              title="打卡提醒"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#1E3A5F] hover:bg-[#E4F3FC] transition cursor-pointer"
            >
              <Bell className="h-5.5 w-5.5" />
              {!reminder.enabled && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#0EA5E9]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowAccountMenu((v) => !v)}
              title="个人档案"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#1E3A5F] hover:bg-[#E4F3FC] transition cursor-pointer font-extrabold text-sm"
            >
              ⋮
            </button>

            {showAccountMenu && (
              <div className="absolute right-0 top-12 z-30 w-52 rounded-2xl border border-[#CBE4F5] bg-white p-3 shadow-xl space-y-2">
                <div className="px-2 py-1 border-b border-[#E8F3FB]">
                  <div className="text-sm font-extrabold text-[#153152] truncate">
                    {account.displayName}
                  </div>
                  <div className="text-[11px] text-[#647E99] tabular-nums">
                    档案编号：{account.participantId}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowAccountMenu(false);
                    onOpenNDIFollowUp();
                  }}
                  className="w-full rounded-xl px-2.5 py-2 text-left text-xs font-bold text-[#1E3A5F] hover:bg-[#F0F9FF] cursor-pointer"
                >
                  📋 长期随访与数据导出
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAccountMenu(false);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-1.5 rounded-xl px-2.5 py-2 text-left text-xs font-bold text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>切换患者账号</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Simple Friendly Greeting */}
        <p className="text-lg font-medium text-[#2E4A68]">
          {account.displayName ? `${account.displayName}，` : ''}动动脖子，放松一下
        </p>

        {/* NeckGo Signature Soft Pill CTA */}
        <div>
          <button
            type="button"
            onClick={onOpenNDIFollowUp}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold shadow-xs transition active:scale-[0.98] cursor-pointer ${
              redFlag || latestNDI?.level === 'moderate_severe'
                ? 'bg-[#FEE2E2] text-[#B91C1C] hover:bg-[#FECACA]'
                : 'bg-[#FDE68A] text-[#78350F] hover:bg-[#FCD34D]'
            }`}
          >
            <span>
              {redFlag
                ? '安全提醒 · 查看广医五院就诊指引'
                : guidance
                  ? `当前：${guidance.label} · 1/3/6月复评`
                  : '完善我的颈椎测试'}
            </span>
          </button>
        </div>
      </div>

      {/* ================= BREATHABLE CENTERPIECE ILLUSTRATION ================= */}
      <div className="my-6 flex flex-col items-center">
        <button
          type="button"
          onClick={handleTapArt}
          className="group relative w-full overflow-hidden rounded-[28px] border-2 border-[#D4E9F7] bg-white shadow-[0_12px_32px_rgba(14,116,179,0.08)] cursor-pointer text-left"
        >
          <div className="relative aspect-[16/11] w-full bg-[#EBF6FD]">
            <img
              src="./art/hero-stiff-blue.jpg"
              alt="久坐颈椎疲劳手绘插画"
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ${
                showRelief ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
              }`}
            />
            <img
              src="./art/hero-relief-blue.jpg"
              alt="坐直微收下巴舒颈插画"
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ${
                showRelief ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
              }`}
            />
          </div>

          <div className="flex items-center justify-between px-4 py-2.5 bg-white/95 text-xs font-bold text-[#4B6884]">
            <span>
              {showRelief
                ? '✨ 坐直微收下巴，颈椎好轻松！'
                : '😣 久坐低头累了？点一下插画试试坐直'}
            </span>
            <span className="text-[#EA580C] shrink-0 ml-2">
              {checkedToday ? '今日已打卡 ✓' : `累计 ${checkIns.length} 天`}
            </span>
          </div>
        </button>
      </div>

      {/* ================= MINIMAL BOTTOM NAVIGATION & 2 CORE ACTIONS ================= */}
      <div className="space-y-4">
        {/* NeckGo-style 3-item clean divider strip */}
        <div className="flex items-center justify-center gap-4 text-sm font-bold text-[#2D4966]">
          <button
            type="button"
            onClick={onOpenVideos}
            className="relative hover:text-[#0284C7] transition cursor-pointer"
          >
            <span>五院科普</span>
            {promoCount > 0 && (
              <span className="absolute -right-2.5 -top-0.5 h-2 w-2 rounded-full bg-[#F97316]" />
            )}
          </button>
          <span className="text-[#CBD5E1]">/</span>
          <button
            type="button"
            onClick={onOpenNDIFollowUp}
            className="hover:text-[#0284C7] transition cursor-pointer"
          >
            <span>长期随访</span>
          </button>
          <span className="text-[#CBD5E1]">/</span>
          <button
            type="button"
            onClick={onOpenBadges}
            className="hover:text-[#0284C7] transition cursor-pointer"
          >
            <span>我的勋章</span>
          </button>
        </div>

        {/* Core Action 1: Training Mini-Games */}
        <button
          type="button"
          onClick={onOpenGames}
          className="w-full rounded-[20px] bg-[#153152] py-4 px-6 text-base font-extrabold text-white shadow-[0_8px_22px_rgba(21,49,82,0.22)] hover:bg-[#1E436E] active:scale-[0.99] transition inline-flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <Gamepad2 className="h-5 w-5 text-[#38BDF8]" />
          <span>开启训练小游戏</span>
          <ArrowRight className="h-5 w-5" />
        </button>

        {/* Core Action 2: Hospital Popular Science Videos */}
        <button
          type="button"
          onClick={onOpenVideos}
          className="w-full rounded-[20px] border-2 border-[#BAE6FD] bg-white py-3.5 px-6 text-base font-extrabold text-[#0369A1] hover:border-[#0284C7] hover:bg-[#F0F9FF] active:scale-[0.99] transition inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <PlayCircle className="h-5 w-5 text-[#F97316]" />
          <span>观看广医五院科普视频与推文</span>
        </button>
      </div>
    </div>
  );
};
