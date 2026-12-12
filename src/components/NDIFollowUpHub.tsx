import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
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
  formatDuration,
  hasAnyRedFlag,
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

  const renderTrendChart = () => {
    if (chronological.length === 0) return null;
    const width = 540;
    const height = 180;
    const padL = 40;
    const padR = 24;
    const padT = 20;
    const padB = 32;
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
      <div className="rounded-2xl bg-[#FAF8F4] border border-[#EFEAE0] p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7A746B]">
          <span className="font-medium text-[#33302C]">NDI 长期随访改善曲线（分数越低越健康）</span>
          <span>≤4 预防 · ≤14 轻度 · ≤24 中度 · ≥25 转线下</span>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
          {[
            { score: 25, color: '#E3BEBE' },
            { score: 14, color: '#E5CFA8' },
            { score: 4, color: '#BFD7E3' },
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
                <text x={padL - 6} y={y + 3} fontSize="9.5" textAnchor="end" fill="#9E978C">
                  {line.score}
                </text>
              </g>
            );
          })}

          <line x1={padL} y1={padT + innerH} x2={width - padR} y2={padT + innerH} stroke="#E4DDD1" />

          {points.length > 1 && (
            <polyline
              fill="none"
              stroke="#6E9EB3"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
            />
          )}

          {points.map(({ x, y, item }) => {
            const stageLabel = FOLLOW_UP_STAGE_META[item.followUpStage || 'baseline'].shortLabel;
            return (
              <g key={item.id}>
                <circle cx={x} cy={y} r="5.5" fill="#CFA568" stroke="#FFFFFF" strokeWidth="2.5" />
                <text x={x} y={y - 10} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#33302C">
                  {item.equivalentScore50}分
                </text>
                <text x={x} y={height - 13} textAnchor="middle" fontSize="10" fill="#6E685F">
                  {stageLabel}
                </text>
                <text x={x} y={height - 1} textAnchor="middle" fontSize="9" fill="#A8A196">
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
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div className="space-y-1">
          <div className="text-xs tracking-wider text-[#948D82]">
            1 / 3 / 6 个月长期随访 · 档案 {account.participantId}
          </div>
          <h1 className="font-editorial text-2xl font-semibold text-[#2F2C28]">
            NDI 颈椎功能长期随访
          </h1>
        </div>
        <button
          type="button"
          onClick={() => exportResearchDataJSON(account, profile, ndiHistory, trainingHistory)}
          className="btn-soft-ghost inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" strokeWidth={1.7} />
          <span>导出随访记录</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="cream-card p-5 sm:p-6">
        {screen === 'intake' && (
          <IntakeForm
            initialProfile={profile}
            isFirstTime={ndiHistory.length === 0}
            onBack={ndiHistory.length > 0 ? () => setScreen('overview') : undefined}
            onPassToNDI={(p) => {
              onUpdateProfile(p);
              setScreen('quiz');
            }}
            onRedFlagTriggered={(p) => {
              onUpdateProfile(p);
              setScreen('red_flag');
            }}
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
            onComplete={(res) => {
              onCompleteNDI(res);
              setScreen('result');
            }}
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
                className="text-xs text-[#547F91] hover:underline cursor-pointer"
              >
                查看 1/3/6 个月随访曲线与历史记录
              </button>
            </div>
          </div>
        )}

        {screen === 'overview' && (
          <div className="space-y-6">
            {/* Progress Insight */}
            <div className="cream-panel p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#33302C]">
                  {progress.status === 'worsened' ? (
                    <AlertTriangle className="h-4.5 w-4.5 text-[#A85555]" strokeWidth={1.7} />
                  ) : progress.status === 'improved' ? (
                    <TrendingDown className="h-4.5 w-4.5 text-[#3D634B]" strokeWidth={1.7} />
                  ) : (
                    <TrendingUp className="h-4.5 w-4.5 text-[#3D687A]" strokeWidth={1.7} />
                  )}
                  <span>{progress.headline}</span>
                </div>
                <p className="text-xs leading-relaxed text-[#726C63]">{progress.adjustmentAdvice}</p>
              </div>

              <button
                type="button"
                onClick={() => startStageAssessment(suggestNextStage(ndiHistory))}
                className="btn-soft-butter shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold cursor-pointer"
              >
                <PlusCircle className="h-4 w-4" strokeWidth={1.7} />
                <span>发起「{FOLLOW_UP_STAGE_META[suggestNextStage(ndiHistory)].shortLabel}」复评</span>
              </button>
            </div>

            {/* 1/3/6 Month Milestone Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {MILESTONE_STAGES.map((stage) => {
                const meta = FOLLOW_UP_STAGE_META[stage];
                const rec = ndiHistory.find((h) => h.followUpStage === stage);
                return (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => startStageAssessment(stage)}
                    className={`rounded-2xl border p-3 text-left transition cursor-pointer ${
                      rec
                        ? 'border-[#CBE0EB] bg-[#F2F8FB]'
                        : 'border-dashed border-[#DFD8CC] bg-[#FAF8F4] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#33302C]">{meta.shortLabel}</span>
                      {rec ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#4C7C8F]" strokeWidth={1.8} />
                      ) : (
                        <span className="text-[10px] text-[#9E978C]">待评</span>
                      )}
                    </div>
                    {rec ? (
                      <div className="mt-1.5 tabular-nums">
                        <div className="text-base font-semibold text-[#2F5B6D]">
                          {rec.equivalentScore50} 分
                        </div>
                        <div className="text-[10px] text-[#8E877C]">{formatDate(rec.timestamp)}</div>
                      </div>
                    ) : (
                      <div className="mt-1.5 text-[11px] text-[#9E978C]">点此复评</div>
                    )}
                  </button>
                );
              })}
            </div>

            {renderTrendChart()}

            {latestNDI && (
              <div className="pt-2 border-t border-[#EFEAE0]">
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

            {/* Compact Training Log */}
            {trainingHistory.length > 0 && (
              <div className="space-y-2.5 pt-4 border-t border-[#EFEAE0]">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-[#33302C]">
                  <Activity className="h-4 w-4 text-[#4C7C8F]" strokeWidth={1.7} />
                  <span>近期训练记录（{trainingHistory.length}）</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {trainingHistory.slice(0, 6).map((rec) => (
                    <div
                      key={rec.id}
                      className="rounded-2xl bg-[#FAF8F4] border border-[#EFEAE0] px-4 py-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between text-[#33302C] font-medium">
                        <span>{rec.type === 'mckenzie' ? '麦肯基坐位序列' : '日常护颈活动'}</span>
                        <span className="text-[#9E978C] tabular-nums">{formatDate(rec.timestamp)}</span>
                      </div>
                      <div className="text-[#7A746B] tabular-nums">
                        完成率 {rec.completionRate}% · 时长 {formatDuration(rec.durationSec)} · 疼痛自评 VAS {rec.vasScore}/10
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
