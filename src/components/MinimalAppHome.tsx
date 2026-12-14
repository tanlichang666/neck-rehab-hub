import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  CalendarClock,
  ClipboardCheck,
  Gem,
  LogOut,
  MoreVertical,
  ShieldCheck,
} from 'lucide-react';
import {
  CheckInRecord,
  NDIAssessmentResult,
  PatientAccount,
  ReminderSettings,
  UserProfile,
} from '../types/clinical';
import {
  getMonthlyRetestStatus,
  hasAnyRedFlag,
  NDI_LEVEL_GUIDANCE,
} from '../utils/scoring';
import { calmAudio } from '../utils/sound';
import { getTodayDateStr } from '../utils/storage';
import { HomePostureIllustration } from './EditorialIllustrations';

interface MinimalAppHomeProps {
  account: PatientAccount;
  profile: UserProfile;
  latestNDI: NDIAssessmentResult | null;
  checkIns: CheckInRecord[];
  reminder: ReminderSettings;
  elderMode: boolean;
  promoCount: number;
  onToggleElderMode: () => void;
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
  elderMode,
  promoCount,
  onToggleElderMode,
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
  const retestStatus = getMonthlyRetestStatus(latestNDI, checkIns);

  const handleTapArt = () => {
    const next = !showRelief;
    setShowRelief(next);
    if (next) calmAudio.playNodeComplete();
    else calmAudio.playPhaseStart();
  };

  return (
    <div className="min-h-[calc(100vh-48px)] flex flex-col justify-between px-6 py-7 sm:px-8 animate-fade-up">
      {/* ================= TOP AIRY BAR ================= */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 whitespace-nowrap shrink-0">
            <h1 className="font-brand text-[28px] sm:text-[30px] font-extrabold tracking-tight text-[#2B2A27] leading-none italic whitespace-nowrap">
              颈享安康
            </h1>
            <span className="text-[11px] font-medium tracking-wider text-[#3C6E8A] whitespace-nowrap">
              广医五院
            </span>
          </div>

          {/* 3 Ultra-Clean Monochrome Line Icons */}
          <div className="relative flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={onOpenBadges}
              title="每日打卡与进度"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#2B2A27] hover:bg-[#EFECE3] transition cursor-pointer"
            >
              <Gem className="h-[19px] w-[19px]" strokeWidth={1.65} />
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
              <Bell className="h-[19px] w-[19px]" strokeWidth={1.65} />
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
              <MoreVertical className="h-[19px] w-[19px]" strokeWidth={1.65} />
            </button>

            {showAccountMenu && (
              <div className="absolute right-0 top-11 z-30 w-52 rounded-2xl border border-[#E6E1D5] bg-white p-2 shadow-[0_14px_36px_rgba(43,42,39,0.10)] space-y-1">
                <div className="px-3 py-2 border-b border-[#F2EFE5]">
                  <div className="text-sm font-semibold text-[#2B2A27] truncate">
                    {account.displayName}
                  </div>
                  <div className="text-[11px] text-[#989389] tabular-nums mt-0.5">
                    档案 {account.participantId}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onToggleElderMode();
                    setShowAccountMenu(false);
                  }}
                  className="w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-[#3D3B36] hover:bg-[#F5F2EA] cursor-pointer"
                >
                  {elderMode ? '关闭长辈大字模式' : '开启长辈大字模式'}
                </button>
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
                  打卡与随访提醒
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

        {/* Calm Human Tagline + Single-Line Elder Mode Toggle Pill */}
        <div className="flex items-center justify-between gap-2">
          <p className="text-[16px] sm:text-[17px] font-normal text-[#3F3D38] tracking-wide whitespace-nowrap">
            动动脖子，放松一下
          </p>
          <button
            type="button"
            onClick={onToggleElderMode}
            title="切换长辈大字模式"
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
              elderMode
                ? 'bg-[#3C6E8A] text-[#FAF9F4]'
                : 'border border-[#DDD7CA] bg-white text-[#4C4943] hover:bg-[#EFECE3]'
            }`}
          >
            {elderMode ? '大字模式 ✓' : '长辈大字'}
          </button>
        </div>

        {/* 30-Day Monthly Retest Reminder Banner (Wu Zhiying) OR Current Tier Pill */}
        {retestStatus.isDue ? (
          <button
            type="button"
            onClick={onOpenNDIFollowUp}
            className="w-full flex items-center justify-between gap-2 rounded-2xl border border-[#E8CC7E] bg-[#FDF5DE] px-4 py-2.5 text-left transition hover:bg-[#F9ECC4] cursor-pointer"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#6B4A14]">
              <CalendarClock className="h-4 w-4 shrink-0 text-[#D47847]" strokeWidth={1.9} />
              <span>已满 {retestStatus.daysSinceLast} 天，来做一次满月复评吧</span>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#8E4722]" />
          </button>
        ) : guidance || redFlag ? (
          <div className="pt-0.5">
            <button
              type="button"
              onClick={onOpenNDIFollowUp}
              className={`inline-flex items-center gap-2 rounded-[14px] px-4 py-2 text-[13px] font-semibold transition cursor-pointer ${
                isClinicalCaution
                  ? 'bg-[#FBF0EE] text-[#963B35] border border-[#EACBC6] hover:bg-[#F6E4E1]'
                  : 'bg-[#F4D57A] text-[#352A14] hover:bg-[#ECC862]'
              }`}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.9} />
              <span>
                {redFlag
                  ? '安全提醒 · 线下就诊指引'
                  : `${guidance?.label} · 查看随访`}
              </span>
            </button>
          </div>
        ) : null}
      </div>

      {/* ================= HEALING WATERCOLOR HERO ================= */}
      <div className="my-2 flex flex-col items-center">
        <button
          type="button"
          onClick={handleTapArt}
          className="group w-full cursor-pointer focus:outline-none"
          aria-label="轻触切换久坐揉颈与坐直舒展姿态示意"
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
            <span>{showRelief ? '坐直微收下巴 · 放松舒展' : '轻触画面 · 切换舒展姿态'}</span>
          </span>
          <span className="text-[#DCD6C9]">/</span>
          <span className="tabular-nums">
            {checkedToday ? '今日已打卡' : `打卡 ${checkIns.length} 天`}
          </span>
        </div>
      </div>

      {/* ================= NAVIGATION & PRIMARY ACTIONS ================= */}
      <div className="space-y-4 pt-1">
        {/* Clean Inline Nav Strip */}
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
            <span>随访复评</span>
          </button>
          <span className="text-[#D4CEC2] font-light">/</span>
          <button
            type="button"
            onClick={onOpenBadges}
            className="hover:text-[#3C6E8A] transition cursor-pointer"
          >
            <span>每日打卡</span>
          </button>
        </div>

        {/* Equal-Prominence Test + Training when untested (Huang Minglei), else sleek single CTA */}
        {!latestNDI && !redFlag ? (
          <div className="space-y-2.5">
            <p className="text-center text-[12px] text-[#7D786F]">
              首次使用请<strong className="text-[#23495E]">先做 1 分钟颈椎测试</strong>，排除不宜自练情况
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onOpenNDIFollowUp}
                className="btn-ink py-3.5 px-3 text-[14.5px] font-semibold inline-flex flex-col items-center justify-center gap-0.5 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <ClipboardCheck className="h-4 w-4 text-[#F4D57A]" strokeWidth={2} />
                  <span>① 颈椎测试</span>
                </span>
                <span className="text-[11px] font-normal text-[#DDD8CC]">建议先测</span>
              </button>

              <button
                type="button"
                onClick={onOpenGames}
                className="btn-apricot py-3.5 px-3 text-[14.5px] font-semibold inline-flex flex-col items-center justify-center gap-0.5 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <span>② 护颈训练</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </span>
                <span className="text-[11px] font-normal text-[#6B501B]">颈椎操 / 游戏</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 text-center">
            <button
              type="button"
              onClick={onOpenGames}
              className="btn-ink w-full py-4 px-6 text-[16px] font-medium inline-flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <span>开始护颈操 / 体感游戏</span>
              <ArrowRight className="h-4.5 w-4.5" strokeWidth={1.9} />
            </button>

            <button
              type="button"
              onClick={onOpenVideos}
              className="inline-flex items-center gap-1.5 py-0.5 text-[13px] font-medium text-[#3C6E8A] hover:text-[#23495E] transition cursor-pointer"
            >
              <span>颈椎科普与广医五院视频专栏</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
