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

  // Audio controls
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

  // Strict sequential unlock: node index 0 always unlocked; index k unlocked once index k-1 completed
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

  const handleSubmitVAS = (vasScore: number, painChange: PainChangeStatus, note: string) => {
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
      note,
    };
    onSessionSaved(record);
    setSavedSummary(record);
    calmAudio.playSequenceComplete();
    setScreen('summary');
  };

  // Running a single node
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

  // Emergency Stop Screen
  if (screen === 'emergency_stop') {
    return (
      <div className="space-y-5 pb-10">
        <section className="rounded-3xl border-2 border-[#E6B2B2] bg-white p-6 sm:p-8 shadow-[0_12px_32px_rgba(184,59,59,0.08)] space-y-5">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FCEAEA] text-[#B83B3B]">
              <AlertOctagon className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-flex rounded-full bg-[#FCEAEA] px-3 py-0.5 text-xs font-bold text-[#A22929]">
                已安全停止本次训练
              </span>
              <h1 className="mt-2 text-xl font-bold text-[#2A1919]">
                出现疼痛加重、头晕或上肢麻木？您做得对，立即停止最重要
              </h1>
              <p className="mt-1.5 text-sm text-[#5E4A4A] leading-relaxed">
                麦肯基训练必须全程处于无痛或轻微温和牵拉范围内。系统已自动中止本次练习并记录本次不适暂停，建议您立即坐稳休息，如症状持续请及时线下就诊。
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCE6E0] bg-[#F5FAF7] p-4 space-y-2 text-xs sm:text-sm text-[#32433D]">
            <div className="flex items-center gap-1.5 font-bold text-[#1D5340]">
              <Building2 className="h-4 w-4 text-[#2C6E58]" />
              <span>
                {CLINIC_REFERRAL_INFO.hospitalName} · {CLINIC_REFERRAL_INFO.departments}
              </span>
            </div>
            <p className="text-[#4F5F5A]">{CLINIC_REFERRAL_INFO.address}</p>
            <p className="text-[#4F5F5A]">{CLINIC_REFERRAL_INFO.globalNote}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onBackToResult}
              className="inline-flex flex-1 items-center justify-center rounded-2xl bg-[#2C6E58] px-5 py-3 text-sm font-semibold text-white hover:bg-[#235947] cursor-pointer"
            >
              返回评估报告
            </button>
            <button
              type="button"
              onClick={onOpenHistory}
              className="inline-flex flex-1 items-center justify-center rounded-2xl border border-[#DAD5CB] bg-white px-5 py-3 text-sm font-semibold text-[#3C4A45] hover:bg-[#F7F5F0] cursor-pointer"
            >
              查看记录
            </button>
          </div>
        </section>
      </div>
    );
  }

  // VAS Post-training Self-Assessment
  if (screen === 'vas') {
    return (
      <div className="space-y-4 pb-10">
        <VASPainModal onSubmit={handleSubmitVAS} />
      </div>
    );
  }

  // Sequence Completion Summary Card
  if (screen === 'summary' && savedSummary) {
    const vasInfo = describeVAS(savedSummary.vasScore);
    return (
      <div className="space-y-5 pb-10">
        <section className="relative overflow-hidden rounded-3xl border border-[#CFE2D7] bg-white p-6 sm:p-8 shadow-[0_14px_38px_rgba(44,110,88,0.09)] space-y-6">
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#2C6E58]/10 blur-2xl" />

          <div className="relative z-10 text-center space-y-2">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6F3EC] text-[#2C6E58]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div className="text-xs font-bold uppercase tracking-widest text-[#2C6E58]">
              SEQUENCE COMPLETE
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1A2622]">今日序列完成</h1>
            <p className="text-sm text-[#586762] max-w-md mx-auto">
              您已按临床顺序平稳完成了今天的麦肯基坐位序列。稳定、无痛、不抢拍的坚持，比追求大幅度更有价值。
            </p>
          </div>

          {/* 3 Key Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[#E4E0D8] bg-[#FAF9F5] p-4 text-center">
              <div className="text-xs text-[#6B7974]">序列完成率</div>
              <div className="mt-1 text-2xl font-extrabold text-[#2C6E58] tabular-nums">
                {savedSummary.completionRate}%
              </div>
              <div className="mt-0.5 text-[11px] text-[#7A8883]">
                {savedSummary.includedOptional ? '含可选侧屈 (5/5)' : '核心节点 (4/4)'}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E4E0D8] bg-[#FAF9F5] p-4 text-center">
              <div className="text-xs text-[#6B7974]">本次总时长</div>
              <div className="mt-1 text-2xl font-extrabold text-[#1F2926] tabular-nums">
                {formatDuration(savedSummary.durationSec)}
              </div>
              <div className="mt-0.5 text-[11px] text-[#7A8883]">匀速无痛完成</div>
            </div>

            <div className="rounded-2xl border border-[#E4E0D8] bg-[#FAF9F5] p-4 text-center">
              <div className="text-xs text-[#6B7974]">疼痛自评 VAS</div>
              <div className="mt-1 text-2xl font-extrabold text-[#1F2926] tabular-nums">
                {savedSummary.vasScore}
                <span className="text-sm font-semibold text-[#6F7E79]">/10</span>
              </div>
              <div className="mt-0.5 text-[11px] text-[#7A8883]">
                {savedSummary.painChange === 'better_or_same'
                  ? '疼痛未加重'
                  : savedSummary.painChange === 'slightly_worse'
                    ? '略有酸胀'
                    : '提示休息就医'}
              </div>
            </div>
          </div>

          {/* Clinical Confirmation Checklist */}
          <div className="rounded-2xl border border-[#D8E7DF] bg-[#F4FAF7] p-4 space-y-2 text-xs sm:text-sm text-[#265443]">
            <div className="flex items-center gap-2 font-semibold">
              <ShieldCheck className="h-4.5 w-4.5 text-[#2C6E58]" />
              <span>本次序列完成感确认</span>
            </div>
            <ul className="space-y-1 text-xs text-[#385E50] pl-1">
              <li>✓ 严格遵循“回缩 → 伸展 → 中立放松 → 旋转{savedSummary.includedOptional ? ' → 侧屈' : ''}”临床顺序</li>
              <li>✓ 每个动作保持时间达标，节奏平稳未急促甩头</li>
              <li>✓ 已记录 VAS 疼痛状态（{vasInfo.label}）并存入本地康复日志</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onOpenHistory}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#2C6E58] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#235947] cursor-pointer"
            >
              <span>查看历史记录与导出</span>
            </button>
            <button
              type="button"
              onClick={onBackToResult}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#DAD5CB] bg-white px-5 py-3.5 text-sm font-semibold text-[#3C4A45] hover:bg-[#F7F5F0] cursor-pointer"
            >
              <span>返回评估报告</span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  /* ================= MAIN VIEW: SEQUENCE UNLOCK MAP ================= */
  const progressPct = Math.round((requiredCompletedCount / requiredNodes.length) * 100);

  return (
    <div className="space-y-5 pb-12">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToResult}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium text-[#4E5E58] hover:bg-white/80 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>评估报告</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            title={muted ? '开启提示音' : '静音提示音'}
            className="inline-flex items-center gap-1 rounded-xl border border-[#DFDBD2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#4A5954] hover:bg-[#F6F4EF] cursor-pointer"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5 text-[#9B6B6B]" /> : <Volume2 className="h-3.5 w-3.5 text-[#2C6E58]" />}
            <span>{muted ? '已静音' : '提示音'}</span>
          </button>

          <button
            type="button"
            onClick={toggleVoice}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              voiceOn && !muted
                ? 'border-[#2C6E58] bg-[#EDF6F1] text-[#1F5A46]'
                : 'border-[#DFDBD2] bg-white text-[#64726D]'
            }`}
          >
            <span>语音播报{voiceOn && !muted ? '开' : '关'}</span>
          </button>

          <button
            type="button"
            onClick={handleEmergencyStop}
            className="inline-flex items-center gap-1 rounded-xl border border-[#EABABA] bg-[#FDF2F2] px-2.5 py-1.5 text-xs font-bold text-[#A62B2B] hover:bg-[#FCE5E5] cursor-pointer"
          >
            <AlertOctagon className="h-3.5 w-3.5" />
            <span>不适即停</span>
          </button>
        </div>
      </div>

      {/* Header & Progress Overview */}
      <section className="rounded-3xl border border-[#E2DED5] bg-white/95 p-5 sm:p-7 shadow-[0_10px_30px_rgba(31,41,38,0.05)] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF5F1] px-3 py-1 text-xs font-semibold text-[#235D49]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>一期坐位麦肯基序列 · 循序解锁</span>
            </div>
            <h1 className="mt-2 text-xl sm:text-2xl font-bold text-[#1A2622]">
              颈部回缩 — 伸展 — 旋转训练地图
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#586762]">
              请按顺序依次点亮节点。本模块不是“米字操”或快速甩头，重点在于<strong>顺序正确、保持够久、无痛慢动</strong>。
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-[#EAE6DD] bg-[#FAF9F5] px-4 py-2.5">
            <div>
              <div className="text-[11px] text-[#6B7974]">核心进度</div>
              <div className="text-lg font-extrabold text-[#2C6E58] tabular-nums">
                {requiredCompletedCount}/{requiredNodes.length}
                <span className="ml-1 text-xs font-semibold text-[#6E7D78]">({progressPct}%)</span>
              </div>
            </div>
            <div className="h-7 w-px bg-[#E3DFD6]" />
            <div>
              <div className="text-[11px] text-[#6B7974] flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>本次用时</span>
              </div>
              <div className="text-sm font-bold text-[#1F2926] tabular-nums">
                {formatDuration(elapsedSec)}
              </div>
            </div>
          </div>
        </div>

        {/* 4 Clinical Guardrail Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {MCKENZIE_PRINCIPLES.map((p) => (
            <div
              key={p.label}
              className="rounded-xl border border-[#ECE8DF] bg-[#FAF9F5] px-3 py-2"
            >
              <div className="text-xs font-bold text-[#225A46]">{p.label}</div>
              <div className="mt-0.5 text-[11px] text-[#65736E]">{p.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Visual Sequence Map Nodes */}
      <section className="relative pl-4 sm:pl-6 space-y-3.5">
        {/* Vertical Spine Connector Line */}
        <div className="pointer-events-none absolute left-[29px] sm:left-[37px] top-8 bottom-8 w-0.5 bg-[#DFDBD2]" />

        {MCKENZIE_NODES.map((node, idx) => {
          const done = completedIds.includes(node.id);
          const unlocked = isNodeUnlocked(idx);
          const isNextRecommended = unlocked && !done;

          return (
            <div key={node.id} className="relative flex items-stretch gap-3.5 sm:gap-4">
              {/* Node Medallion */}
              <div className="relative z-10 flex flex-col items-center pt-5">
                <div
                  className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border-2 text-xs sm:text-sm font-bold transition ${
                    done
                      ? 'border-[#2C6E58] bg-[#2C6E58] text-white shadow-[0_0_0_4px_rgba(44,110,88,0.14)]'
                      : isNextRecommended
                        ? 'border-[#C98643] bg-white text-[#B26E28] shadow-[0_0_0_4px_rgba(201,134,67,0.16)]'
                        : 'border-[#D7D3C9] bg-[#F4F2EC] text-[#95A09B]'
                  }`}
                >
                  {done ? (
                    <Check className="h-4.5 w-4.5 stroke-[3]" />
                  ) : unlocked ? (
                    node.order
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                </div>
              </div>

              {/* Node Card */}
              <div
                className={`flex-1 rounded-2xl border p-4 sm:p-5 transition ${
                  done
                    ? 'border-[#C2DDD0] bg-[#F4FAF7]'
                    : isNextRecommended
                      ? 'border-[#2C6E58] bg-white shadow-[0_8px_24px_rgba(44,110,88,0.09)]'
                      : 'border-[#E6E2D9] bg-white/75 opacity-80'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          node.optional
                            ? 'bg-[#F6EFE3] text-[#945D21]'
                            : done
                              ? 'bg-[#DCEEE4] text-[#1D5743]'
                              : 'bg-[#EEF5F2] text-[#2B6450]'
                        }`}
                      >
                        {node.badge}
                      </span>
                      <span className="text-[11px] text-[#72807B] tabular-nums">
                        {node.bilateral
                          ? '左右各 5 次 · 保持 2—3 秒'
                          : `${node.defaultReps} 次 · 保持 ${node.defaultHoldSec} 秒`}
                      </span>
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-[#1A2622]">{node.title}</h2>
                    <p className="text-xs font-semibold text-[#2C6E58]">要点：{node.keyCue}</p>
                    <p className="text-xs text-[#606F6A] leading-relaxed">{node.summary}</p>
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
                            ? 'border border-[#BBD8C9] bg-white text-[#235C48] hover:bg-[#EAF5EF]'
                            : 'bg-[#2C6E58] text-white hover:bg-[#235947] shadow-sm'
                        }`}
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>{done ? '再温和练一次' : '看示范并开始'}</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F2EFE8] px-3.5 py-2 text-xs font-semibold text-[#8B9792]">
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

      {/* Complete Sequence CTA once Core Nodes 1-4 are Done */}
      {allRequiredDone && (
        <section className="rounded-3xl border-2 border-[#2C6E58] bg-[#F2F9F5] p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E5945]">
              <CheckCircle2 className="h-4.5 w-4.5 text-[#2C6E58]" />
              <span>
                {optionalDone
                  ? '全部 5 个序列节点均已点亮！'
                  : '核心 4 节点已完成！（第 5 步侧屈为可选，可直接结算）'}
              </span>
            </div>
            <p className="text-xs text-[#4C685D]">
              接下来填写 0—10 分疼痛自评，即可生成「今日序列完成」记录。
            </p>
          </div>

          <button
            type="button"
            onClick={() => setScreen('vas')}
            className="w-full sm:w-auto shrink-0 rounded-2xl bg-[#2C6E58] px-6 py-3.5 text-sm sm:text-base font-semibold text-white shadow-sm hover:bg-[#235947] transition cursor-pointer"
          >
            填写疼痛自评并完成今日序列
          </button>
        </section>
      )}
    </div>
  );
};
