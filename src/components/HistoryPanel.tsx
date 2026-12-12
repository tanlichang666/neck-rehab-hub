import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  CalendarClock,
  ClipboardCheck,
  Download,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  NDIAssessmentResult,
  TrainingSessionRecord,
  UserProfile,
} from '../types/clinical';
import {
  describeVAS,
  formatDuration,
  NDI_LEVEL_GUIDANCE,
} from '../utils/scoring';
import { exportResearchDataJSON } from '../utils/storage';

interface HistoryPanelProps {
  profile: UserProfile;
  ndiHistory: NDIAssessmentResult[];
  trainingHistory: TrainingSessionRecord[];
  onBack: () => void;
  onClearAll: () => void;
}

function formatDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(
      d.getMinutes()
    ).padStart(2, '0')}`;
  } catch {
    return iso;
  }
}

function formatFutureDate(iso: string, addDays: number): string {
  try {
    const d = new Date(iso);
    d.setDate(d.getDate() + addDays);
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
  } catch {
    return '';
  }
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  profile,
  ndiHistory,
  trainingHistory,
  onBack,
  onClearAll,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  const latestNDI = ndiHistory[0] ?? null;
  const nextReassess =
    latestNDI && formatFutureDate(latestNDI.timestamp, NDI_LEVEL_GUIDANCE[latestNDI.level].reassessDays);

  return (
    <div className="space-y-5 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium text-[#4E5E58] hover:bg-white/80 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>返回</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => exportResearchDataJSON(profile, ndiHistory, trainingHistory)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2C6E58] bg-[#EEF6F2] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#1E5945] hover:bg-[#E1EFE8] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>导出 JSON 记录</span>
          </button>
        </div>
      </div>

      {/* Overview Stats */}
      <section className="rounded-3xl border border-[#E2DED5] bg-white/95 p-5 sm:p-7 shadow-[0_10px_28px_rgba(31,41,38,0.05)] space-y-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1A2622]">评估与训练档案</h1>
          <p className="mt-1 text-xs sm:text-sm text-[#5A6863]">
            所有记录均安全保存在您的当前设备本地，可导出用于线下复诊或课题随访。
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl border border-[#EAE6DD] bg-[#FAF9F5] p-4">
            <div className="text-xs text-[#6B7974]">NDI 评估次数</div>
            <div className="mt-1 text-2xl font-extrabold text-[#1F2926] tabular-nums">
              {ndiHistory.length} 次
            </div>
            {latestNDI && (
              <div className="mt-0.5 text-xs text-[#2C6E58] font-medium">
                最近：{latestNDI.percentage}%（{latestNDI.levelLabel}）
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#EAE6DD] bg-[#FAF9F5] p-4">
            <div className="text-xs text-[#6B7974]">完成训练次数</div>
            <div className="mt-1 text-2xl font-extrabold text-[#2C6E58] tabular-nums">
              {trainingHistory.filter((t) => !t.stoppedEarlyForDiscomfort).length} 次
            </div>
            <div className="mt-0.5 text-xs text-[#6B7974]">
              麦肯基 {trainingHistory.filter((t) => t.type === 'mckenzie' && !t.stoppedEarlyForDiscomfort).length} 次 · 日常{' '}
              {trainingHistory.filter((t) => t.type === 'daily_mobility').length} 次
            </div>
          </div>

          <div className="rounded-2xl border border-[#EAE6DD] bg-[#FAF9F5] p-4">
            <div className="flex items-center gap-1 text-xs text-[#6B7974]">
              <CalendarClock className="h-3.5 w-3.5 text-[#C98643]" />
              <span>建议下次 NDI 复评</span>
            </div>
            <div className="mt-1 text-base font-bold text-[#1F2926]">
              {nextReassess || '完成首次评估后生成'}
            </div>
            {latestNDI && (
              <div className="mt-0.5 text-[11px] text-[#6B7974]">
                按当前分级建议周期推算
              </div>
            )}
          </div>
        </div>
      </section>

      {/* NDI Assessment Logs */}
      <section className="rounded-3xl border border-[#E4E0D8] bg-white/95 p-5 sm:p-6 space-y-3.5">
        <div className="flex items-center gap-2 text-base font-bold text-[#1A2622]">
          <ClipboardCheck className="h-5 w-5 text-[#2C6E58]" />
          <span>NDI 历史评估记录</span>
        </div>

        {ndiHistory.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DDD8CE] bg-[#FAF9F6] p-6 text-center text-sm text-[#788580]">
            暂无 NDI 评估记录，完成一次 10 题问卷后将自动保存在这里。
          </div>
        ) : (
          <div className="space-y-2.5">
            {ndiHistory.map((item) => {
              const g = NDI_LEVEL_GUIDANCE[item.level];
              return (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-2xl border border-[#EAE6DD] bg-[#FCFBF8] p-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${g.badgeColor}`}>
                        {item.levelLabel}
                      </span>
                      <span className="text-xs text-[#73817C] tabular-nums">
                        {formatDateTime(item.timestamp)}
                      </span>
                    </div>
                    <div className="text-sm text-[#2A3733] tabular-nums">
                      受损指数 <strong className="text-[#1A2622]">{item.percentage}%</strong> · 原始分{' '}
                      <strong>{item.rawScore}</strong>/{item.maxPossibleScore}（完成 {item.answeredCount} 题）
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Training Session Logs */}
      <section className="rounded-3xl border border-[#E4E0D8] bg-white/95 p-5 sm:p-6 space-y-3.5">
        <div className="flex items-center gap-2 text-base font-bold text-[#1A2622]">
          <Activity className="h-5 w-5 text-[#2C6E58]" />
          <span>训练与疼痛自评记录</span>
        </div>

        {trainingHistory.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DDD8CE] bg-[#FAF9F6] p-6 text-center text-sm text-[#788580]">
            暂无训练记录，完成麦肯基序列或工位微放松后会自动记录时长与 VAS 疼痛分。
          </div>
        ) : (
          <div className="space-y-2.5">
            {trainingHistory.map((rec) => {
              const vas = describeVAS(rec.vasScore);
              return (
                <div
                  key={rec.id}
                  className="rounded-2xl border border-[#EAE6DD] bg-[#FCFBF8] p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {rec.type === 'mckenzie' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F2EC] px-2.5 py-0.5 text-xs font-bold text-[#1E5945]">
                          <Activity className="h-3 w-3" />
                          麦肯基临床序列
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF3E5] px-2.5 py-0.5 text-xs font-bold text-[#9A5B1A]">
                          <Sparkles className="h-3 w-3" />
                          日常工位微放松
                        </span>
                      )}
                      {rec.stoppedEarlyForDiscomfort && (
                        <span className="rounded-full bg-[#FCEAEA] px-2.5 py-0.5 text-xs font-bold text-[#A22929]">
                          因不适主动停止
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[#75837E] tabular-nums">
                      {formatDateTime(rec.timestamp)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#394843] tabular-nums">
                    <span>
                      完成率 <strong>{rec.completionRate}%</strong>
                    </span>
                    <span className="text-[#CFCBC2]">|</span>
                    <span>
                      总时长 <strong>{formatDuration(rec.durationSec)}</strong>
                    </span>
                    <span className="text-[#CFCBC2]">|</span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${vas.colorClass}`}>
                      VAS {rec.vasScore}/10
                    </span>
                  </div>

                  {rec.note && <div className="text-xs text-[#64736E]">备注：{rec.note}</div>}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Local Data Reset */}
      <section className="rounded-2xl border border-[#E8E4DB] bg-[#FAF8F3] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#6A7873]">
          更换测试人员或清理演示数据？可一键清空当前浏览器的本地档案。
        </div>
        {!confirmClear ? (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5C6C6] bg-white px-3.5 py-2 text-xs font-semibold text-[#9E3434] hover:bg-[#FDF2F2] cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>清空本地记录</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="rounded-xl border border-[#DAD5CB] bg-white px-3 py-1.5 text-xs font-medium text-[#4D5C57] cursor-pointer"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmClear(false);
                onClearAll();
              }}
              className="rounded-xl bg-[#B83B3B] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              确认全部清空
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
