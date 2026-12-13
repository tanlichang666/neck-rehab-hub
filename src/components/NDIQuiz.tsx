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
      <div className="space-y-6 pb-6 animate-fade-up">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowReview(false)}
            className="inline-flex items-center gap-1.5 text-sm text-[#625F58] hover:text-[#2B2A27] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
            <span>返回修改</span>
          </button>
          <span className="rounded-full bg-[#F2EFE5] px-3 py-1 text-xs font-medium text-[#625F58]">
            {stageMeta.shortLabel} · 核对提交
          </span>
        </div>

        <section className="paper-card p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#2B2A27]">确认提交评估问卷</h2>
            <p className="mt-1 text-sm text-[#625F58]">
              已完成 <strong className="text-[#2B2A27] tabular-nums">{stats.answered}/10</strong> 题
              {stats.skipped.length > 0 ? `，${skippedSummary}` : ''}。
            </p>
          </div>

          {!enough && (
            <div className="rounded-2xl bg-[#FBF0EE] border border-[#EACBC6] p-4 flex items-start gap-2 text-xs text-[#963B35]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} />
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
                      ? 'border-[#CEE0EA] bg-[#E8F1F5]/75'
                      : isNA
                        ? 'border-[#F0DC9F] bg-[#FDF5DE]'
                        : 'border-[#EACBC6] bg-[#FBF0EE]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-[#625F58]">
                    <span>第{q.id}题</span>
                    {isAnswered ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#3C6E8A]" strokeWidth={2} />
                    ) : (
                      <span>{isNA ? '不适用' : '未填'}</span>
                    )}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[#2B2A27] truncate">{q.shortTitle}</div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowReview(false)}
              className="btn-paper flex-1 py-3 text-sm font-medium cursor-pointer"
            >
              返回检查
            </button>
            <button
              type="button"
              disabled={!enough}
              onClick={handleConfirmSubmit}
              className={`flex-1 py-3 text-[15px] font-medium inline-flex items-center justify-center gap-1.5 ${
                enough
                  ? 'btn-ink cursor-pointer'
                  : 'rounded-2xl bg-[#E6E1D5] text-[#989389] cursor-not-allowed'
              }`}
            >
              <span>查看评估结果</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>
        </section>
      </div>
    );
  }

  const progressPct = ((currentIdx + 1) / NDI_QUESTIONS.length) * 100;

  return (
    <div className="space-y-5 pb-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToIntake}
          className="inline-flex items-center gap-1.5 text-sm text-[#625F58] hover:text-[#2B2A27] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
          <span>上一步</span>
        </button>

        <span className="text-xs font-semibold text-[#3C6E8A] tabular-nums">
          第 {currentIdx + 1} 题 / 共 {NDI_QUESTIONS.length} 题
        </span>
      </div>

      {/* Mineral Blue Progress Line */}
      <div className="space-y-2.5">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E8E3D8]">
          <div
            className="h-full rounded-full bg-[#3C6E8A] transition-all duration-300"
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
                className={`h-6.5 flex-1 rounded-lg text-[11px] font-medium tabular-nums transition cursor-pointer ${
                  isCurrent
                    ? 'bg-[#2F3234] text-[#FAF9F4] font-semibold'
                    : isDone
                      ? 'bg-[#E8F1F5] text-[#23495E]'
                      : isNA
                        ? 'bg-[#FDF5DE] text-[#8E4722]'
                        : 'bg-[#F2EFE5] text-[#989389]'
                }`}
              >
                {q.id}
              </button>
            );
          })}
        </div>
      </div>

      {currentIdx === 0 && (
        <div className="rounded-2xl bg-[#F2EFE5] px-4 py-3 text-xs leading-relaxed text-[#58554E]">
          {NDI_INTRO_TEXT}
        </div>
      )}

      {/* Clean Spacious Question Card */}
      <section className="paper-card p-6 sm:p-7">
        <div className="space-y-1.5 pb-4 border-b border-[#EFEBE1]">
          <div className="text-xs font-medium text-[#989389]">问题 {currentQ.id} / 10</div>
          <h2 className="text-xl font-bold text-[#2B2A27]">{currentQ.title}</h2>
          {currentQ.hint && <p className="text-xs text-[#7D786F]">{currentQ.hint}</p>}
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
                    ? 'border-[#3C6E8A] bg-[#E8F1F5]/75'
                    : 'border-[#E6E1D5] bg-[#FAF9F4] hover:bg-white'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                    isSelected
                      ? 'border-[#3C6E8A] bg-[#3C6E8A] text-white'
                      : 'border-[#CFC9BC] bg-white'
                  }`}
                >
                  {isSelected && <Check className="h-3 w-3" strokeWidth={2.6} />}
                </span>
                <span
                  className={`text-[15px] leading-relaxed ${
                    isSelected ? 'font-semibold text-[#1D3E50]' : 'text-[#3F3D38]'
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
                  ? 'border-[#D47847] bg-[#FDF5DE]'
                  : 'border-[#DCD6C9] bg-[#FAF9F4] hover:bg-white'
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                  currentAnswer === 'na'
                    ? 'border-[#D47847] bg-[#D47847] text-white'
                    : 'border-[#CFC9BC] bg-white'
                }`}
              >
                {currentAnswer === 'na' && <Check className="h-3 w-3" strokeWidth={2.6} />}
              </span>
              <div>
                <div className="text-sm font-semibold text-[#6B4A1B]">
                  {currentQ.notApplicableLabel}
                </div>
                <div className="mt-0.5 text-xs text-[#8E806A]">
                  选择后不计入分母，不影响测评准确性
                </div>
              </div>
            </button>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEBE1] pt-5">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className={`btn-paper inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium ${
              currentIdx === 0 ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
            }`}
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
            <span>上一题</span>
          </button>

          <div className="flex items-center gap-2.5">
            {currentAnswer === null && (
              <button
                type="button"
                onClick={handleSkipCurrent}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs text-[#8E897F] hover:text-[#2B2A27] cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" strokeWidth={1.7} />
                <span>{currentQ.allowNotApplicable ? '不开车跳过' : '跳过'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="btn-ink inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium cursor-pointer"
            >
              <span>{currentIdx === NDI_QUESTIONS.length - 1 ? '核对并提交' : '下一题'}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
