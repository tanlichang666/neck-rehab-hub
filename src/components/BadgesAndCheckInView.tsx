import React from 'react';
import {
  Activity,
  Award,
  CalendarCheck,
  Check,
  ChevronLeft,
  Compass,
  Heart,
  ShieldCheck,
  Sun,
} from 'lucide-react';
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
  const hasMcKenzie = trainingHistory.some(
    (t) => t.type === 'mckenzie' && !t.stoppedEarlyForDiscomfort
  );
  const hasStarfighter = checkIns.some((c) => c.activities.includes('starfighter'));

  const badges = [
    {
      id: 'first_ndi',
      name: '科学启程',
      desc: '完成首次颈椎评估',
      Icon: ShieldCheck,
      unlocked: ndiHistory.length >= 1,
      bg: 'bg-[#DCEBF2] text-[#2F5B6D]',
    },
    {
      id: 'first_day',
      name: '元气首日',
      desc: '完成第 1 次每日打卡',
      Icon: Sun,
      unlocked: totalDays >= 1,
      bg: 'bg-[#F4E6CC] text-[#6B502A]',
    },
    {
      id: 'three_days',
      name: '三日坚持',
      desc: '累计护颈打卡 3 天',
      Icon: CalendarCheck,
      unlocked: totalDays >= 3,
      bg: 'bg-[#E3EDE6] text-[#3D634B]',
    },
    {
      id: 'mckenzie_pro',
      name: '麦肯基达人',
      desc: '完成 1 次麦肯基序列',
      Icon: Activity,
      unlocked: hasMcKenzie,
      bg: 'bg-[#DCEBF2] text-[#2F5B6D]',
    },
    {
      id: 'star_pilot',
      name: '轻快护颈',
      desc: '体验 1 次星际战机',
      Icon: Compass,
      unlocked: hasStarfighter,
      bg: 'bg-[#F4E6CC] text-[#6B502A]',
    },
    {
      id: 'long_guardian',
      name: '长期守护',
      desc: '完成随访或打卡 7 天',
      Icon: Heart,
      unlocked: ndiHistory.length >= 2 || totalDays >= 7,
      bg: 'bg-[#E3EDE6] text-[#3D634B]',
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="min-h-[calc(100vh-24px)] px-7 py-7 sm:px-8 space-y-7 pb-12">
      {/* Top Bar */}
      <div className="relative flex items-center justify-center py-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回"
          className="absolute left-0 flex h-8 w-8 items-center justify-center rounded-full border border-[#D8D0C3] text-[#4E4942] hover:bg-[#F2EDE4] transition cursor-pointer"
        >
          <ChevronLeft className="h-4.5 w-4.5" strokeWidth={1.7} />
        </button>
        <h1 className="text-[17px] font-semibold text-[#33302C]">打卡与勋章</h1>
      </div>

      {/* Daily Check-In Cream Card */}
      <section className="cream-card p-6 space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-xs text-[#8E877C]">累计护颈打卡</div>
            <div className="mt-1 font-editorial text-3xl font-semibold text-[#2F2C28] tabular-nums">
              {totalDays} <span className="text-sm font-normal text-[#8E877C]">天</span>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4EFE6] px-3 py-1.5 text-xs font-medium text-[#615A50]">
            <Award className="h-3.5 w-3.5 text-[#8A6D43]" strokeWidth={1.6} />
            <span>已点亮 {unlockedCount} / {badges.length}</span>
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
                    d.isToday ? 'font-semibold text-[#2F5B6D]' : 'text-[#9B9489]'
                  }`}
                >
                  {d.dayLabel}
                </span>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                    done
                      ? 'bg-[#DCEBF2] text-[#2F5B6D]'
                      : d.isToday
                        ? 'border border-dashed border-[#A6C4D3] bg-[#FAF8F4] text-[#7D9FAE]'
                        : 'bg-[#F5F1E9] text-[#C8C1B6]'
                  }`}
                >
                  {done ? <Check className="h-4 w-4" strokeWidth={2} /> : <span className="text-xs">·</span>}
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
              ? 'rounded-2xl bg-[#F4F0E7] text-[#8E877C] cursor-default'
              : 'btn-soft-butter cursor-pointer'
          }`}
        >
          {checkedToday ? '今日已完成护颈打卡' : '记录今日护颈打卡'}
        </button>
      </section>

      {/* Soft Cream Badges Grid */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[15px] font-semibold text-[#33302C]">护颈成就勋章</h2>
          <span className="text-xs text-[#9E978C]">坚持打卡自动点亮</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {badges.map((b) => {
            const Icon = b.Icon;
            return (
              <div
                key={b.id}
                className={`rounded-2xl border p-4 text-center space-y-2.5 transition ${
                  b.unlocked
                    ? 'border-[#EAE4D8] bg-white shadow-[0_4px_16px_rgba(72,62,48,0.03)]'
                    : 'border-[#EFEAE0] bg-[#F6F2EA]/70 opacity-60'
                }`}
              >
                <div
                  className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
                    b.unlocked ? b.bg : 'bg-[#EAE4D9] text-[#A8A196]'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.6} />
                </div>
                <div className="text-sm font-semibold text-[#33302C]">{b.name}</div>
                <div className="text-[11px] leading-snug text-[#8E877C]">{b.desc}</div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
