import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  CheckCircle2,
  CloudSun,
  Feather,
  Sparkles,
  Wind,
} from 'lucide-react';
import { DAILY_MOBILITY_STEPS } from '../data/dailyMobility';
import { PainChangeStatus, TrainingSessionRecord } from '../types/clinical';
import { formatDuration } from '../utils/scoring';
import { calmAudio } from '../utils/sound';
import { VASPainModal } from './VASPainModal';

interface DailyMobilityGameProps {
  onBackToResult: () => void;
  onSessionSaved: (record: TrainingSessionRecord) => void;
  onOpenHistory: () => void;
}

export const DailyMobilityGame: React.FC<DailyMobilityGameProps> = ({
  onBackToResult,
  onSessionSaved,
  onOpenHistory,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [tapsDone, setTapsDone] = useState(0);
  const [cooldown, setCooldown] = useState(false);
  const [rippleKey, setRippleKey] = useState(0);
  const [feedbackText, setFeedbackText] = useState('按自己的舒适节奏慢慢完成一次，再轻点互动');
  const [startMs] = useState(() => Date.now());
  const [stage, setStage] = useState<'playing' | 'vas' | 'done'>('playing');
  const [savedRecord, setSavedRecord] = useState<TrainingSessionRecord | null>(null);

  const step = DAILY_MOBILITY_STEPS[stepIdx];

  useEffect(() => {
    setTapsDone(0);
    setCooldown(false);
    setFeedbackText(step.breathHint);
  }, [stepIdx, step.breathHint]);

  const handleGentleTap = () => {
    if (cooldown) return;
    const next = tapsDone + 1;
    setTapsDone(next);
    setRippleKey((k) => k + 1);
    setFeedbackText(step.positiveFeedback[Math.min(next - 1, step.positiveFeedback.length - 1)]);
    calmAudio.playRepDone();

    // Gentle 1.5s cooldown so users move smoothly rather than spam-clicking
    setCooldown(true);
    window.setTimeout(() => {
      setCooldown(false);
      if (next >= step.targetTaps) {
        if (stepIdx < DAILY_MOBILITY_STEPS.length - 1) {
          calmAudio.playNodeComplete();
          setStepIdx((i) => i + 1);
        } else {
          calmAudio.playSequenceComplete();
          setStage('vas');
        }
      }
    }, 1450);
  };

  const handleFinishVAS = (vasScore: number, painChange: PainChangeStatus, note: string) => {
    const dur = Math.max(10, Math.floor((Date.now() - startMs) / 1000));
    const record: TrainingSessionRecord = {
      id: `daily_${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'daily_mobility',
      completedNodes: DAILY_MOBILITY_STEPS.map((s) => s.id),
      totalRequiredNodes: DAILY_MOBILITY_STEPS.length,
      includedOptional: false,
      completionRate: 100,
      durationSec: dur,
      vasScore,
      painChange,
      note,
    };
    onSessionSaved(record);
    setSavedRecord(record);
    setStage('done');
  };

  if (stage === 'vas') {
    return (
      <div className="space-y-4 pb-10">
        <VASPainModal
          title="工位微放松完成 · 记录此刻颈部感受"
          subtitle="花 5 秒记录一下微放松后的 VAS 疼痛分值，帮助追踪日常舒缓效果。"
          onSubmit={handleFinishVAS}
        />
      </div>
    );
  }

  if (stage === 'done' && savedRecord) {
    return (
      <div className="space-y-5 pb-10">
        <section className="rounded-3xl border border-[#D4E6DC] bg-white p-6 sm:p-8 text-center shadow-[0_12px_34px_rgba(44,110,88,0.08)] space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDF4E5] text-[#C98643]">
            <Sparkles className="h-8 w-8" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#B67430]">
              DESK BREAK COMPLETE
            </div>
            <h1 className="mt-1.5 text-2xl font-bold text-[#1A2622]">本次工位舒颈小憩已完成</h1>
            <p className="mt-2 text-sm text-[#586762]">
              用时 <strong className="text-[#1F2926] tabular-nums">{formatDuration(savedRecord.durationSec)}</strong>，
              疼痛自评 <strong className="text-[#1F2926] tabular-nums">{savedRecord.vasScore}/10 分</strong>。
              建议久坐办公时每天安排 2—3 次这样轻快的 2 分钟微打断。
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={onBackToResult}
              className="inline-flex flex-1 items-center justify-center rounded-2xl bg-[#2C6E58] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#235947] cursor-pointer"
            >
              返回评估报告
            </button>
            <button
              type="button"
              onClick={onOpenHistory}
              className="inline-flex flex-1 items-center justify-center rounded-2xl border border-[#DAD5CB] bg-white px-5 py-3.5 text-sm font-semibold text-[#3C4A45] hover:bg-[#F7F5F0] cursor-pointer"
            >
              查看康复日志
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-10">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToResult}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium text-[#4E5E58] hover:bg-white/80 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>评估报告</span>
        </button>

        <button
          type="button"
          onClick={onBackToResult}
          className="inline-flex items-center gap-1 rounded-xl border border-[#EABABA] bg-[#FDF2F2] px-3 py-1.5 text-xs font-semibold text-[#A62B2B] hover:bg-[#FCE5E5] cursor-pointer"
        >
          <AlertOctagon className="h-3.5 w-3.5" />
          <span>不适随时退出</span>
        </button>
      </div>

      {/* Main Breezy Interactive Card */}
      <section className="rounded-3xl border border-[#E3DFD6] bg-white/95 p-5 sm:p-7 shadow-[0_12px_34px_rgba(31,41,38,0.06)] space-y-5">
        {/* Progress Steps */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF3E5] px-3 py-1 text-xs font-semibold text-[#9A5B1A]">
              <Wind className="h-3.5 w-3.5" />
              工位微风 · 日常颈椎活动游戏
            </span>
            <h1 className="mt-2 text-xl sm:text-2xl font-bold text-[#1A2622]">{step.title}</h1>
            <div className="mt-0.5 text-xs text-[#6B7974]">{step.subtitle}</div>
          </div>

          <div className="text-right">
            <div className="text-[11px] text-[#6B7974]">站次进度</div>
            <div className="text-lg font-extrabold text-[#2C6E58] tabular-nums">
              {stepIdx + 1} / {DAILY_MOBILITY_STEPS.length}
            </div>
          </div>
        </div>

        {/* Station Bar */}
        <div className="grid grid-cols-4 gap-2">
          {DAILY_MOBILITY_STEPS.map((s, idx) => (
            <div
              key={s.id}
              className={`h-2 rounded-full transition-all ${
                idx < stepIdx
                  ? 'bg-[#2C6E58]'
                  : idx === stepIdx
                    ? 'bg-[#C98643]'
                    : 'bg-[#E7E3DA]'
              }`}
            />
          ))}
        </div>

        {/* Interactive Calm Stage */}
        <div className="relative overflow-hidden rounded-3xl border border-[#DCE8E2] bg-gradient-to-br from-[#EEF7F3] via-[#FBF9F4] to-[#FDF5EA] p-6 text-center space-y-4">
          {/* Animated ambient icon + ripple */}
          <div className="relative mx-auto flex h-32 w-32 items-center justify-center">
            {rippleKey > 0 && (
              <span
                key={rippleKey}
                className="animate-ripple absolute inset-2 rounded-full border-2 border-[#2C6E58]/50"
              />
            )}
            <div className="animate-gentle-float relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-white shadow-[0_8px_24px_rgba(44,110,88,0.14)] border border-[#D4E6DC] text-[#2C6E58]">
              {step.visualTheme === 'horizon' && <CloudSun className="h-10 w-10 text-[#C98643]" />}
              {step.visualTheme === 'nod' && <Feather className="h-10 w-10 text-[#2C6E58]" />}
              {step.visualTheme === 'shoulder' && <Wind className="h-10 w-10 text-[#2D6E7B]" />}
              {step.visualTheme === 'gaze' && <Sparkles className="h-10 w-10 text-[#2C6E58]" />}
            </div>
          </div>

          <p className="mx-auto max-w-md text-sm sm:text-base font-medium leading-relaxed text-[#24342F]">
            {step.cue}
          </p>

          {/* Collected gentle petals/dots */}
          <div className="flex items-center justify-center gap-2.5 pt-1">
            {Array.from({ length: step.targetTaps }).map((_, i) => {
              const lit = i < tapsDone;
              return (
                <div
                  key={i}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                    lit
                      ? 'scale-105 border-[#2C6E58] bg-[#2C6E58] text-white shadow-sm'
                      : 'border-[#D5DFDA] bg-white/80 text-[#97A6A0]'
                  }`}
                >
                  {lit ? <CheckCircle2 className="h-4.5 w-4.5" /> : <span className="text-xs font-bold">{i + 1}</span>}
                </div>
              );
            })}
          </div>

          <div className="min-h-[24px] text-xs sm:text-sm font-semibold text-[#235D49]">
            {feedbackText}
          </div>
        </div>

        {/* Interactive Gentle Tap Button */}
        <button
          type="button"
          disabled={cooldown}
          onClick={handleGentleTap}
          className={`w-full rounded-2xl px-6 py-4 text-base font-semibold text-white transition ${
            cooldown
              ? 'bg-[#6F9688] cursor-wait'
              : 'bg-[#2C6E58] hover:bg-[#235947] shadow-[0_6px_18px_rgba(44,110,88,0.22)] active:scale-[0.99] cursor-pointer'
          }`}
        >
          {cooldown
            ? '很好，缓一缓呼吸再继续...'
            : `我慢慢完成了第 ${Math.min(tapsDone + 1, step.targetTaps)} 次 · 点亮反馈 (${tapsDone}/${step.targetTaps})`}
        </button>

        <p className="text-center text-xs text-[#73817C]">
          温和提醒：动作全程无痛小幅度，切勿快速甩头或做大幅度“米字操”。
        </p>
      </section>
    </div>
  );
};
