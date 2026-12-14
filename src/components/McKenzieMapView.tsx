import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  Play,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MCKENZIE_NODES, MCKENZIE_PRINCIPLES } from '../data/mckenzieSequence';
import { CLINIC_REFERRAL_INFO } from '../data/ndiScale';
import {
  McKenzieNodeId,
  PainChangeStatus,
  TrainingSessionRecord,
} from '../types/clinical';
import { describeVAS, formatDuration } from '../utils/scoring';
import { calmAudio } from '../utils/sound';
import { McKenzieNodeRunner } from './McKenzieNodeRunner';
import { VASPainModal } from './VASPainModal';

interface McKenzieMapViewProps {
  onBackToResult: () => void;
  onSessionSaved: (record: TrainingSessionRecord) => void;
  onOpenHistory: () => void;
}

type MapScreenState = 'map' | 'running' | 'vas' | 'summary' | 'emergency_stop';

export const McKenzieMapView: React.FC<McKenzieMapViewProps> = ({
  onBackToResult,
  onSessionSaved,
  onOpenHistory,
}) => {
  const [screen, setScreen] = useState<MapScreenState>('map');
  const [activeNodeId, setActiveNodeId] = useState<McKenzieNodeId | null>(null);
  const [completedIds, setCompletedIds] = useState<McKenzieNodeId[]>([]);
  const [sessionStartMs] = useState<number>(() => Date.now());
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [savedSummary, setSavedSummary] = useState<TrainingSessionRecord | null>(null);

  const [muted, setMuted] = useState<boolean>(calmAudio.muted);
  const [voiceOn, setVoiceOn] = useState<boolean>(calmAudio.voiceEnabled);

  useEffect(() => {
    if (screen === 'summary' || screen === 'emergency_stop') return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - sessionStartMs) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [sessionStartMs, screen]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    calmAudio.muted = next;
  };

  const toggleVoice = () => {
    const next = !voiceOn;
    setVoiceOn(next);
    calmAudio.voiceEnabled = next;
  };

  const requiredNodes = MCKENZIE_NODES.filter((n) => !n.optional);
  const requiredCompletedCount = requiredNodes.filter((n) => completedIds.includes(n.id)).length;
  const allRequiredDone = requiredCompletedCount === requiredNodes.length;
  const optionalDone = completedIds.includes('lateral_flexion');

  const isNodeUnlocked = (index: number): boolean => {
    if (index === 0) return true;
    const prevNode = MCKENZIE_NODES[index - 1];
    return completedIds.includes(prevNode.id);
  };

  const handleNodeComplete = (nodeId: McKenzieNodeId) => {
    const nextCompleted = completedIds.includes(nodeId)
      ? completedIds
      : [...completedIds, nodeId];
    setCompletedIds(nextCompleted);
    setActiveNodeId(null);

    if (nodeId === 'lateral_flexion') {
      calmAudio.playSequenceComplete();
      setScreen('vas');
    } else {
      setScreen('map');
    }
  };

  const handleEmergencyStop = () => {
    const totalDur = Math.max(1, Math.floor((Date.now() - sessionStartMs) / 1000));
    const record: TrainingSessionRecord = {
      id: `mk_stop_${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'mckenzie',
      completedNodes: completedIds,
      totalRequiredNodes: requiredNodes.length,
      includedOptional: optionalDone,
      completionRate: Math.round((requiredCompletedCount / requiredNodes.length) * 100),
      durationSec: totalDur,
      vasScore: 7,
      painChange: 'markedly_worse',
      stoppedEarlyForDiscomfort: true,
      note: '训练中出现不适主动紧急停止',
    };
    onSessionSaved(record);
    setActiveNodeId(null);
    setScreen('emergency_stop');
  };

  const handleSubmitVAS = (
    vasScore: number,
    painChange: PainChangeStatus,
    note: string,
    discomfortFeedback: string[]
  ) => {
    const totalDur = Math.max(5, Math.floor((Date.now() - sessionStartMs) / 1000));
    const rate = Math.round((requiredCompletedCount / requiredNodes.length) * 100);
    const record: TrainingSessionRecord = {
      id: `mk_${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'mckenzie',
      completedNodes: completedIds,
      totalRequiredNodes: requiredNodes.length,
      includedOptional: optionalDone,
      completionRate: Math.min(100, rate),
      durationSec: totalDur,
      vasScore,
      painChange,
      discomfortFeedback,
      note,
    };
    onSessionSaved(record);
    setSavedSummary(record);
    calmAudio.playSequenceComplete();
    setScreen('summary');
  };

  if (screen === 'running' && activeNodeId) {
    const node = MCKENZIE_NODES.find((n) => n.id === activeNodeId)!;
    return (
      <McKenzieNodeRunner
        node={node}
        onComplete={() => handleNodeComplete(node.id)}
        onCancel={() => {
          setActiveNodeId(null);
          setScreen('map');
        }}
        onEmergencyStop={handleEmergencyStop}
      />
    );
  }

  if (screen === 'emergency_stop') {
    return (
      <div className="space-y-5 pb-6">
        <section className="rounded-3xl border border-[#EACBC6] bg-[#FBF0EE]/55 p-6 sm:p-7 space-y-5">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FBF0EE] text-[#C85C54]">
              <AlertOctagon className="h-5.5 w-5.5" strokeWidth={1.8} />
            </div>
            <div>
              <span className="inline-flex rounded-full bg-[#FBF0EE] px-3 py-0.5 text-xs font-semibold text-[#963B35]">
                已安全停止本次训练
              </span>
              <h1 className="mt-2 text-lg sm:text-xl font-bold text-[#2B2A27]">
                出现疼痛加重、头晕或上肢麻木？立即停止最重要
              </h1>
              <p className="mt-1.5 text-sm text-[#625F58] leading-relaxed">
                麦肯基训练必须全程处于无痛或轻微温和牵拉范围内。系统已自动中止本次练习并记录本次不适暂停，建议立即坐稳休息，如症状持续请及时线下就诊。
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-4 space-y-1.5 text-xs sm:text-sm text-[#4C4943]">
            <div className="flex items-center gap-1.5 font-semibold text-[#3C6E8A]">
              <Building2 className="h-4 w-4" strokeWidth={1.7} />
              <span>
                {CLINIC_REFERRAL_INFO.hospitalName} · {CLINIC_REFERRAL_INFO.departments}
              </span>
            </div>
            <p className="text-[#625F58]">{CLINIC_REFERRAL_INFO.address}</p>
            <p className="text-[#8E897F]">{CLINIC_REFERRAL_INFO.globalNote}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onBackToResult}
              className="btn-ink flex-1 px-5 py-3 text-sm font-medium cursor-pointer"
            >
              返回首页
            </button>
            <button
              type="button"
              onClick={onOpenHistory}
              className="btn-paper flex-1 px-5 py-3 text-sm font-medium cursor-pointer"
            >
              查看随访记录
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (screen === 'vas') {
    return (
      <div className="space-y-4 pb-6">
        <VASPainModal onSubmit={handleSubmitVAS} />
      </div>
    );
  }

  if (screen === 'summary' && savedSummary) {
    const vasInfo = describeVAS(savedSummary.vasScore);
    return (
      <div className="space-y-5 pb-6">
        <section className="rounded-3xl bg-[#F2EFE5] p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF3E7] text-[#315434]">
              <CheckCircle2 className="h-7.5 w-7.5" strokeWidth={1.8} />
            </div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3C6E8A]">
              SEQUENCE COMPLETE
            </div>
            <h1 className="text-2xl font-bold text-[#2B2A27]">今日麦肯基序列完成</h1>
            <p className="text-sm text-[#625F58] max-w-md mx-auto leading-relaxed">
              您已按临床顺序平稳完成今天的麦肯基坐位序列。稳定、无痛、不抢拍的坚持，比追求大幅度更有价值。
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-white p-4 text-center">
              <div className="text-xs text-[#8E897F]">序列完成率</div>
              <div className="mt-1 text-2xl font-bold text-[#3C6E8A] tabular-nums">
                {savedSummary.completionRate}%
              </div>
              <div className="mt-0.5 text-[11px] text-[#989389]">
                {savedSummary.includedOptional ? '含可选侧屈 (5/5)' : '核心节点 (4/4)'}
              </div>
            </div>

            <div className="rounded-2xl bg-white p-4 text-center">
              <div className="text-xs text-[#8E897F]">本次总时长</div>
              <div className="mt-1 text-2xl font-bold text-[#2B2A27] tabular-nums">
                {formatDuration(savedSummary.durationSec)}
              </div>
              <div className="mt-0.5 text-[11px] text-[#989389]">匀速无痛完成</div>
            </div>

            <div className="rounded-2xl bg-white p-4 text-center">
              <div className="text-xs text-[#8E897F]">疼痛自评 VAS</div>
              <div className="mt-1 text-2xl font-bold text-[#8E4722] tabular-nums">
                {savedSummary.vasScore}
                <span className="text-sm font-normal text-[#989389]">/10</span>
              </div>
              <div className="mt-0.5 text-[11px] text-[#989389]">
                {savedSummary.painChange === 'better_or_same'
                  ? '疼痛未加重'
                  : savedSummary.painChange === 'slightly_worse'
                    ? '略有酸胀'
                    : '提示休息就医'}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-4 space-y-2 text-xs text-[#4C4943]">
            <div className="flex items-center gap-2 font-semibold text-[#23495E]">
              <ShieldCheck className="h-4.5 w-4.5 text-[#3C6E8A]" strokeWidth={1.8} />
              <span>本次序列完成感确认</span>
            </div>
            <ul className="space-y-1 text-xs text-[#625F58] pl-1">
              <li>✓ 严格遵循“回缩 → 伸展 → 中立放松 → 旋转{savedSummary.includedOptional ? ' → 侧屈' : ''}”临床顺序</li>
              <li>✓ 每个动作保持时间达标，节奏平稳未急促甩头</li>
              <li>✓ 已记录 VAS 疼痛状态（{vasInfo.label}）并存入本地康复日志</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onOpenHistory}
              className="btn-apricot flex-1 px-5 py-3.5 text-sm font-semibold cursor-pointer"
            >
              查看随访曲线与记录
            </button>
            <button
              type="button"
              onClick={onBackToResult}
              className="btn-ink flex-1 px-5 py-3.5 text-sm font-medium cursor-pointer"
            >
              返回首页
            </button>
          </div>
        </section>
      </div>
    );
  }

  const progressPct = Math.round((requiredCompletedCount / requiredNodes.length) * 100);

  return (
    <div className="space-y-5 pb-4">
      {/* Top Audio & Safety Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToResult}
          className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-medium text-[#625F58] hover:bg-[#F2EFE5] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
          <span>返回首页</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            title={muted ? '开启提示音' : '静音提示音'}
            className="inline-flex items-center gap-1 rounded-xl border border-[#E6E1D5] bg-[#FAF9F4] px-2.5 py-1.5 text-xs font-medium text-[#4C4943] hover:bg-[#F2EFE5] cursor-pointer"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5 text-[#989389]" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-[#3C6E8A]" />
            )}
            <span>{muted ? '已静音' : '提示音'}</span>
          </button>

          <button
            type="button"
            onClick={toggleVoice}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              voiceOn && !muted
                ? 'border-[#CEE0EA] bg-[#E8F1F5] text-[#23495E]'
                : 'border-[#E6E1D5] bg-[#FAF9F4] text-[#625F58]'
            }`}
          >
            <span>语音播报{voiceOn && !muted ? '开' : '关'}</span>
          </button>

          <button
            type="button"
            onClick={handleEmergencyStop}
            className="inline-flex items-center gap-1 rounded-xl border border-[#EACBC6] bg-[#FBF0EE] px-2.5 py-1.5 text-xs font-semibold text-[#963B35] hover:bg-[#F6E2DF] cursor-pointer"
          >
            <AlertOctagon className="h-3.5 w-3.5" />
            <span>不适即停</span>
          </button>
        </div>
      </div>

      {/* Overview Header */}
      <section className="rounded-2xl bg-[#F2EFE5] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#3C6E8A]">
              <Sparkles className="h-3.5 w-3.5 text-[#D47847]" />
              <span>坐位麦肯基序列 · 循序解锁</span>
            </div>
            <h1 className="mt-2.5 text-xl sm:text-2xl font-bold text-[#2B2A27]">
              颈部回缩 — 伸展 — 旋转训练地图
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#625F58]">
              请按顺序依次点亮节点。重点在于<strong className="text-[#2B2A27]">顺序正确、保持够久、无痛慢动</strong>。
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-white px-4 py-2.5">
            <div>
              <div className="text-[11px] text-[#8E897F]">核心进度</div>
              <div className="text-lg font-bold text-[#3C6E8A] tabular-nums">
                {requiredCompletedCount}/{requiredNodes.length}
                <span className="ml-1 text-xs font-medium text-[#8E897F]">({progressPct}%)</span>
              </div>
            </div>
            <div className="h-7 w-px bg-[#ECE7DC]" />
            <div>
              <div className="text-[11px] text-[#8E897F] flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>本次用时</span>
              </div>
              <div className="text-sm font-bold text-[#2B2A27] tabular-nums">
                {formatDuration(elapsedSec)}
              </div>
            </div>
          </div>
        </div>

        {/* 4 Clinical Guardrail Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {MCKENZIE_PRINCIPLES.map((p) => (
            <div key={p.label} className="rounded-xl bg-white/90 px-3 py-2.5">
              <div className="text-xs font-bold text-[#23495E]">{p.label}</div>
              <div className="mt-0.5 text-[11px] text-[#7D786F]">{p.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Sequence Map Nodes */}
      <section className="relative pl-3 sm:pl-5 space-y-3.5">
        <div className="pointer-events-none absolute left-[25px] sm:left-[33px] top-8 bottom-8 w-0.5 bg-[#E6E1D5]" />

        {MCKENZIE_NODES.map((node, idx) => {
          const done = completedIds.includes(node.id);
          const unlocked = isNodeUnlocked(idx);
          const isNextRecommended = unlocked && !done;

          return (
            <div key={node.id} className="relative flex items-stretch gap-3.5 sm:gap-4">
              <div className="relative z-10 flex flex-col items-center pt-5">
                <div
                  className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border-2 text-xs sm:text-sm font-bold transition ${
                    done
                      ? 'border-[#7FA876] bg-[#7FA876] text-white shadow-[0_0_0_4px_rgba(127,168,118,0.16)]'
                      : isNextRecommended
                        ? 'border-[#3C6E8A] bg-white text-[#23495E] shadow-[0_0_0_4px_rgba(60,110,138,0.14)]'
                        : 'border-[#DFDAD0] bg-[#F2EFE5] text-[#989389]'
                  }`}
                >
                  {done ? (
                    <Check className="h-4.5 w-4.5 stroke-[2.8]" />
                  ) : unlocked ? (
                    node.order
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                </div>
              </div>

              <div
                className={`flex-1 rounded-2xl border p-4 sm:p-5 transition ${
                  done
                    ? 'border-[#D0E3CB] bg-[#EAF3E7]/55'
                    : isNextRecommended
                      ? 'border-[#3C6E8A] bg-white shadow-[0_8px_24px_rgba(60,110,138,0.08)]'
                      : 'border-[#EAE5DA] bg-[#FAF9F4]/80 opacity-75'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-lg px-2.5 py-0.5 text-[11px] font-semibold ${
                          node.optional
                            ? 'bg-[#FDF5DE] text-[#8E4722]'
                            : done
                              ? 'bg-[#EAF3E7] text-[#315434]'
                              : 'bg-[#E8F1F5] text-[#23495E]'
                        }`}
                      >
                        {node.badge}
                      </span>
                      <span className="text-[11px] text-[#8E897F] tabular-nums">
                        {node.bilateral
                          ? '左右各 5 次 · 保持 2—3 秒'
                          : `${node.defaultReps} 次 · 保持 ${node.defaultHoldSec} 秒`}
                      </span>
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-[#2B2A27]">{node.title}</h2>
                    <p className="text-xs font-semibold text-[#3C6E8A]">要点：{node.keyCue}</p>
                    <p className="text-xs text-[#625F58] leading-relaxed">{node.summary}</p>
                  </div>

                  <div className="shrink-0">
                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveNodeId(node.id);
                          setScreen('running');
                        }}
                        className={`inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                          done
                            ? 'btn-paper'
                            : 'btn-ink'
                        }`}
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>{done ? '再温和练一次' : '看示范并开始'}</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F2EFE5] px-3.5 py-2 text-xs font-medium text-[#989389]">
                        <Lock className="h-3.5 w-3.5" />
                        <span>完成节点 {node.order - 1} 解锁</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {allRequiredDone && (
        <section className="rounded-3xl border border-[#CEE0EA] bg-[#E8F1F5]/75 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#23495E]">
              <CheckCircle2 className="h-4.5 w-4.5 text-[#3C6E8A]" />
              <span>
                {optionalDone
                  ? '全部 5 个序列节点均已点亮'
                  : '核心 4 节点已完成（第 5 步侧屈为可选，可直接结算）'}
              </span>
            </div>
            <p className="text-xs text-[#4C6472]">
              接下来填写 0—10 分疼痛自评，即可生成「今日序列完成」记录。
            </p>
          </div>

          <button
            type="button"
            onClick={() => setScreen('vas')}
            className="btn-apricot w-full sm:w-auto shrink-0 px-6 py-3.5 text-sm font-semibold cursor-pointer"
          >
            填写疼痛自评并完成今日序列
          </button>
        </section>
      )}
    </div>
  );
};
