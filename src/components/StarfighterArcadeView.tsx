import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  Clock,
  ExternalLink,
  Lock,
  Maximize2,
  Minimize2,
  Play,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  NDIAssessmentResult,
  PainChangeStatus,
  TrainingSessionRecord,
  UserProfile,
} from '../types/clinical';
import { formatDuration, hasAnyRedFlag, NDI_LEVEL_GUIDANCE } from '../utils/scoring';
import { GameSpotIllustration } from './EditorialIllustrations';
import { VASPainModal } from './VASPainModal';

const STARFIGHTER_URL = 'https://tanlichang666.github.io/neck-starfighter/?v=4';

interface StarfighterArcadeViewProps {
  profile: UserProfile;
  latestNDI: NDIAssessmentResult | null;
  onSessionSaved: (record: TrainingSessionRecord) => void;
  onGoNDI: () => void;
  onGoHome: () => void;
}

export const StarfighterArcadeView: React.FC<StarfighterArcadeViewProps> = ({
  profile,
  latestNDI,
  onSessionSaved,
  onGoNDI,
  onGoHome,
}) => {
  const [iframeActive, setIframeActive] = useState<boolean>(false);
  const [expanded, setExpanded] = useState<boolean>(false);
  const [reloadNonce, setReloadNonce] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [showFeedback, setShowFeedback] = useState<boolean>(false);
  const [feedbackSaved, setFeedbackSaved] = useState<boolean>(false);

  const isSafetyLocked =
    hasAnyRedFlag(profile) ||
    Boolean(latestNDI && !NDI_LEVEL_GUIDANCE[latestNDI.level].canStartDailyGame);

  // Track active gameplay seconds while embedded iframe is open
  useEffect(() => {
    if (!iframeActive || showFeedback) return;
    const timer = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [iframeActive, showFeedback]);

  // Also listen for rep events posted from Starfighter iframe
  useEffect(() => {
    const onMsg = (ev: MessageEvent) => {
      if (ev.data && typeof ev.data === 'object' && ev.data.type === 'neck-starfighter-rep') {
        setElapsedSec((s) => Math.max(s, Number(ev.data.sessionReps || 1) * 8));
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const handleFeedbackSubmit = (
    vasScore: number,
    painChange: PainChangeStatus,
    note: string,
    discomfortFeedback: string[]
  ) => {
    const dur = Math.max(30, elapsedSec);
    const record: TrainingSessionRecord = {
      id: `sf_${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'starfighter',
      completedNodes: ['starfighter_6stage'],
      totalRequiredNodes: 6,
      includedOptional: false,
      completionRate: 100,
      durationSec: dur,
      vasScore,
      painChange,
      discomfortFeedback,
      note,
    };
    onSessionSaved(record);
    setShowFeedback(false);
    setFeedbackSaved(true);
  };

  return (
    <div className="space-y-4 pb-12 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#4C4943] hover:text-[#2B2A27] cursor-pointer"
        >
          <span className="btn-back-circle">
            <ChevronLeft className="h-4.5 w-4.5" strokeWidth={1.9} />
          </span>
          <span>返回首页</span>
        </button>

        <a
          href={STARFIGHTER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-apricot inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
        >
          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.8} />
          <span>全屏打开（手机推荐）</span>
        </a>
      </div>

      {isSafetyLocked ? (
        <div className="paper-oat p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBF0EE] text-[#C85C54]">
              <Lock className="h-4.5 w-4.5" strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#2B2A27]">已暂缓体感小游戏</h2>
              <p className="mt-1 text-sm text-[#625F58]">
                当前评估处于中重度或存在红旗征象，请优先前往广医五院康复科/骨科线下评估。
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoNDI}
            className="btn-ink px-5 py-2.5 text-sm font-medium cursor-pointer"
          >
            查看评估与就诊指引
          </button>
        </div>
      ) : showFeedback ? (
        <VASPainModal
          title="游戏结束 · 记录本次体感与不适反馈"
          subtitle={`本次体感时长约 ${formatDuration(Math.max(30, elapsedSec))}，保存后自动累计到每日打卡时长。`}
          onSubmit={handleFeedbackSubmit}
        />
      ) : (
        <section className="paper-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE7DC] bg-[#F2EFE5] px-4 py-2.5 text-xs text-[#625F58]">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#D47847]" strokeWidth={1.8} />
              <span>无痛小幅缓慢移动，如遇头晕或不适请立即停止。</span>
            </div>
            {iframeActive && (
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px] font-semibold text-[#23495E] tabular-nums">
                  <Clock className="h-3 w-3" />
                  {formatDuration(elapsedSec)}
                </span>
                <button
                  type="button"
                  onClick={() => setReloadNonce((n) => n + 1)}
                  className="btn-paper inline-flex items-center gap-1 px-2 py-1 text-[11px] cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" strokeWidth={1.8} />
                  <span>重载</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded((e) => !e)}
                  className="btn-paper inline-flex items-center gap-1 px-2 py-1 text-[11px] cursor-pointer"
                >
                  {expanded ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
                  <span>{expanded ? '标准' : '加高'}</span>
                </button>
              </div>
            )}
          </div>

          {!iframeActive ? (
            <div className="p-7 sm:p-9 text-center space-y-5 bg-white">
              <div className="flex justify-center">
                <GameSpotIllustration type="starfighter" />
              </div>

              <div className="mx-auto max-w-sm space-y-2">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF3E7] px-3 py-1 text-[11px] font-semibold text-[#315434]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>已按康复科建议移除「低头屈曲」动作</span>
                </div>
                <h1 className="text-2xl font-bold text-[#2B2A27]">星际护颈战机（人脸体感）</h1>
                <p className="text-sm text-[#625F58] leading-relaxed">
                  前置摄像头实时识别人脸与头部姿态，轻松完成 6 关无低头护颈活动。
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2 text-xs text-[#4C4943]">
                {['1.温和仰头', '2.左侧屈', '3.右侧屈', '4.缓和左旋', '5.缓和右旋', '6.抱头对抗'].map((tag) => (
                  <span key={tag} className="rounded-xl bg-[#F2EFE5] px-3 py-1 font-medium">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setIframeActive(true)}
                  className="btn-ink w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-medium cursor-pointer"
                >
                  <Play className="h-4 w-4" strokeWidth={1.9} />
                  <span>立即启动人脸体感</span>
                </button>

                <a
                  href={STARFIGHTER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-apricot w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 py-3.5 text-sm font-semibold"
                >
                  <ExternalLink className="h-4 w-4" strokeWidth={1.8} />
                  <span>新窗口全屏畅玩</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="bg-[#080C18]">
              <iframe
                key={reloadNonce}
                src={STARFIGHTER_URL}
                title="颈享安康 · 星际护颈战机（6关无低头版）"
                allow="camera; microphone; autoplay; fullscreen; accelerometer; gyroscope"
                allowFullScreen
                className={`w-full border-0 transition-all duration-300 ${
                  expanded ? 'h-[82vh] min-h-[680px]' : 'h-[70vh] min-h-[540px]'
                }`}
              />
            </div>
          )}

          {/* Post-Game Duration & Discomfort Feedback Footer */}
          <div className="border-t border-[#ECE7DC] bg-[#FAF9F4] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            {feedbackSaved ? (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#315434]">
                <CheckCircle2 className="h-4 w-4 text-[#6F9E68]" />
                <span>已记录本次训练时长与体验反馈！</span>
              </div>
            ) : (
              <span className="text-xs text-[#625F58]">
                练完后记一下时长和哪里不适，自动累计打卡进度
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowFeedback(true)}
              className="btn-mineral px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              {feedbackSaved ? '再记一次反馈' : '练完记录时长与体感'}
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
