import React from 'react';
import { Award, Check, ChevronLeft, Flame, Sparkles } from 'lucide-react';
import {
  CheckInRecord,
  NDIAssessmentResult,
  TrainingSessionRecord,
} from '../types/clinical';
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
      dayLabel: offset === 0 ? '今天' : `周${weekNames[d.getDay()]}`,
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
  const hasMcKenzie = trainingHistory.some((t) => t.type === 'mckenzie' && !t.stoppedEarlyForDiscomfort);
  const hasStarfighter = checkIns.some((c) => c.activities.includes('starfighter'));

  const badges = [
    {
      id: 'first_ndi',
      name: '科学启程',
      desc: '完成首次颈椎状态测评',
      emoji: '🩺',
      unlocked: ndiHistory.length >= 1,
      accent: 'from-[#38BDF8] to-[#0284C7]',
    },
    {
      id: 'first_day',
      name: '元气首日',
      desc: '完成第 1 次每日护颈打卡',
      emoji: '☀️',
      unlocked: totalDays >= 1,
      accent: 'from-[#FB923C] to-[#EA580C]',
    },
    {
      id: 'three_days',
      name: '三日坚持',
      desc: '累计打卡满 3 天',
      emoji: '🔥',
      unlocked: totalDays >= 3,
      accent: 'from-[#F97316] to-[#DC2626]',
    },
    {
      id: 'mckenzie_pro',
      name: '麦肯基达人',
      desc: '完成 1 次麦肯基临床序列',
      emoji: '🛡️',
      unlocked: hasMcKenzie,
      accent: 'from-[#34D399] to-[#059669]',
    },
    {
      id: 'star_pilot',
      name: '星际领航员',
      desc: '体验 1 次星际护颈战机',
      emoji: '🚀',
      unlocked: hasStarfighter,
      accent: 'from-[#60A5FA] to-[#2563EB]',
    },
    {
      id: 'long_guardian',
      name: '长期守护者',
      desc: '完成随访复评或打卡满 7 天',
      emoji: '🏅',
      unlocked: ndiHistory.length >= 2 || totalDays >= 7,
      accent: 'from-[#FBBF24] to-[#D97706]',
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="min-h-[calc(100vh-24px)] px-5 py-5 sm:px-6 space-y-6 pb-10">
      {/* Top Bar */}
      <div className="relative flex items-center justify-center py-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回"
          className="absolute left-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#1E3A5F] text-[#153152] hover:bg-[#E0F2FE] cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-extrabold text-[#153152]">每日打卡与护颈勋章</h1>
      </div>

      {/* Daily Check-In Summary Card */}
      <section className="rounded-[26px] border-2 border-[#CBE4F5] bg-white p-5 shadow-[0_10px_28px_rgba(14,116,179,0.08)] space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-[#647E99]">累计护颈打卡</div>
            <div className="mt-0.5 text-3xl font-extrabold text-[#153152] tabular-nums">
              {totalDays} <span className="text-sm font-bold text-[#647E99]">天</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-[#FFF7ED] border border-[#FDBA74] px-3.5 py-1.5 text-xs font-extrabold text-[#C2410C]">
            <Award className="h-4 w-4 text-[#EA580C]" />
            <span>已点亮 {unlockedCount} / {badges.length} 枚勋章</span>
          </div>
        </div>

        {/* 7-Day Calendar Row */}
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {last7.map((d) => {
            const done = checkedDates.has(d.dateStr);
            return (
              <div key={d.dateStr} className="flex flex-col items-center gap-1.5">
                <span
                  className={`text-[11px] font-bold ${
                    d.isToday ? 'text-[#EA580C]' : 'text-[#6B849D]'
                  }`}
                >
                  {d.dayLabel}
                </span>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition ${
                    done
                      ? 'border-[#EA580C] bg-[#FB923C] text-white shadow-xs'
                      : d.isToday
                        ? 'border-dashed border-[#0284C7] bg-[#F0F9FF] text-[#0284C7]'
                        : 'border-[#DCECF7] bg-[#F8FCFF] text-[#B4C8DB]'
                  }`}
                >
                  {done ? <Check className="h-4.5 w-4.5 stroke-[3]" /> : <span className="text-xs">·</span>}
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          disabled={checkedToday}
          onClick={onManualCheckInToday}
          className={`w-full rounded-full py-3.5 text-base font-extrabold transition inline-flex items-center justify-center gap-2 ${
            checkedToday
              ? 'bg-[#E0F2FE] text-[#0369A1] cursor-default'
              : 'bg-gradient-to-r from-[#FB923C] to-[#F97316] text-white shadow-[0_6px_16px_rgba(249,115,22,0.28)] hover:brightness-105 cursor-pointer'
          }`}
        >
          {checkedToday ? (
            <>
              <Sparkles className="h-5 w-5 text-[#0284C7]" />
              <span>今日已完成护颈打卡 · 明天继续加油！</span>
            </>
          ) : (
            <>
              <Flame className="h-5 w-5" />
              <span>完成今日护颈 · 点亮打卡记录</span>
            </>
          )}
        </button>
      </section>

      {/* Medal Badges Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-extrabold text-[#153152]">我的护颈成就勋章</h2>
          <span className="text-xs text-[#6B849D]">坚持打卡自动点亮</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-3xl border-2 p-4 text-center space-y-2 transition ${
                b.unlocked
                  ? 'border-[#BAE6FD] bg-white shadow-[0_6px_18px_rgba(14,116,179,0.08)]'
                  : 'border-[#E2EDF6] bg-[#F5FAFE]/70 opacity-65'
              }`}
            >
              <div
                className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full text-2xl ${
                  b.unlocked
                    ? `bg-gradient-to-br ${b.accent} shadow-sm`
                    : 'bg-[#E2EDF5] grayscale'
                }`}
              >
                <span>{b.emoji}</span>
              </div>
              <div className="text-sm font-extrabold text-[#153152]">{b.name}</div>
              <div className="text-[11px] leading-snug text-[#5D7792]">{b.desc}</div>
              <div
                className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  b.unlocked
                    ? 'bg-[#DCFCE7] text-[#15803D]'
                    : 'bg-[#E2E8F0] text-[#64748B]'
                }`}
              >
                {b.unlocked ? '已获得' : '未解锁'}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
