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
    const evalOutcome = evaluateNDI(answers, profile, followUpStage);
    if (!evalOutcome.valid) return;
    onComplete(evalOutcome.result);
  };

  if (showReview) {
    const enoughAnswers = stats.answered >= NDI_MIN_REQUIRED_QUESTIONS;
    const skippedSummaryText =
      stats.skipped.length === 0
        ? '全部 10 题均已作答'
        : stats.skipped
            .map((s) => `${s.shortTitle}题未作答${s.reason === 'na' ? '（不适用）' : ''}`)
            .join('、');

    return (
      <div className="space-y-5 pb-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowReview(false)}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold text-[#3C5B7C] hover:bg-[#E4F3FC] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>返回修改题目</span>
          </button>
          <span className="rounded-full bg-[#E0F2FE] px-3 py-1 text-xs font-bold text-[#0369A1]">
            {stageMeta.shortLabel} · 提交前核对
          </span>
        </div>

        <section className="rounded-2xl border-2 border-[#B9DCF2] bg-white p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7]">
              <ClipboardList className="h-5.5 w-5.5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#153152]">确认提交 {stageMeta.label}</h2>
              <p className="mt-1 text-sm text-[#4F6882]">
                已完成 <strong className="text-[#153152] tabular-nums">{stats.answered}/10</strong> 题
                {stats.skipped.length > 0 ? `，${skippedSummaryText}` : '，无缺失项'}。
              </p>
            </div>
          </div>

          {!enoughAnswers ? (
            <div className="rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#B91C1C]">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                <span>请完成至少 8 题以获得更准确的评估</span>
              </div>
              <p className="text-xs text-[#7F1D1D]">
                当前仅完成 {stats.answered} 题，低于临床量表最低有效题数（8 题），系统暂不输出分层结果。请点击下方未作答题目补充选择：
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#BAE6FD] bg-[#F2FAFF] p-4 text-xs sm:text-sm text-[#075985] leading-relaxed">
              <div className="font-bold">量表计分规则说明</div>
              <p className="mt-1">
                按实际完成项目数（{stats.answered} 题，满分 {stats.answered * 5} 分）计算颈椎功能受损指数（%），并等比换算为 0—50 分标准分用于「自我管理分层建议」。
              </p>
            </div>
          )}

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
                      ? 'border-[#7DD3FC] bg-[#F0F9FF] hover:border-[#0284C7]'
                      : isNA
                        ? 'border-[#FDBA74] bg-[#FFF7ED] hover:border-[#EA580C]'
                        : 'border-[#FCA5A5] bg-[#FEF2F2] hover:border-[#DC2626]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[#3C5875]">第{q.id}题</span>
                    {isAnswered ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#0284C7]" />
                    ) : (
                      <span className="text-[11px] text-[#C2410C]">{isNA ? '不适用' : '未填'}</span>
                    )}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[#153152] truncate">{q.shortTitle}</div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowReview(false)}
              className="inline-flex flex-1 items-center justify-center rounded-2xl border-2 border-[#B8D8EE] bg-white px-5 py-3 text-sm font-bold text-[#2D4D6E] hover:bg-[#F2FAFF] cursor-pointer"
            >
              返回检查或补答
            </button>
            <button
              type="button"
              disabled={!enoughAnswers}
              onClick={handleConfirmSubmit}
              className={`inline-flex flex-1 items-center justify-center gap-2 px-5 py-3 text-base font-extrabold ${
                enoughAnswers
                  ? 'btn-sky cursor-pointer'
                  : 'rounded-2xl bg-[#CBD5E1] text-white cursor-not-allowed'
              }`}
            >
              <span>确认提交并生成分层建议</span>
              <ArrowRight className="h-4.5 w-4.5" />
            </button>
          </div>
        </section>
      </div>
    );
  }

  const progressPct = ((currentIdx + 1) / NDI_QUESTIONS.length) * 100;

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToIntake}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold text-[#3C5B7C] hover:bg-[#E4F3FC] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>返回上一步</span>
        </button>

        <span className="text-xs font-extrabold text-[#0369A1] bg-[#E0F2FE] border border-[#7DD3FC] px-3 py-1 rounded-full tabular-nums">
          {stageMeta.shortLabel} · 第 {currentIdx + 1} 题 / 共 {NDI_QUESTIONS.length} 题
        </span>
      </div>

      {/* Progress Track */}
      <div className="rounded-2xl border border-[#C6E3F6] bg-[#F5FAFE] px-4 py-3 space-y-2.5">
        <div className="flex items-center justify-between text-xs text-[#4B6884]">
          <span>原版颈椎功能障碍指数（NDI）十题问卷</span>
          <span className="tabular-nums font-bold text-[#0284C7]">已答 {stats.answered}/10</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#DBEBF7]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#F97316] transition-all duration-300"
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
                className={`h-7 flex-1 rounded-lg text-xs font-bold tabular-nums transition cursor-pointer ${
                  isCurrent
                    ? 'bg-[#0284C7] text-white shadow-xs'
                    : isDone
                      ? 'bg-[#DCFCE7] text-[#15803D] hover:bg-[#BBF7D0]'
                      : isNA
                        ? 'bg-[#FFEDD5] text-[#C2410C]'
                        : 'bg-white text-[#64748B] border border-[#DCEBF7]'
                }`}
              >
                {q.id}
              </button>
            );
          })}
        </div>
      </div>

      {currentIdx === 0 && (
        <div className="rounded-2xl border border-[#BAE6FD] bg-[#F2FAFF] px-4 py-3 text-xs leading-relaxed text-[#2C4E6F]">
          {NDI_INTRO_TEXT}
        </div>
      )}

      {/* Question Card */}
      <section className="rounded-2xl border-2 border-[#B9DCF2] bg-white p-5 sm:p-7">
        <div className="space-y-1.5 pb-4 border-b border-[#E3F0FA]">
          <div className="text-xs font-extrabold tracking-wide text-[#EA580C]">
            问题 {currentQ.id} / 10
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#153152]">{currentQ.title}</h2>
          {currentQ.hint && <p className="text-xs sm:text-sm text-[#5A738C]">{currentQ.hint}</p>}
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
                className={`group flex w-full items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
                  isSelected
                    ? 'border-[#0284C7] bg-[#EFF8FF] shadow-[0_2px_10px_rgba(2,132,199,0.12)]'
                    : 'border-[#DCECF8] bg-[#FAFDFE] hover:border-[#38BDF8] hover:bg-white'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                    isSelected
                      ? 'border-[#0284C7] bg-[#0284C7] text-white'
                      : 'border-[#9CC3DF] bg-white group-hover:border-[#0284C7]'
                  }`}
                >
                  {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <span
                  className={`text-sm sm:text-[15px] leading-relaxed ${
                    isSelected ? 'font-bold text-[#0C4A6E]' : 'text-[#233E5C]'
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
              className={`mt-3 flex w-full items-start gap-3.5 rounded-2xl border-2 border-dashed p-4 text-left transition cursor-pointer ${
                currentAnswer === 'na'
                  ? 'border-[#EA580C] bg-[#FFF7ED]'
                  : 'border-[#FDBA74] bg-[#FFFBF5] hover:border-[#EA580C]'
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                  currentAnswer === 'na'
                    ? 'border-[#EA580C] bg-[#EA580C] text-white'
                    : 'border-[#FDBA74] bg-white'
                }`}
              >
                {currentAnswer === 'na' && <Check className="h-3 w-3 stroke-[3]" />}
              </span>
              <div>
                <div
                  className={`text-sm font-bold ${
                    currentAnswer === 'na' ? 'text-[#C2410C]' : 'text-[#7C4118]'
                  }`}
                >
                  {currentQ.notApplicableLabel}
                </div>
                <div className="mt-0.5 text-xs text-[#9A5B2C]">
                  选择后本题记为未完成项，计分分母将自动按实际完成题数计算
                </div>
              </div>
            </button>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E3F0FA] pt-5">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-4 py-2.5 text-sm font-bold transition ${
              currentIdx === 0
                ? 'border-[#E2EDF5] text-[#A0B6C9] cursor-not-allowed'
                : 'border-[#B8D8EE] bg-white text-[#274768] hover:bg-[#F0F9FF] cursor-pointer'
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
                className="inline-flex items-center gap-1 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#607A94] hover:bg-[#EEF7FD] cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" />
                <span>{currentQ.allowNotApplicable ? '不开车，跳过' : '暂跳过'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="btn-sky inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-extrabold cursor-pointer"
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
