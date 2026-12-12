import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  SkipForward,
} from 'lucide-react';
import {
  NDI_INTRO_TEXT,
  NDI_MIN_REQUIRED_QUESTIONS,
  NDI_QUESTIONS,
} from '../data/ndiScale';
import {
  FOLLOW_UP_STAGE_META,
  FollowUpStage,
  NDIAnswerValue,
  NDIAssessmentResult,
  UserProfile,
} from '../types/clinical';
import { evaluateNDI } from '../utils/scoring';

interface NDIQuizProps {
  profile: UserProfile;
  followUpStage: FollowUpStage;
  onBackToIntake: () => void;
  onComplete: (result: NDIAssessmentResult) => void;
}

export const NDIQuiz: React.FC<NDIQuizProps> = ({
  profile,
  followUpStage,
  onBackToIntake,
  onComplete,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, NDIAnswerValue>>({});
  const [showReview, setShowReview] = useState(false);

  const currentQ = NDI_QUESTIONS[currentIdx];
  const currentAnswer = answers[currentQ.id] ?? null;
  const stageMeta = FOLLOW_UP_STAGE_META[followUpStage];

  const stats = useMemo(() => {
    let answered = 0;
    const skipped: { id: number; shortTitle: string; reason: 'na' | 'skipped' }[] = [];
    for (const q of NDI_QUESTIONS) {
      const val = answers[q.id];
      if (typeof val === 'number') answered += 1;
      else if (val === 'na') skipped.push({ id: q.id, shortTitle: q.shortTitle, reason: 'na' });
      else skipped.push({ id: q.id, shortTitle: q.shortTitle, reason: 'skipped' });
    }
    return { answered, skipped };
  }, [answers]);

  const selectOption = (value: NDIAnswerValue) => {
    setAnswers((prev) => ({ ...prev, [currentQ.id]: value }));
  };

  const handleNext = () => {
    if (currentIdx < NDI_QUESTIONS.length - 1) setCurrentIdx((i) => i + 1);
    else setShowReview(true);
  };

  const handleSkipCurrent = () => {
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: currentQ.allowNotApplicable ? 'na' : null,
    }));
    handleNext();
  };

  const handleConfirmSubmit = () => {
    const out = evaluateNDI(answers, profile, followUpStage);
    if (!out.valid) return;
    onComplete(out.result);
  };

  if (showReview) {
    const enough = stats.answered >= NDI_MIN_REQUIRED_QUESTIONS;
    const skippedSummary =
      stats.skipped.length === 0
        ? '全部 10 题均已作答'
        : stats.skipped
            .map((s) => `${s.shortTitle}题未作答${s.reason === 'na' ? '（不适用）' : ''}`)
            .join('、');

    return (
      <div className="space-y-6 pb-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowReview(false)}
            className="inline-flex items-center gap-1.5 text-sm text-[#7A746B] hover:text-[#33302C] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.7} />
            <span>返回修改</span>
          </button>
          <span className="text-xs text-[#8E877C]">{stageMeta.shortLabel} · 核对提交</span>
        </div>

        <section className="cream-card p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-[#33302C]">确认提交评估问卷</h2>
            <p className="mt-1 text-sm text-[#756F66]">
              已完成 <strong className="text-[#33302C] tabular-nums">{stats.answered}/10</strong> 题
              {stats.skipped.length > 0 ? `，${skippedSummary}` : ''}。
            </p>
          </div>

          {!enough && (
            <div className="rounded-2xl bg-[#F7E6E6] p-4 flex items-start gap-2 text-xs text-[#9C4444]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.7} />
              <span>请完成至少 8 题以获得更准确的评估，点击下方未填题目即可补答。</span>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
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
                      ? 'border-[#CBE0EB] bg-[#F2F8FB]'
                      : isNA
                        ? 'border-[#E9D7B7] bg-[#FAF4E8]'
                        : 'border-[#EED2D2] bg-[#FCF4F4]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-[#7A746B]">
                    <span>第{q.id}题</span>
                    {isAnswered ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#4A7B8F]" strokeWidth={1.8} />
                    ) : (
                      <span>{isNA ? '不适用' : '未填'}</span>
                    )}
                  </div>
                  <div className="mt-1 text-xs font-medium text-[#33302C] truncate">{q.shortTitle}</div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowReview(false)}
              className="btn-soft-ghost flex-1 py-3 text-sm font-medium cursor-pointer"
            >
              返回检查
            </button>
            <button
              type="button"
              disabled={!enough}
              onClick={handleConfirmSubmit}
              className={`flex-1 py-3 text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 ${
                enough
                  ? 'btn-soft-blue cursor-pointer'
                  : 'rounded-2xl bg-[#EAE4D8] text-[#A8A196] cursor-not-allowed'
              }`}
            >
              <span>查看评估结果</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
            </button>
          </div>
        </section>
      </div>
    );
  }

  const progressPct = ((currentIdx + 1) / NDI_QUESTIONS.length) * 100;

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToIntake}
          className="inline-flex items-center gap-1.5 text-sm text-[#7A746B] hover:text-[#33302C] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.7} />
          <span>上一步</span>
        </button>

        <span className="text-xs font-medium text-[#7A746B] tabular-nums">
          第 {currentIdx + 1} 题 / 共 {NDI_QUESTIONS.length} 题
        </span>
      </div>

      {/* Whisper-Soft Progress Line */}
      <div className="space-y-2">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECE6DA]">
          <div
            className="h-full rounded-full bg-[#8EB8CB] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between gap-1">
          {NDI_QUESTIONS.map((q, idx) => {
            const val = answers[q.id];
            const isCurrent = idx === currentIdx;
            const isDone = typeof val === 'number';
            const isNA = val === 'na';
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`h-6 flex-1 rounded-lg text-[11px] tabular-nums transition cursor-pointer ${
                  isCurrent
                    ? 'bg-[#DCEBF2] text-[#2F5B6D] font-semibold'
                    : isDone
                      ? 'bg-[#E3EDE6] text-[#3D634B]'
                      : isNA
                        ? 'bg-[#F4E6CC] text-[#6A4F29]'
                        : 'bg-[#F4F0E7] text-[#9E978C]'
                }`}
              >
                {q.id}
              </button>
            );
          })}
        </div>
      </div>

      {currentIdx === 0 && (
        <div className="rounded-2xl bg-[#F4F0E7] px-4 py-3 text-xs leading-relaxed text-[#726C63]">
          {NDI_INTRO_TEXT}
        </div>
      )}

      {/* Clean Spacious Question Card */}
      <section className="cream-card p-6 sm:p-7">
        <div className="space-y-1 pb-4 border-b border-[#EFEAE0]">
          <div className="text-xs text-[#9C958A]">问题 {currentQ.id} / 10</div>
          <h2 className="text-xl font-semibold text-[#2F2C28]">{currentQ.title}</h2>
          {currentQ.hint && <p className="text-xs text-[#8E877C]">{currentQ.hint}</p>}
        </div>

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
                className={`flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition cursor-pointer ${
                  isSelected
                    ? 'border-[#B5D2E0] bg-[#EFF7FA]'
                    : 'border-[#ECE6DC] bg-[#FAF8F4] hover:bg-white'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                    isSelected
                      ? 'border-[#5F90A4] bg-[#7AA7BA] text-white'
                      : 'border-[#CFC8BC] bg-white'
                  }`}
                >
                  {isSelected && <Check className="h-3 w-3" strokeWidth={2.5} />}
                </span>
                <span
                  className={`text-[15px] leading-relaxed ${
                    isSelected ? 'font-medium text-[#284D5C]' : 'text-[#433F39]'
                  }`}
                >
                  {optionText}
                </span>
              </button>
            );
          })}

          {currentQ.allowNotApplicable && (
            <button
              type="button"
              role="radio"
              aria-checked={currentAnswer === 'na'}
              onClick={() => selectOption('na')}
              className={`mt-3 flex w-full items-start gap-3.5 rounded-2xl border border-dashed p-4 text-left transition cursor-pointer ${
                currentAnswer === 'na'
                  ? 'border-[#DEC49A] bg-[#FBF4E7]'
                  : 'border-[#DFD5C5] bg-[#FAF7F0] hover:bg-white'
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                  currentAnswer === 'na'
                    ? 'border-[#B69158] bg-[#CFA96E] text-white'
                    : 'border-[#D1C6B4] bg-white'
                }`}
              >
                {currentAnswer === 'na' && <Check className="h-3 w-3" strokeWidth={2.5} />}
              </span>
              <div>
                <div className="text-sm font-medium text-[#5C492C]">
                  {currentQ.notApplicableLabel}
                </div>
                <div className="mt-0.5 text-xs text-[#9C8D76]">
                  选择后不计入分母，不影响测评准确性
                </div>
              </div>
            </button>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEAE0] pt-5">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className={`btn-soft-ghost inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium ${
              currentIdx === 0 ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
            }`}
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.7} />
            <span>上一题</span>
          </button>

          <div className="flex items-center gap-2.5">
            {currentAnswer === null && (
              <button
                type="button"
                onClick={handleSkipCurrent}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs text-[#8E877C] hover:text-[#4A453E] cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>{currentQ.allowNotApplicable ? '不开车跳过' : '跳过'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="btn-soft-blue inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold cursor-pointer"
            >
              <span>{currentIdx === NDI_QUESTIONS.length - 1 ? '核对并提交' : '下一题'}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
