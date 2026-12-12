import React, { useEffect, useRef, useState } from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  Check,
  CheckCircle2,
  Hand,
  Pause,
  Play,
  RotateCcw,
  Timer,
} from 'lucide-react';
import { McKenzieNodeConfig } from '../types/clinical';
import { calmAudio } from '../utils/sound';
import { NeckExerciseCanvas } from './NeckExerciseCanvas';

interface McKenzieNodeRunnerProps {
  node: McKenzieNodeConfig;
  onComplete: () => void;
  onCancel: () => void;
  onEmergencyStop: () => void;
}

type Stage = 'demo' | 'guiding';
type GuidanceMode = 'auto' | 'manual';
type SubPhase = 'prepare' | 'move' | 'hold' | 'return' | 'rest' | 'await_checkin';

interface PacingSnapshot {
  completedReps: number;
  subPhase: SubPhase;
  phaseElapsed: number;
  phaseTotal: number;
  liveIntensity: number;
}

export const McKenzieNodeRunner: React.FC<McKenzieNodeRunnerProps> = ({
  node,
  onComplete,
  onCancel,
  onEmergencyStop,
}) => {
  const [stage, setStage] = useState<Stage>('demo');
  const [mode, setMode] = useState<GuidanceMode>('auto');
  const [targetReps, setTargetReps] = useState<number>(node.defaultReps);
  const [holdSec, setHoldSec] = useState<2 | 3>(node.defaultHoldSec);

  // Demo state
  const [demoRemaining, setDemoRemaining] = useState<number>(node.demoDurationSec);
  const [demoIntensity, setDemoIntensity] = useState<number>(0);

  // Guided exercise state
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [snap, setSnap] = useState<PacingSnapshot>({
    completedReps: 0,
    subPhase: 'prepare',
    phaseElapsed: 0,
    phaseTotal: 1.5,
    liveIntensity: 0,
  });

  // Mutable simulation state ref (immune to StrictMode double updater calls & stale closures)
  const simRef = useRef<{
    completedReps: number;
    subPhase: SubPhase;
    phaseElapsed: number;
    phaseTotal: number;
    lastTickMs: number;
    lastHoldSecBeeped: number;
    finished: boolean;
  }>({
    completedReps: 0,
    subPhase: 'prepare',
    phaseElapsed: 0,
    phaseTotal: 1.5,
    lastTickMs: 0,
    lastHoldSecBeeped: -1,
    finished: false,
  });

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const getMoveCueForRep = (repIndex: number): string => {
    if (!node.bilateral) return node.phases.moveLabel;
    const isLeft = repIndex % 2 === 0;
    return isLeft
      ? node.phases.moveLabelLeft || node.phases.moveLabel
      : node.phases.moveLabelRight || node.phases.moveLabel;
  };

  // Smooth Demo Animation Loop (3-5s demo + gentle loop)
  useEffect(() => {
    if (stage !== 'demo') return;
    let rafId = 0;
    const startMs = performance.now();

    const animateDemo = (now: number) => {
      const elapsedSec = (now - startMs) / 1000;
      const remaining = Math.max(0, Math.ceil(node.demoDurationSec - elapsedSec));
      setDemoRemaining(remaining);

      if (node.bilateral) {
        const cycle = (elapsedSec % 5.2) / 5.2;
        let val = 0;
        if (cycle < 0.18) {
          val = -(cycle / 0.18);
        } else if (cycle < 0.34) {
          val = -1;
        } else if (cycle < 0.5) {
          val = -(1 - (cycle - 0.34) / 0.16);
        } else if (cycle < 0.68) {
          val = (cycle - 0.5) / 0.18;
        } else if (cycle < 0.84) {
          val = 1;
        } else {
          val = 1 - (cycle - 0.84) / 0.16;
        }
        setDemoIntensity(val);
      } else {
        const cycle = (elapsedSec % 4.0) / 4.0;
        let val = 0;
        if (cycle < 0.28) {
          val = cycle / 0.28;
        } else if (cycle < 0.58) {
          val = 1;
        } else if (cycle < 0.84) {
          val = 1 - (cycle - 0.58) / 0.26;
        } else {
          val = 0;
        }
        setDemoIntensity(val);
      }
      rafId = requestAnimationFrame(animateDemo);
    };

    rafId = requestAnimationFrame(animateDemo);
    return () => cancelAnimationFrame(rafId);
  }, [stage, node.bilateral, node.demoDurationSec]);

  const startGuiding = () => {
    simRef.current = {
      completedReps: 0,
      subPhase: 'prepare',
      phaseElapsed: 0,
      phaseTotal: 1.5,
      lastTickMs: performance.now(),
      lastHoldSecBeeped: -1,
      finished: false,
    };
    setSnap({
      completedReps: 0,
      subPhase: 'prepare',
      phaseElapsed: 0,
      phaseTotal: 1.5,
      liveIntensity: 0,
    });
    setIsPaused(false);
    setStage('guiding');
    calmAudio.playPhaseStart();
    calmAudio.speak(`开始${node.shortTitle}，请保持坐直放松，准备`);
  };

  // Single authoritative RAF loop for pacing & SVG synchronization
  useEffect(() => {
    if (stage !== 'guiding' || isPaused) return;
    let rafId = 0;
    simRef.current.lastTickMs = performance.now();

    const tick = (now: number) => {
      const sim = simRef.current;
      if (sim.finished) return;

      const dt = Math.min(0.1, (now - sim.lastTickMs) / 1000);
      sim.lastTickMs = now;

      if (sim.subPhase !== 'await_checkin') {
        sim.phaseElapsed += dt;
        const progress = sim.phaseTotal > 0 ? Math.min(1, sim.phaseElapsed / sim.phaseTotal) : 1;
        const eased =
          progress < 0.5
            ? 2 * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 2) / 2;

        const sideSign: -1 | 1 = node.bilateral ? (sim.completedReps % 2 === 0 ? -1 : 1) : 1;
        let intensity = 0;

        if (sim.subPhase === 'move') {
          intensity = sideSign * eased;
        } else if (sim.subPhase === 'hold') {
          intensity = sideSign;
          const secLeft = Math.ceil(Math.max(0, sim.phaseTotal - sim.phaseElapsed));
          if (secLeft !== sim.lastHoldSecBeeped && secLeft > 0 && secLeft < sim.phaseTotal) {
            sim.lastHoldSecBeeped = secLeft;
            calmAudio.playHoldTick();
          }
        } else if (sim.subPhase === 'return') {
          intensity = sideSign * (1 - eased);
        }

        // Advance phase when elapsed reaches total
        if (sim.phaseElapsed >= sim.phaseTotal) {
          if (sim.subPhase === 'prepare' || sim.subPhase === 'rest') {
            sim.subPhase = 'move';
            sim.phaseElapsed = 0;
            sim.phaseTotal = node.phases.moveSec;
            intensity = 0;
            calmAudio.playPhaseStart();
            calmAudio.speak(getMoveCueForRep(sim.completedReps));
          } else if (sim.subPhase === 'move') {
            sim.subPhase = 'hold';
            sim.phaseElapsed = 0;
            sim.phaseTotal = holdSec;
            sim.lastHoldSecBeeped = holdSec;
            intensity = sideSign;
            calmAudio.playHoldCue();
            calmAudio.speak(`保持${holdSec}秒`);
          } else if (sim.subPhase === 'hold') {
            sim.subPhase = 'return';
            sim.phaseElapsed = 0;
            sim.phaseTotal = node.phases.returnSec;
            intensity = sideSign;
            calmAudio.playReturnCue();
            calmAudio.speak('缓慢回中立');
          } else if (sim.subPhase === 'return') {
            intensity = 0;
            if (mode === 'manual') {
              sim.subPhase = 'await_checkin';
              sim.phaseElapsed = 0;
              sim.phaseTotal = 1;
            } else {
              sim.completedReps += 1;
              calmAudio.playRepDone();
              if (sim.completedReps >= targetReps) {
                sim.finished = true;
                calmAudio.playNodeComplete();
                calmAudio.speak(`${node.shortTitle}已完成`);
                setSnap({
                  completedReps: sim.completedReps,
                  subPhase: 'rest',
                  phaseElapsed: 0,
                  phaseTotal: 1,
                  liveIntensity: 0,
                });
                window.setTimeout(() => onCompleteRef.current(), 420);
                return;
              }
              sim.subPhase = 'rest';
              sim.phaseElapsed = 0;
              sim.phaseTotal = node.phases.restSec;
            }
          }
        }

        setSnap({
          completedReps: sim.completedReps,
          subPhase: sim.subPhase,
          phaseElapsed: sim.phaseElapsed,
          phaseTotal: sim.phaseTotal,
          liveIntensity: intensity,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [stage, isPaused, holdSec, mode, targetReps, node]);

  const handleManualCheckIn = () => {
    const sim = simRef.current;
    if (sim.finished) return;

    sim.completedReps += 1;
    calmAudio.playRepDone();

    if (sim.completedReps >= targetReps) {
      sim.finished = true;
      calmAudio.playNodeComplete();
      calmAudio.speak(`${node.shortTitle}已完成`);
      setSnap({
        completedReps: sim.completedReps,
        subPhase: 'rest',
        phaseElapsed: 0,
        phaseTotal: 1,
        liveIntensity: 0,
      });
      window.setTimeout(() => onCompleteRef.current(), 350);
      return;
    }

    sim.subPhase = 'rest';
    sim.phaseElapsed = 0;
    sim.phaseTotal = 0.9;
    sim.lastTickMs = performance.now();
    setIsPaused(false);
    setSnap({
      completedReps: sim.completedReps,
      subPhase: 'rest',
      phaseElapsed: 0,
      phaseTotal: 0.9,
      liveIntensity: 0,
    });
  };

  const currentSideSign: -1 | 1 = node.bilateral ? (snap.completedReps % 2 === 0 ? -1 : 1) : 1;
  const currentSideName = node.bilateral ? (currentSideSign === -1 ? '左侧' : '右侧') : '';

  const getPhaseDisplay = (): { title: string; badge: string; sub: string } => {
    if (stage === 'demo') {
      return {
        title: node.keyCue,
        badge: demoRemaining > 0 ? `动画示范 · ${demoRemaining}s` : '示范循环中',
        sub: '先观察动作轨迹与幅度，准备好了再开始节拍引导',
      };
    }
    const moveText = getMoveCueForRep(snap.completedReps);

    switch (snap.subPhase) {
      case 'prepare':
        return {
          title: '端正坐直 · 放松双肩',
          badge: '准备就绪',
          sub: '自然呼吸，准备进入第 1 次慢速引导',
        };
      case 'move':
        return {
          title: moveText,
          badge: '1. 缓慢到位',
          sub: '动作幅度小且匀速，颈部无痛或仅有轻微牵拉感',
        };
      case 'hold':
        return {
          title: node.phases.holdLabel,
          badge: `2. 保持 ${Math.max(1, Math.ceil(snap.phaseTotal - snap.phaseElapsed))} 秒`,
          sub: '停在无痛范围内，均匀呼气切勿憋气',
        };
      case 'return':
        return {
          title: node.phases.returnLabel,
          badge: '3. 缓慢回位',
          sub: '匀速回到中立位，不要突然松劲甩头',
        };
      case 'rest':
        return {
          title: node.phases.restLabel,
          badge: '短暂缓冲',
          sub: '放松下颌与肩部，准备下一次',
        };
      case 'await_checkin':
        return {
          title: '完成本次动作了吗？',
          badge: '等待打卡确认',
          sub: '确认动作无痛、保持到位后，点击下方“完成本次打卡”继续',
        };
    }
  };

  const display = getPhaseDisplay();
  const phaseCountdown = Math.max(0, Math.ceil(snap.phaseTotal - snap.phaseElapsed));
  const phaseProgress = snap.phaseTotal > 0 ? Math.min(1, snap.phaseElapsed / snap.phaseTotal) : 0;

  return (
    <div className="space-y-4 pb-10">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium text-[#4E5E58] hover:bg-white/80 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>返回序列地图</span>
        </button>

        <button
          type="button"
          onClick={onEmergencyStop}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#EABABA] bg-[#FDF2F2] px-3 py-1.5 text-xs font-bold text-[#A62B2B] hover:bg-[#FCE5E5] cursor-pointer"
        >
          <AlertOctagon className="h-3.5 w-3.5" />
          <span>不适立即停止</span>
        </button>
      </div>

      {/* Main Card */}
      <section className="rounded-3xl border border-[#E2DED5] bg-white/95 p-5 sm:p-7 shadow-[0_12px_34px_rgba(31,41,38,0.06)] space-y-5">
        {/* Title & Key Cue */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#E9F3EE] px-2.5 py-0.5 text-xs font-semibold text-[#235D49]">
                {node.badge}
              </span>
              {node.bilateral && stage === 'guiding' && (
                <span className="rounded-full bg-[#FDF3E5] px-2.5 py-0.5 text-xs font-semibold text-[#9A5B1A]">
                  当前方向：{currentSideName}
                </span>
              )}
            </div>
            <h1 className="mt-1.5 text-xl sm:text-2xl font-bold text-[#1A2622]">{node.title}</h1>
            <p className="mt-1 text-sm font-semibold text-[#2C6E58]">要点：{node.keyCue}</p>
          </div>

          {stage === 'guiding' && (
            <div className="rounded-2xl border border-[#DCE6E0] bg-[#F5FAF7] px-3.5 py-2 text-right">
              <div className="text-[11px] text-[#5B6D66]">本次计数</div>
              <div className="text-xl font-extrabold text-[#1F5A45] tabular-nums">
                {Math.min(snap.completedReps + 1, targetReps)}
                <span className="text-sm font-semibold text-[#6F827B]"> / {targetReps}</span>
              </div>
            </div>
          )}
        </div>

        {/* Live Animated SVG Posture Guide */}
        <NeckExerciseCanvas
          nodeId={node.id}
          intensity={stage === 'demo' ? demoIntensity : snap.liveIntensity}
          phaseLabel={display.badge}
          isHolding={stage === 'guiding' && snap.subPhase === 'hold'}
          isDemo={stage === 'demo'}
        />

        {stage === 'demo' ? (
          /* ================= STAGE 1: 3-5s DEMO & SETTINGS ================= */
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-2xl border border-[#E8E4DC] bg-[#FAF9F5] px-4 py-3 text-xs sm:text-sm">
              <span className="font-medium text-[#374842]">
                {demoRemaining > 0
                  ? `建议先观看动作示范（约 ${demoRemaining} 秒），再进入节拍跟练`
                  : '已完成首轮动作示范，您可随时开始节拍引导'}
              </span>
              <span className="shrink-0 rounded-full bg-[#E6F2EC] px-2.5 py-0.5 text-xs font-bold text-[#225A46] tabular-nums">
                {demoRemaining > 0 ? `${demoRemaining}s` : '可开始'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed">
              <div className="rounded-2xl border border-[#DCE6E0] bg-[#F7FBF9] p-4 space-y-1.5">
                <div className="font-bold text-[#1E5945] text-sm">动作分解要点</div>
                {node.postureSteps.map((step, i) => (
                  <p key={i} className="text-[#364B43]">
                    {i + 1}. {step}
                  </p>
                ))}
              </div>
              <div className="rounded-2xl border border-[#EFE0DC] bg-[#FFFBF9] p-4 space-y-1.5">
                <div className="font-bold text-[#9C3530] text-sm">请避免以下误区</div>
                {node.avoidCues.map((cue, i) => (
                  <p key={i} className="text-[#5F413F]">
                    • {cue}
                  </p>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E6E2D9] bg-[#FAF9F6] p-4 space-y-3">
              <div className="text-xs font-bold text-[#3C4B45]">节拍引导设置（可在临床建议范围内微调）</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="space-y-1.5">
                  <div className="text-[#667570]">计数方式</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setMode('auto')}
                      className={`rounded-lg border px-2 py-1.5 font-semibold transition cursor-pointer ${
                        mode === 'auto'
                          ? 'border-[#2C6E58] bg-[#2C6E58] text-white'
                          : 'border-[#DAD5CB] bg-white text-[#485651]'
                      }`}
                    >
                      按节拍自动
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('manual')}
                      className={`rounded-lg border px-2 py-1.5 font-semibold transition cursor-pointer ${
                        mode === 'manual'
                          ? 'border-[#2C6E58] bg-[#2C6E58] text-white'
                          : 'border-[#DAD5CB] bg-white text-[#485651]'
                      }`}
                    >
                      手动打卡
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[#667570]">保持时长</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {([2, 3] as const).map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setHoldSec(sec)}
                        className={`rounded-lg border px-2 py-1.5 font-semibold tabular-nums transition cursor-pointer ${
                          holdSec === sec
                            ? 'border-[#2C6E58] bg-[#2C6E58] text-white'
                            : 'border-[#DAD5CB] bg-white text-[#485651]'
                        }`}
                      >
                        保持 {sec} 秒
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[#667570]">
                    {node.bilateral ? '左右各 5 次（共 10 次）' : `重复次数（${node.minReps}—${node.maxReps} 次）`}
                  </div>
                  {node.minReps === node.maxReps ? (
                    <div className="rounded-lg border border-[#E0DCD3] bg-white px-3 py-1.5 font-semibold text-[#3C4B45] tabular-nums">
                      标准 {targetReps} 次
                    </div>
                  ) : (
                    <div className="flex gap-1.5">
                      {Array.from(
                        { length: node.maxReps - node.minReps + 1 },
                        (_, idx) => node.minReps + idx
                      ).map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setTargetReps(n)}
                          className={`flex-1 rounded-lg border py-1.5 font-semibold tabular-nums transition cursor-pointer ${
                            targetReps === n
                              ? 'border-[#2C6E58] bg-[#2C6E58] text-white'
                              : 'border-[#DAD5CB] bg-white text-[#485651]'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={startGuiding}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2C6E58] px-6 py-4 text-base font-semibold text-white shadow-[0_6px_18px_rgba(44,110,88,0.24)] hover:bg-[#235947] transition cursor-pointer"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>开始节拍引导（{mode === 'auto' ? '自动节拍' : '手动打卡'}）</span>
            </button>
          </div>
        ) : (
          /* ================= STAGE 2: PACING GUIDANCE ================= */
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'move', label: '缓慢到位' },
                  { id: 'hold', label: `保持 ${holdSec} 秒` },
                  { id: 'return', label: '缓慢回中立' },
                ] as const
              ).map((step) => {
                const isActive = snap.subPhase === step.id;
                return (
                  <div
                    key={step.id}
                    className={`rounded-xl border px-3 py-2 text-center text-xs sm:text-sm font-bold transition ${
                      isActive
                        ? step.id === 'hold'
                          ? 'border-[#C98643] bg-[#FDF3E5] text-[#9A5B1A] shadow-xs'
                          : 'border-[#2C6E58] bg-[#E8F4EE] text-[#1D5542] shadow-xs'
                        : 'border-[#ECE8DF] bg-[#FAF9F6] text-[#8A9792]'
                    }`}
                  >
                    {step.label}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-[#DCE6E0] bg-[#FAF9F6] p-4 sm:p-5">
              <div className="space-y-1 text-center sm:text-left">
                <div className="text-lg sm:text-xl font-bold text-[#1A2622]">{display.title}</div>
                <p className="text-xs sm:text-sm text-[#586762]">{display.sub}</p>
              </div>

              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
                <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#E4E0D7" strokeWidth="6" />
                  <circle
                    cx="40"
                    cy="40"
                    r="34"
                    fill="none"
                    stroke={snap.subPhase === 'hold' ? '#C98643' : '#2C6E58'}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 34}
                    strokeDashoffset={2 * Math.PI * 34 * (1 - phaseProgress)}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  {snap.subPhase === 'await_checkin' ? (
                    <Hand className="h-6 w-6 text-[#2C6E58]" />
                  ) : (
                    <>
                      <span className="text-xl font-extrabold text-[#1F2926] tabular-nums">
                        {phaseCountdown}s
                      </span>
                      <span className="text-[10px] text-[#6B7974]">
                        {snap.subPhase === 'hold' ? '保持' : '节拍'}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#61706B]">
                <span>
                  已完成 <strong className="text-[#1F2926] tabular-nums">{snap.completedReps}</strong> / {targetReps} 次
                  {node.bilateral && '（左右交替各 5 次）'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Timer className="h-3.5 w-3.5" />
                  {mode === 'auto' ? '自动节拍中' : '手动打卡模式'}
                </span>
              </div>
              <div className="flex gap-1.5">
                {Array.from({ length: targetReps }).map((_, i) => {
                  const done = i < snap.completedReps;
                  const active = i === snap.completedReps;
                  return (
                    <div
                      key={i}
                      className={`h-2.5 flex-1 rounded-full transition-all ${
                        done
                          ? 'bg-[#2C6E58]'
                          : active
                            ? 'bg-[#C98643]/75'
                            : 'bg-[#E5E1D8]'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              {mode === 'manual' ? (
                <button
                  type="button"
                  disabled={snap.completedReps >= targetReps}
                  onClick={handleManualCheckIn}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-base font-semibold text-white shadow-sm transition ${
                    snap.completedReps >= targetReps
                      ? 'bg-[#3E856C] cursor-default'
                      : 'bg-[#2C6E58] hover:bg-[#235947] cursor-pointer'
                  }`}
                >
                  <CheckCircle2 className="h-5 w-5" />
                  <span>
                    {snap.completedReps >= targetReps
                      ? '已完成本节点，正在点亮地图...'
                      : `完成本次打卡（${snap.completedReps + 1}/${targetReps}）`}
                  </span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setIsPaused((p) => !p)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#2C6E58] bg-[#EEF6F2] px-5 py-3.5 text-sm font-semibold text-[#1F5945] hover:bg-[#E1EFE8] transition cursor-pointer"
                  >
                    {isPaused ? <Play className="h-4.5 w-4.5" /> : <Pause className="h-4.5 w-4.5" />}
                    <span>{isPaused ? '继续节拍引导' : '暂停片刻'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleManualCheckIn}
                    className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#DAD5CB] bg-white px-4 py-3.5 text-sm font-semibold text-[#42514B] hover:bg-[#F6F4EE] transition cursor-pointer"
                  >
                    <Check className="h-4 w-4 text-[#2C6E58]" />
                    <span>手动计完成一次</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  setStage('demo');
                  setDemoRemaining(node.demoDurationSec);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#DFDBD2] bg-white px-4 py-3.5 text-xs sm:text-sm font-semibold text-[#55635E] hover:bg-[#F7F5F0] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>重看示范</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
