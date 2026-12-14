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
  CheckInRecord,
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
  getMonthlyRetestStatus,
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
  checkIns?: CheckInRecord[];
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
  checkIns = [],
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
  const retestStatus = useMemo(
    () => getMonthlyRetestStatus(latestNDI, checkIns),
    [latestNDI, checkIns]
  );

  const startStageAssessment = (stage: FollowUpStage) => {
    setSelectedStage(stage);
    setScreen('intake');
  };

  const renderTrendChart = () => {
    if (chronological.length === 0) return null;
    const width = 540;
    const height = 184;
    const padL = 40;
    const padR = 24;
    const padT = 22;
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
      <div className="rounded-2xl bg-[#FAF9F4] border border-[#E6E1D5] p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#625F58]">
          <span className="font-semibold text-[#2B2A27]">NDI 长期随访趋势曲线（分数越低越健康）</span>
          <span className="text-[#8E897F]">≤4 预防 · ≤14 轻度 · ≤24 中度 · ≥25 转线下</span>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
          {[
            { score: 25, color: '#DFB6B0' },
            { score: 14, color: '#E8CC88' },
            { score: 4, color: '#B7D0DC' },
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
                <text x={padL - 6} y={y + 3} fontSize="9.5" textAnchor="end" fill="#989389">
                  {line.score}
                </text>
              </g>
            );
          })}

          <line x1={padL} y1={padT + innerH} x2={width - padR} y2={padT + innerH} stroke="#DFDAD0" />

          {points.length > 1 && (
            <polyline
              fill="none"
              stroke="#3C6E8A"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
            />
          )}

          {points.map(({ x, y, item }) => {
            const stageLabel = FOLLOW_UP_STAGE_META[item.followUpStage || 'baseline'].shortLabel;
            return (
              <g key={item.id}>
                <circle cx={x} cy={y} r="5.5" fill="#D47847" stroke="#FAF9F4" strokeWidth="2.5" />
                <text x={x} y={y - 11} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#2B2A27">
                  {item.equivalentScore50}分
                </text>
                <text x={x} y={height - 14} textAnchor="middle" fontSize="10" fill="#58554E">
                  {stageLabel}
                </text>
                <text x={x} y={height - 1} textAnchor="middle" fontSize="9" fill="#989389">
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
    <div className="space-y-6 pb-12 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div className="space-y-1">
          <div className="text-xs tracking-wider text-[#8E897F]">
            1 / 3 / 6 个月长期随访 · 档案 {account.participantId}
          </div>
          <h1 className="text-2xl font-bold text-[#2B2A27] tracking-tight">
            NDI 颈椎功能长期随访
          </h1>
        </div>
        <button
          type="button"
          onClick={() => exportResearchDataJSON(account, profile, ndiHistory, trainingHistory)}
          className="btn-paper inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium cursor-pointer"
        >
          <Download className="h-3.5 w-3.5 text-[#3C6E8A]" strokeWidth={1.8} />
          <span>导出随访记录</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="paper-card p-5 sm:p-6">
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
                className="text-xs font-medium text-[#3C6E8A] hover:underline cursor-pointer"
              >
                查看 1/3/6 个月随访曲线与历史记录
              </button>
            </div>
          </div>
        )}

        {screen === 'overview' && (
          <div className="space-y-6">
            {/* Progress Insight + 30-Day Monthly Retest Tracker (Wu Zhiying) */}
            <div className="paper-oat p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#3C6E8A]">
                  <span>
                    {retestStatus.isDue
                      ? `已满 ${retestStatus.daysSinceLast} 天 · 满月复评已到期`
                      : `满月复评倒计时：还剩 ${retestStatus.daysRemaining} 天（使用满 1 个月自动提醒）`}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm font-bold text-[#2B2A27]">
                  {progress.status === 'worsened' ? (
                    <AlertTriangle className="h-4.5 w-4.5 text-[#C85C54]" strokeWidth={1.8} />
                  ) : progress.status === 'improved' ? (
                    <TrendingDown className="h-4.5 w-4.5 text-[#6F9E68]" strokeWidth={1.8} />
                  ) : (
                    <TrendingUp className="h-4.5 w-4.5 text-[#3C6E8A]" strokeWidth={1.8} />
                  )}
                  <span>{progress.headline}</span>
                </div>
                <p className="text-xs leading-relaxed text-[#625F58]">{progress.adjustmentAdvice}</p>
              </div>

              <button
                type="button"
                onClick={() => startStageAssessment(suggestNextStage(ndiHistory))}
                className="btn-apricot shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold cursor-pointer"
              >
                <PlusCircle className="h-4 w-4" strokeWidth={1.8} />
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
                        ? 'border-[#CEE0EA] bg-[#E8F1F5]/75'
                        : 'border-dashed border-[#DAD4C7] bg-[#FAF9F4] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#2B2A27]">{meta.shortLabel}</span>
                      {rec ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#3C6E8A]" strokeWidth={2} />
                      ) : (
                        <span className="text-[10px] text-[#989389]">待评</span>
                      )}
                    </div>
                    {rec ? (
                      <div className="mt-1.5 tabular-nums">
                        <div className="text-base font-bold text-[#23495E]">
                          {rec.equivalentScore50} 分
                        </div>
                        <div className="text-[10px] text-[#7D786F]">{formatDate(rec.timestamp)}</div>
                      </div>
                    ) : (
                      <div className="mt-1.5 text-[11px] text-[#989389]">点此复评</div>
                    )}
                  </button>
                );
              })}
            </div>

            {renderTrendChart()}

            {latestNDI && (
              <div className="pt-2 border-t border-[#EFEBE1]">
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
              <div className="space-y-2.5 pt-4 border-t border-[#EFEBE1]">
                <div className="flex items-center gap-1.5 text-sm font-bold text-[#2B2A27]">
                  <Activity className="h-4 w-4 text-[#3C6E8A]" strokeWidth={1.8} />
                  <span>近期训练记录（{trainingHistory.length}）</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {trainingHistory.slice(0, 6).map((rec) => (
                    <div
                      key={rec.id}
                      className="rounded-2xl bg-[#FAF9F4] border border-[#E6E1D5] px-4 py-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between text-[#2B2A27] font-semibold">
                        <span>
                          {rec.type === 'mckenzie'
                            ? '坐位护颈操（麦肯基）'
                            : rec.type === 'starfighter'
                              ? '星际护颈战机（体感）'
                              : '日常护颈活动'}
                        </span>
                        <span className="text-[#989389] tabular-nums">{formatDate(rec.timestamp)}</span>
                      </div>
                      <div className="text-[#625F58] tabular-nums">
                        时长 {formatDuration(rec.durationSec)} · 疼痛自评 VAS {rec.vasScore}/10
                        {rec.discomfortFeedback && rec.discomfortFeedback.length > 0
                          ? ` · ${rec.discomfortFeedback.slice(0, 2).join('、')}`
                          : ''}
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
