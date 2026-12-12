import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Download,
  PlusCircle,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  FOLLOW_UP_STAGE_META,
  FollowUpStage,
  NDIAssessmentResult,
  PatientAccount,
  TrainingSessionRecord,
  UserProfile,
} from '../types/clinical';
import {
  analyzeLongitudinalProgress,
  describeVAS,
  formatDuration,
  hasAnyRedFlag,
  NDI_LEVEL_GUIDANCE,
} from '../utils/scoring';
import { exportResearchDataJSON } from '../utils/storage';
import { IntakeForm } from './IntakeForm';
import { NDIQuiz } from './NDIQuiz';
import { NDIResultView } from './NDIResultView';
import { RedFlagBlockView } from './RedFlagBlockView';

interface NDIFollowUpHubProps {
  account: PatientAccount;
  profile: UserProfile;
  ndiHistory: NDIAssessmentResult[];
  trainingHistory: TrainingSessionRecord[];
  startInBaselineFlow?: boolean;
  onUpdateProfile: (profile: UserProfile) => void;
  onCompleteNDI: (result: NDIAssessmentResult) => void;
  onGoHome: () => void;
  onGoMcKenzie: () => void;
  onGoStarfighter: () => void;
}

type FollowUpScreen = 'overview' | 'intake' | 'red_flag' | 'quiz' | 'result';

const MILESTONE_STAGES: FollowUpStage[] = ['baseline', 'month_1', 'month_2', 'month_3', 'month_6'];

function suggestNextStage(history: NDIAssessmentResult[]): FollowUpStage {
  const done = new Set(history.map((h) => h.followUpStage));
  if (!done.has('baseline')) return 'baseline';
  if (!done.has('month_1')) return 'month_1';
  if (!done.has('month_3')) return 'month_3';
  if (!done.has('month_6')) return 'month_6';
  return 'custom';
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  } catch {
    return iso;
  }
}

export const NDIFollowUpHub: React.FC<NDIFollowUpHubProps> = ({
  account,
  profile,
  ndiHistory,
  trainingHistory,
  startInBaselineFlow = false,
  onUpdateProfile,
  onCompleteNDI,
  onGoHome,
  onGoMcKenzie,
  onGoStarfighter,
}) => {
  const [selectedStage, setSelectedStage] = useState<FollowUpStage>(() =>
    suggestNextStage(ndiHistory)
  );
  const [screen, setScreen] = useState<FollowUpScreen>(() => {
    if (hasAnyRedFlag(profile)) return 'red_flag';
    if (startInBaselineFlow || ndiHistory.length === 0) return 'intake';
    return 'overview';
  });

  const latestNDI = ndiHistory[0] ?? null;
  const chronological = useMemo(() => [...ndiHistory].reverse(), [ndiHistory]);
  const progress = useMemo(() => analyzeLongitudinalProgress(ndiHistory), [ndiHistory]);

  const startStageAssessment = (stage: FollowUpStage) => {
    setSelectedStage(stage);
    setScreen('intake');
  };

  const handlePassIntake = (nextProfile: UserProfile) => {
    onUpdateProfile(nextProfile);
    setScreen('quiz');
  };

  const handleRedFlag = (nextProfile: UserProfile) => {
    onUpdateProfile(nextProfile);
    setScreen('red_flag');
  };

  const handleQuizComplete = (result: NDIAssessmentResult) => {
    onCompleteNDI(result);
    setScreen('result');
  };

  // Interactive SVG Trend Chart (Baseline -> 1M -> 3M -> 6M)
  const renderTrendChart = () => {
    if (chronological.length === 0) return null;
    const width = 560;
    const height = 190;
    const padL = 44;
    const padR = 24;
    const padT = 20;
    const padB = 34;
    const innerW = width - padL - padR;
    const innerH = height - padT - padB;

    const scoreToY = (score50: number) =>
      padT + innerH - (Math.min(50, Math.max(0, score50)) / 50) * innerH;

    const points = chronological.map((item, idx) => {
      const x =
        chronological.length === 1
          ? padL + innerW / 2
          : padL + (idx / (chronological.length - 1)) * innerW;
      const y = scoreToY(item.equivalentScore50);
      return { x, y, item };
    });

    const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

    return (
      <div className="rounded-2xl border border-[#C6E3F6] bg-[#F8FCFF] p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-extrabold text-[#153152]">
            NDI 长期随访改善曲线（50 分制，分数越低越健康）
          </span>
          <span className="text-[#5C7691]">参考阈值：≤4 预防 · ≤14 轻度 · ≤24 中度 · ≥25 转线下</span>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
          {/* Reference threshold horizontal lines */}
          {[
            { score: 25, label: '25分 中重度线', color: '#FCA5A5' },
            { score: 14, label: '14分 轻/中度线', color: '#FDBA74' },
            { score: 4, label: '4分 预防线', color: '#7DD3FC' },
          ].map((line) => {
            const y = scoreToY(line.score);
            return (
              <g key={line.score}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke={line.color}
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                <text x={padL - 6} y={y + 3} fontSize="9.5" textAnchor="end" fill="#64748B">
                  {line.score}
                </text>
              </g>
            );
          })}

          {/* Baseline axis */}
          <line x1={padL} y1={padT + innerH} x2={width - padR} y2={padT + innerH} stroke="#CBD5E1" />

          {/* Connecting line */}
          {points.length > 1 && (
            <polyline
              fill="none"
              stroke="#0284C7"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
            />
          )}

          {/* Data dots */}
          {points.map(({ x, y, item }) => {
            const stageLabel = FOLLOW_UP_STAGE_META[item.followUpStage || 'baseline'].shortLabel;
            return (
              <g key={item.id}>
                <circle cx={x} cy={y} r="6" fill="#F97316" stroke="#FFFFFF" strokeWidth="2.5" />
                <text
                  x={x}
                  y={y - 11}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#153152"
                >
                  {item.equivalentScore50}分
                </text>
                <text
                  x={x}
                  y={height - 14}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fill="#3C5875"
                >
                  {stageLabel}
                </text>
                <text x={x} y={height - 2} textAnchor="middle" fontSize="9" fill="#7D94AB">
                  {formatDate(item.timestamp).slice(5)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header Banner */}
      <section className="sketch-card p-5 sm:p-6 bg-gradient-to-r from-[#EBF7FE] via-white to-[#FFF7EE]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#7DD3FC] bg-[#E0F2FE] px-3 py-0.5 text-xs font-bold text-[#0369A1]">
              <CalendarClock className="h-3.5 w-3.5" />
              <span>NDI 独立评估 · 1 / 3 / 6 个月长期随访系统</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#153152]">
              颈椎功能障碍指数（NDI）长期随访与方案调整
            </h1>
            <p className="text-xs sm:text-sm text-[#4D6883]">
              通过基线建档与 1 个月、3 个月、6 个月定期复评，客观追踪疼痛与日常活动改善幅度，动态决定维持、升级或调整康复方案。
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              exportResearchDataJSON(account, profile, ndiHistory, trainingHistory)
            }
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#0284C7] bg-white px-3.5 py-2 text-xs font-extrabold text-[#0369A1] hover:bg-[#E0F2FE] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>导出随访 JSON（课题用）</span>
          </button>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="sketch-card p-4 sm:p-6">
        {screen === 'intake' && (
          <IntakeForm
            initialProfile={profile}
            isFirstTime={ndiHistory.length === 0}
            onBack={ndiHistory.length > 0 ? () => setScreen('overview') : undefined}
            onPassToNDI={handlePassIntake}
            onRedFlagTriggered={handleRedFlag}
          />
        )}

        {screen === 'red_flag' && (
          <RedFlagBlockView
            profile={profile}
            onEditIntake={() => setScreen('intake')}
            onGoHome={onGoHome}
          />
        )}

        {screen === 'quiz' && (
          <NDIQuiz
            profile={profile}
            followUpStage={selectedStage}
            onBackToIntake={() => setScreen('intake')}
            onComplete={handleQuizComplete}
          />
        )}

        {screen === 'result' && latestNDI && (
          <div className="space-y-4">
            <NDIResultView
              result={latestNDI}
              profile={profile}
              onStartMcKenzie={onGoMcKenzie}
              onStartStarfighter={onGoStarfighter}
              onGoHomeDashboard={onGoHome}
              onRetakeAssessment={() => setScreen('intake')}
            />
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setScreen('overview')}
                className="text-xs font-bold text-[#0284C7] underline underline-offset-4 cursor-pointer"
              >
                查看完整 1/3/6 个月随访时间轴与改善折线图 →
              </button>
            </div>
          </div>
        )}

        {screen === 'overview' && (
          <div className="space-y-6">
            {/* Longitudinal Comparison Card */}
            <div
              className={`rounded-2xl border-2 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
                progress.status === 'worsened'
                  ? 'border-[#FCA5A5] bg-[#FEF2F2]'
                  : progress.status === 'improved'
                    ? 'border-[#86EFAC] bg-[#F0FDF4]'
                    : 'border-[#BAE6FD] bg-[#F2FAFF]'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-[#153152]">
                  {progress.status === 'worsened' ? (
                    <AlertTriangle className="h-5 w-5 text-[#DC2626]" />
                  ) : progress.status === 'improved' ? (
                    <TrendingDown className="h-5 w-5 text-[#16A34A]" />
                  ) : (
                    <TrendingUp className="h-5 w-5 text-[#0284C7]" />
                  )}
                  <span>{progress.headline}</span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-[#3B5570]">
                  <strong>方案调整建议：</strong>
                  {progress.adjustmentAdvice}
                </p>
              </div>

              <button
                type="button"
                onClick={() => startStageAssessment(suggestNextStage(ndiHistory))}
                className="btn-orange shrink-0 inline-flex items-center justify-center gap-1.5 px-5 py-3 text-xs sm:text-sm font-extrabold cursor-pointer"
              >
                <PlusCircle className="h-4 w-4" />
                <span>开启「{FOLLOW_UP_STAGE_META[suggestNextStage(ndiHistory)].shortLabel}」复评</span>
              </button>
            </div>

            {/* 1 / 3 / 6 Month Follow-up Milestone Stepper */}
            <div className="space-y-2.5">
              <div className="text-sm font-extrabold text-[#153152]">
                长期随访节点规划（点击任意节点发起对应周期复评）
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {MILESTONE_STAGES.map((stage) => {
                  const meta = FOLLOW_UP_STAGE_META[stage];
                  const matchedRecord = ndiHistory.find((h) => h.followUpStage === stage);
                  return (
                    <button
                      key={stage}
                      type="button"
                      onClick={() => startStageAssessment(stage)}
                      className={`rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
                        matchedRecord
                          ? 'border-[#0284C7] bg-[#F0F9FF] hover:bg-[#E0F2FE]'
                          : 'border-dashed border-[#B6D6EC] bg-white hover:border-[#F97316] hover:bg-[#FFF8F1]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#153152]">
                          {meta.shortLabel}
                        </span>
                        {matchedRecord ? (
                          <CheckCircle2 className="h-4 w-4 text-[#0284C7]" />
                        ) : (
                          <span className="text-[10px] font-bold text-[#EA580C]">待随访</span>
                        )}
                      </div>
                      {matchedRecord ? (
                        <div className="mt-1.5 space-y-0.5 tabular-nums">
                          <div className="text-base font-extrabold text-[#0284C7]">
                            {matchedRecord.equivalentScore50} 分
                          </div>
                          <div className="text-[10px] text-[#526E8A]">
                            {matchedRecord.levelLabel} · {formatDate(matchedRecord.timestamp)}
                          </div>
                        </div>
                      ) : (
                        <div className="mt-1.5 text-[11px] text-[#6B849D] leading-snug">
                          点击开启本周期复评问卷
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SVG Improvement Trend Chart */}
            {renderTrendChart()}

            {/* Latest Result Quick View */}
            {latestNDI && (
              <div className="pt-2 border-t border-[#DCEBF7]">
                <NDIResultView
                  result={latestNDI}
                  profile={profile}
                  onStartMcKenzie={onGoMcKenzie}
                  onStartStarfighter={onGoStarfighter}
                  onGoHomeDashboard={onGoHome}
                  onRetakeAssessment={() => startStageAssessment('custom')}
                />
              </div>
            )}

            {/* Historical Training & VAS Log */}
            <div className="space-y-3 pt-4 border-t border-[#DCEBF7]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#153152]">
                  <Activity className="h-4.5 w-4.5 text-[#0284C7]" />
                  <span>近期训练打卡与 VAS 疼痛自评日志（{trainingHistory.length} 条）</span>
                </div>
                <span className="text-[11px] text-[#647E99] tabular-nums">
                  编号：{account.participantId}
                </span>
              </div>

              {trainingHistory.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#C6E1F3] bg-[#F8FCFF] p-5 text-center text-xs text-[#647E99]">
                  完成麦肯基序列训练后，您的完成率、总时长与 VAS 0—10 疼痛自评记录会自动汇集在这里。
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {trainingHistory.slice(0, 8).map((rec) => {
                    const vas = describeVAS(rec.vasScore);
                    return (
                      <div
                        key={rec.id}
                        className="rounded-xl border border-[#CEE4F4] bg-[#FAFDFE] p-3.5 space-y-1.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold text-[#153152]">
                            {rec.type === 'mckenzie' ? '麦肯基坐位临床序列' : '日常颈椎微活动'}
                          </span>
                          <span className="text-[11px] text-[#6E869E] tabular-nums">
                            {formatDate(rec.timestamp)}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 tabular-nums text-[#3F5C79]">
                          <span>完成率 {rec.completionRate}%</span>
                          <span>•</span>
                          <span>时长 {formatDuration(rec.durationSec)}</span>
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${vas.colorClass}`}>
                            VAS {rec.vasScore}/10
                          </span>
                        </div>
                        {rec.note && <div className="text-[11px] text-[#607A94]">备注：{rec.note}</div>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* All Historical NDI Records Table */}
            {ndiHistory.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-[#DCEBF7]">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#153152]">
                  <ClipboardCheck className="h-4.5 w-4.5 text-[#EA580C]" />
                  <span>全部 NDI 随访评估明细（{ndiHistory.length} 期）</span>
                </div>
                <div className="space-y-2">
                  {ndiHistory.map((item) => {
                    const g = NDI_LEVEL_GUIDANCE[item.level];
                    const st = FOLLOW_UP_STAGE_META[item.followUpStage || 'baseline'];
                    return (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CEE4F4] bg-white px-4 py-3 text-xs"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-[#E0F2FE] px-2 py-0.5 font-bold text-[#0369A1]">
                            {st.shortLabel}
                          </span>
                          <span className={`rounded-full border px-2.5 py-0.5 font-bold ${g.badgeColor}`}>
                            {item.levelLabel}
                          </span>
                          <span className="text-[#647E99] tabular-nums">{formatDate(item.timestamp)}</span>
                        </div>
                        <div className="font-bold text-[#153152] tabular-nums">
                          标准分 {item.equivalentScore50}/50 · 受损指数 {item.percentage}%（实答 {item.answeredCount} 题）
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
