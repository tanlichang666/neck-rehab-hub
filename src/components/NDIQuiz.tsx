import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardList,
  SkipForward,
} from 'lucide-react';
import {
  NDI_INTRO_TEXT,
  NDI_MIN_REQUIRED_QUESTIONS,
  NDI_QUESTIONS,
} from '../data/ndiScale';
import { NDIAnswerValue, NDIAssessmentResult, UserProfile } from '../types/clinical';
import { evaluateNDI } from '../utils/scoring';

interface NDIQuizProps {
  profile: UserProfile;
  onBackToIntake: () => void;
  onComplete: (result: NDIAssessmentResult) => void;
}

export const NDIQuiz: React.FC<NDIQuizProps> = ({
  profile,
  onBackToIntake,
  onComplete,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, NDIAnswerValue>>({});
  const [showReview, setShowReview] = useState(false);

  const currentQ = NDI_QUESTIONS[currentIdx];
  const currentAnswer = answers[currentQ.id] ?? null;

  const stats = useMemo(() => {
    let answered = 0;
    const skipped: { id: number; shortTitle: string; reason: 'na' | 'skipped' }[] = [];
    for (const q of NDI_QUESTIONS) {
      const val = answers[q.id];
      if (typeof val === 'number') {
        answered += 1;
      } else if (val === 'na') {
        skipped.push({ id: q.id, shortTitle: q.shortTitle, reason: 'na' });
      } else {
        skipped.push({ id: q.id, shortTitle: q.shortTitle, reason: 'skipped' });
      }
    }
    return { answered, skipped };
  }, [answers]);

  const selectOption = (value: NDIAnswerValue) => {
    setAnswers((prev) => ({ ...prev, [currentQ.id]: value }));
  };

  const handleNext = () => {
    if (currentIdx < NDI_QUESTIONS.length - 1) {
      setCurrentIdx((idx) => idx + 1);
    } else {
      setShowReview(true);
    }
  };

  const handleSkipCurrent = () => {
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: currentQ.allowNotApplicable ? 'na' : null,
    }));
    handleNext();
  };

  const handleConfirmSubmit = () => {
    const evalOutcome = evaluateNDI(answers, profile);
    if (!evalOutcome.valid) {
      return;
    }
    onComplete(evalOutcome.result);
  };

  // Pre-submit confirmation summary screen
  if (showReview) {
    const enoughAnswers = stats.answered >= NDI_MIN_REQUIRED_QUESTIONS;
    const skippedSummaryText =
      stats.skipped.length === 0
        ? '全部 10 题均已作答'
        : stats.skipped
            .map((s) => `${s.shortTitle}题未作答${s.reason === 'na' ? '（不适用）' : ''}`)
            .join('、');

    return (
      <div className="space-y-5 pb-10">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowReview(false)}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium text-[#4E5E58] hover:bg-white/80 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>返回修改题目</span>
          </button>
          <span className="rounded-full bg-[#E9F3EE] px-3 py-1 text-xs font-semibold text-[#235D49]">
            提交前核对
          </span>
        </div>

        <section className="rounded-3xl border border-[#E4E0D8] bg-white/95 p-6 sm:p-8 shadow-[0_10px_30px_rgba(31,41,38,0.05)] space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EDF5F1] text-[#2C6E58]">
              <ClipboardList className="h-5.5 w-5.5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#1A2622]">确认提交 NDI 评估问卷</h1>
              <p className="mt-1 text-sm text-[#4F5D58]">
                已完成 <strong className="text-[#1F2926] tabular-nums">{stats.answered}/10</strong> 题
                {stats.skipped.length > 0 ? `，${skippedSummaryText}` : '，无缺失项'}。
              </p>
            </div>
          </div>

          {!enoughAnswers ? (
            <div className="rounded-2xl border border-[#EABABA] bg-[#FDF2F2] p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#A12727]">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                <span>请完成至少 8 题以获得更准确的评估</span>
              </div>
              <p className="text-xs text-[#6F4343] leading-relaxed">
                当前仅完成 {stats.answered} 题，低于临床量表最低有效题数（8 题），系统暂不输出分层结果。请点击下方未作答题目补充选择：
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#CDE1D6] bg-[#F3F9F6] p-4 text-xs sm:text-sm text-[#2A5948] leading-relaxed">
              <div className="font-semibold">计分方式透明说明</div>
              <p className="mt-1">
                NDI 颈椎功能受损指数 = 总分 ÷（实际完成项目数 {stats.answered} × 5）× 100%。
                {stats.skipped.some((s) => s.id === 9 && s.reason === 'na') &&
                  ' 驾驶题已标记为“不适用”，按量表规则从分母中扣除，不影响评估效度。'}
              </p>
            </div>
          )}

          {/* Question Status Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {NDI_QUESTIONS.map((q, i) => {
              const val = answers[q.id];
              const isAnswered = typeof val === 'number';
              const isNA = val === 'na';
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setCurrentIdx(i);
                    setShowReview(false);
                  }}
                  className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                    isAnswered
                      ? 'border-[#C6DED1] bg-[#F5FAF7] hover:border-[#2C6E58]'
                      : isNA
                        ? 'border-[#E6DAC8] bg-[#FCF9F3] hover:border-[#C98643]'
                        : 'border-[#E8C5C5] bg-[#FEF6F6] hover:border-[#B83B3B]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#45544E]">第{q.id}题</span>
                    {isAnswered ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#2C6E58]" />
                    ) : (
                      <span className="text-[11px] text-[#9A6024]">{isNA ? '不适用' : '未填'}</span>
                    )}
                  </div>
                  <div className="mt-1 text-xs font-medium text-[#1F2926] truncate">{q.shortTitle}</div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowReview(false)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#DAD5CB] bg-white px-5 py-3.5 text-sm font-semibold text-[#3C4A45] hover:bg-[#F7F5F0] cursor-pointer"
            >
              <span>返回检查或补答</span>
            </button>
            <button
              type="button"
              disabled={!enoughAnswers}
              onClick={handleConfirmSubmit}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-base font-semibold text-white transition ${
                enoughAnswers
                  ? 'bg-[#2C6E58] hover:bg-[#235947] shadow-[0_6px_16px_rgba(44,110,88,0.22)] cursor-pointer'
                  : 'bg-[#BCC6C1] cursor-not-allowed'
              }`}
            >
              <span>确认并查看评估结果</span>
              <ArrowRight className="h-4.5 w-4.5" />
            </button>
          </div>
        </section>
      </div>
    );
  }

  const progressPct = ((currentIdx + 1) / NDI_QUESTIONS.length) * 100;

  return (
    <div className="space-y-4 pb-10">
      {/* Top Bar & Progress */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToIntake}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium text-[#4E5E58] hover:bg-white/80 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>基本信息</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#235D49] bg-[#E9F3EE] px-3 py-1 rounded-full tabular-nums">
            第 {currentIdx + 1} 题 / 共 {NDI_QUESTIONS.length} 题
          </span>
        </div>
      </div>

      {/* Progress Track + Quick Jump Dots */}
      <div className="rounded-2xl border border-[#E6E2D9] bg-white/90 px-4 py-3 space-y-2.5">
        <div className="flex items-center justify-between text-xs text-[#63716C]">
          <span>颈椎功能障碍指数（NDI）问卷 · 预计 3—7 分钟</span>
          <span className="tabular-nums font-medium text-[#2C6E58]">已答 {stats.answered}/10</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE6DD]">
          <div
            className="h-full rounded-full bg-[#2C6E58] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between gap-1 pt-0.5">
          {NDI_QUESTIONS.map((q, idx) => {
            const val = answers[q.id];
            const isCurrent = idx === currentIdx;
            const isDone = typeof val === 'number';
            const isNA = val === 'na';
            return (
              <button
                key={q.id}
                type="button"
                title={`第${q.id}题：${q.shortTitle}`}
                onClick={() => setCurrentIdx(idx)}
                className={`h-7 flex-1 rounded-lg text-xs font-semibold tabular-nums transition cursor-pointer ${
                  isCurrent
                    ? 'bg-[#2C6E58] text-white shadow-sm'
                    : isDone
                      ? 'bg-[#E3F1EA] text-[#225B47] hover:bg-[#D2E9DD]'
                      : isNA
                        ? 'bg-[#F8EFE1] text-[#9A6024]'
                        : 'bg-[#F3F1EC] text-[#788580] hover:bg-[#E9E6DF]'
                }`}
              >
                {q.id}
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle Intro on Q1 */}
      {currentIdx === 0 && (
        <div className="rounded-2xl border border-[#E5E2DA] bg-[#FAF9F4] px-4 py-3 text-xs leading-relaxed text-[#5C6A65]">
          {NDI_INTRO_TEXT}
        </div>
      )}

      {/* Question Card */}
      <section className="rounded-3xl border border-[#E4E0D8] bg-white/95 p-5 sm:p-7 shadow-[0_10px_30px_rgba(31,41,38,0.05)]">
        <div className="space-y-1.5 pb-4 border-b border-[#EFECE5]">
          <div className="text-xs font-semibold tracking-wide text-[#2C6E58]">
            问题 {currentQ.id} / 10
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1A2622]">{currentQ.title}</h1>
          {currentQ.hint && <p className="text-xs sm:text-sm text-[#63716C]">{currentQ.hint}</p>}
        </div>

        {/* 6 Verbatim Options Vertically Stacked */}
        <div className="mt-5 space-y-2.5" role="radiogroup" aria-label={currentQ.title}>
          {currentQ.options.map((optionText, score) => {
            const isSelected = currentAnswer === score;
            return (
              <button
                key={score}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => selectOption(score as 0 | 1 | 2 | 3 | 4 | 5)}
                className={`group flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition cursor-pointer ${
                  isSelected
                    ? 'border-[#2C6E58] bg-[#EEF6F2] shadow-[0_2px_10px_rgba(44,110,88,0.1)]'
                    : 'border-[#E6E2D9] bg-[#FCFBF8] hover:border-[#2C6E58]/45 hover:bg-white'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                    isSelected
                      ? 'border-[#2C6E58] bg-[#2C6E58] text-white'
                      : 'border-[#C5CCC8] bg-white group-hover:border-[#2C6E58]/60'
                  }`}
                >
                  {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <span
                  className={`text-sm sm:text-[15px] leading-relaxed ${
                    isSelected ? 'font-semibold text-[#173B2E]' : 'text-[#2B3733]'
                  }`}
                >
                  {optionText}
                </span>
              </button>
            );
          })}

          {/* Dedicated N/A Option for Q9 Driving */}
          {currentQ.allowNotApplicable && (
            <button
              type="button"
              role="radio"
              aria-checked={currentAnswer === 'na'}
              onClick={() => selectOption('na')}
              className={`mt-3 flex w-full items-start gap-3.5 rounded-2xl border border-dashed p-4 text-left transition cursor-pointer ${
                currentAnswer === 'na'
                  ? 'border-[#C98643] bg-[#FDF5EA]'
                  : 'border-[#D9CEBF] bg-[#FAF8F3] hover:border-[#C98643]/70'
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                  currentAnswer === 'na'
                    ? 'border-[#C98643] bg-[#C98643] text-white'
                    : 'border-[#CBBCA9] bg-white'
                }`}
              >
                {currentAnswer === 'na' && <Check className="h-3 w-3 stroke-[3]" />}
              </span>
              <div>
                <div
                  className={`text-sm font-semibold ${
                    currentAnswer === 'na' ? 'text-[#8B531A]' : 'text-[#5D5244]'
                  }`}
                >
                  {currentQ.notApplicableLabel}
                </div>
                <div className="mt-0.5 text-xs text-[#827565]">
                  选择后本题记为未完成项，计分分母将自动按实际完成题数计算
                </div>
              </div>
            </button>
          )}
        </div>

        {/* Navigation Footer */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE5] pt-5">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              currentIdx === 0
                ? 'border-[#EAE6DE] text-[#B4BDB9] cursor-not-allowed'
                : 'border-[#D7D2C8] bg-white text-[#3E4C47] hover:bg-[#F5F3EE] cursor-pointer'
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>上一题</span>
          </button>

          <div className="flex items-center gap-2.5">
            {currentAnswer === null && (
              <button
                type="button"
                onClick={handleSkipCurrent}
                className="inline-flex items-center gap-1 rounded-xl px-3 py-2.5 text-xs font-medium text-[#707E79] hover:bg-[#F3F1EC] cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" />
                <span>{currentQ.allowNotApplicable ? '不开车，跳过' : '暂跳过'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition cursor-pointer ${
                currentAnswer !== null
                  ? 'bg-[#2C6E58] hover:bg-[#235947] shadow-sm'
                  : 'bg-[#5F7B71] hover:bg-[#4E6960]'
              }`}
            >
              <span>{currentIdx === NDI_QUESTIONS.length - 1 ? '核对并提交' : '下一题'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
