import React from 'react';
import {
  Activity,
  Award,
  CalendarCheck,
  Check,
  ChevronLeft,
  Clock,
  Compass,
  Flame,
  Heart,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import {
  CheckInRecord,
  NDIAssessmentResult,
  TrainingSessionRecord,
} from '../types/clinical';
import {
  computeStreakDays,
  computeTotalTrainingSec,
  formatDuration,
  formatDurationCompact,
} from '../utils/scoring';
import { getTodayDateStr } from '../utils/storage';

interface BadgesAndCheckInViewProps {
  checkIns: CheckInRecord[];
  ndiHistory: NDIAssessmentResult[];
  trainingHistory: TrainingSessionRecord[];
  onManualCheckInToday: () => void;
  onBack: () => void;
}

function getLast7Days(): { dateStr: string; dayLabel: string; isToday: boolean }[] {
  const weekNames = ['日', '一', '二', '三', '四', '五', '六'];
  const todayStr = getTodayDateStr();
  const out: { dateStr: string; dayLabel: string; isToday: boolean }[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    out.push({
      dateStr,
      dayLabel: offset === 0 ? '今天' : weekNames[d.getDay()],
      isToday: dateStr === todayStr,
    });
  }
  return out;
}

export const BadgesAndCheckInView: React.FC<BadgesAndCheckInViewProps> = ({
  checkIns,
  ndiHistory,
  trainingHistory,
  onManualCheckInToday,
  onBack,
}) => {
  const todayStr = getTodayDateStr();
  const checkedDates = new Set(checkIns.map((c) => c.date));
  const checkedToday = checkedDates.has(todayStr);
  const last7 = getLast7Days();

  const totalDays = checkIns.length;
  const streakDays = computeStreakDays(checkIns);
  const totalSec = computeTotalTrainingSec(trainingHistory);
  const totalDurCompact = formatDurationCompact(totalSec);

  const hasMcKenzie = trainingHistory.some(
    (t) => t.type === 'mckenzie' && !t.stoppedEarlyForDiscomfort
  );
  const hasStarfighter =
    checkIns.some((c) => c.activities.includes('starfighter')) ||
    trainingHistory.some((t) => t.type === 'starfighter');

  const badges = [
    {
      id: 'first_ndi',
      name: '科学启程',
      desc: '完成首次颈椎测试',
      Icon: ShieldCheck,
      unlocked: ndiHistory.length >= 1,
      bg: 'bg-[#E8F1F5] text-[#23495E]',
      peel: '#7FAAC0',
    },
    {
      id: 'first_day',
      name: '元气首日',
      desc: '完成第 1 次每日打卡',
      Icon: Sun,
      unlocked: totalDays >= 1,
      bg: 'bg-[#FDF5DE] text-[#8E4722]',
      peel: '#E5B952',
    },
    {
      id: 'three_days',
      name: '三日坚持',
      desc: '累计护颈打卡 3 天',
      Icon: CalendarCheck,
      unlocked: totalDays >= 3,
      bg: 'bg-[#EAF3E7] text-[#315434]',
      peel: '#7FA876',
    },
    {
      id: 'mckenzie_pro',
      name: '护颈操达人',
      desc: '完成 1 次坐位护颈操',
      Icon: Activity,
      unlocked: hasMcKenzie,
      bg: 'bg-[#E8F1F5] text-[#23495E]',
      peel: '#3C6E8A',
    },
    {
      id: 'star_pilot',
      name: '体感护颈',
      desc: '体验 1 次星际战机',
      Icon: Compass,
      unlocked: hasStarfighter,
      bg: 'bg-[#FBECE3] text-[#8E4722]',
      peel: '#D47847',
    },
    {
      id: 'long_guardian',
      name: '长期守护',
      desc: '完成复评或打卡 7 天',
      Icon: Heart,
      unlocked: ndiHistory.length >= 2 || totalDays >= 7,
      bg: 'bg-[#EAF3E7] text-[#315434]',
      peel: '#6F9E68',
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="min-h-[calc(100vh-48px)] px-6 py-7 sm:px-8 space-y-6 pb-12 animate-fade-up">
      {/* Native Minimal Top Bar */}
      <div className="relative flex items-center justify-center py-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回"
          className="btn-back-circle absolute left-0 cursor-pointer"
        >
          <ChevronLeft className="h-4.5 w-4.5" strokeWidth={1.9} />
        </button>
        <h1 className="text-[17px] font-semibold text-[#2B2A27]">每日打卡与进度</h1>
      </div>

      {/* Warm Oat Daily Check-In + Cumulative Duration Panel (Zhang Yuanfan) */}
      <section className="paper-oat p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-2xl bg-white px-2.5 py-3">
            <div className="inline-flex items-center gap-1 text-[11px] text-[#7D786F]">
              <CalendarCheck className="h-3.5 w-3.5 text-[#7FA876]" />
              <span>累计打卡</span>
            </div>
            <div className="mt-1 text-2xl font-bold text-[#2B2A27] tabular-nums leading-none">
              {totalDays}
              <span className="ml-0.5 text-xs font-normal text-[#7D786F]">天</span>
            </div>
          </div>

          <div className="rounded-2xl bg-white px-2.5 py-3">
            <div className="inline-flex items-center gap-1 text-[11px] text-[#7D786F]">
              <Clock className="h-3.5 w-3.5 text-[#3C6E8A]" />
              <span>累计时长</span>
            </div>
            <div className="mt-1 text-2xl font-bold text-[#23495E] tabular-nums leading-none">
              {totalDurCompact.value}
              <span className="ml-0.5 text-xs font-normal text-[#7D786F]">{totalDurCompact.unit}</span>
            </div>
          </div>

          <div className="rounded-2xl bg-white px-2.5 py-3">
            <div className="inline-flex items-center gap-1 text-[11px] text-[#7D786F]">
              <Flame className="h-3.5 w-3.5 text-[#D47847]" />
              <span>连续打卡</span>
            </div>
            <div className="mt-1 text-2xl font-bold text-[#8E4722] tabular-nums leading-none">
              {streakDays}
              <span className="ml-0.5 text-xs font-normal text-[#7D786F]">天</span>
            </div>
          </div>
        </div>

        {/* 7-Day Minimal Calendar Row */}
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {last7.map((d) => {
            const done = checkedDates.has(d.dateStr);
            return (
              <div key={d.dateStr} className="flex flex-col items-center gap-2">
                <span
                  className={`text-[11px] ${
                    d.isToday ? 'font-bold text-[#3C6E8A]' : 'text-[#8E897F]'
                  }`}
                >
                  {d.dayLabel}
                </span>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                    done
                      ? 'bg-[#7FA876] text-white'
                      : d.isToday
                        ? 'border border-dashed border-[#3C6E8A] bg-white text-[#3C6E8A]'
                        : 'bg-[#FAF9F4] text-[#C5C0B6]'
                  }`}
                >
                  {done ? (
                    <Check className="h-4 w-4" strokeWidth={2.4} />
                  ) : (
                    <span className="text-xs">·</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          disabled={checkedToday}
          onClick={onManualCheckInToday}
          className={`w-full py-3.5 text-[15px] font-semibold transition ${
            checkedToday
              ? 'rounded-2xl bg-white/75 text-[#8E897F] cursor-default'
              : 'btn-apricot cursor-pointer'
          }`}
        >
          {checkedToday ? '今日已完成护颈打卡 ✓' : '一键记录今日护颈打卡'}
        </button>
      </section>

      {/* Recent Training Duration & Discomfort Feedback Log */}
      {trainingHistory.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[15px] font-bold text-[#2B2A27]">近期训练与体感记录</h2>
            <span className="text-xs text-[#989389]">共 {trainingHistory.length} 次</span>
          </div>
          <div className="space-y-2.5">
            {trainingHistory.slice(0, 5).map((rec) => (
              <div
                key={rec.id}
                className="paper-card px-4 py-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between text-[#2B2A27] font-semibold">
                  <span>
                    {rec.type === 'mckenzie'
                      ? '坐位护颈操（麦肯基）'
                      : rec.type === 'starfighter'
                        ? '星际护颈战机（体感）'
                        : '日常护颈活动'}
                  </span>
                  <span className="text-[#3C6E8A] tabular-nums">{formatDuration(rec.durationSec)}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-1 text-[#6E6A62] tabular-nums">
                  <span>
                    疼痛评分 {rec.vasScore}/10
                    {rec.discomfortFeedback && rec.discomfortFeedback.length > 0
                      ? ` · ${rec.discomfortFeedback.slice(0, 2).join('、')}`
                      : ''}
                  </span>
                  <span className="text-[11px] text-[#989389]">
                    {rec.timestamp.slice(5, 10)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Editorial Sticker Badges Grid */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[15px] font-bold text-[#2B2A27]">
            <span className="marker-underline">护颈成就贴纸</span>
          </h2>
          <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#625F58]">
            <Award className="h-3.5 w-3.5 text-[#D47847]" strokeWidth={1.8} />
            <span>
              {unlockedCount} / {badges.length}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {badges.map((b) => {
            const Icon = b.Icon;
            return (
              <div
                key={b.id}
                className={`relative overflow-hidden rounded-2xl border p-4 text-center space-y-2 transition ${
                  b.unlocked
                    ? 'border-[#E6E1D5] bg-white shadow-[0_6px_20px_rgba(43,42,39,0.035)]'
                    : 'border-[#ECE7DC] bg-[#F2EFE5]/60 opacity-55'
                }`}
              >
                <div
                  className={`relative mx-auto flex h-11 w-11 items-center justify-center rounded-full ${
                    b.unlocked ? b.bg : 'bg-[#E5E0D4] text-[#9E998E]'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                  {b.unlocked && (
                    <span
                      className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-tl-md rounded-br-full"
                      style={{ backgroundColor: b.peel, opacity: 0.7 }}
                    />
                  )}
                </div>
                <div className="text-sm font-bold text-[#2B2A27]">{b.name}</div>
                <div className="text-[11px] leading-snug text-[#7D786F]">{b.desc}</div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
