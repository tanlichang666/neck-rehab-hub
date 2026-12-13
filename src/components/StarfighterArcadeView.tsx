import React, { useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ExternalLink,
  Lock,
  Maximize2,
  Minimize2,
  Play,
  RefreshCw,
} from 'lucide-react';
import { NDIAssessmentResult, UserProfile } from '../types/clinical';
import { hasAnyRedFlag, NDI_LEVEL_GUIDANCE } from '../utils/scoring';
import { GameSpotIllustration } from './EditorialIllustrations';

const STARFIGHTER_URL = 'https://tanlichang666.github.io/neck-starfighter/?v=3';

interface StarfighterArcadeViewProps {
  profile: UserProfile;
  latestNDI: NDIAssessmentResult | null;
  onGoNDI: () => void;
  onGoHome: () => void;
}

export const StarfighterArcadeView: React.FC<StarfighterArcadeViewProps> = ({
  profile,
  latestNDI,
  onGoNDI,
  onGoHome,
}) => {
  const [iframeActive, setIframeActive] = useState<boolean>(false);
  const [expanded, setExpanded] = useState<boolean>(false);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  const isSafetyLocked =
    hasAnyRedFlag(profile) ||
    Boolean(latestNDI && !NDI_LEVEL_GUIDANCE[latestNDI.level].canStartDailyGame);

  return (
    <div className="space-y-5 pb-12 animate-fade-up">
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
          <span>新窗口全屏打开（手机推荐）</span>
        </a>
      </div>

      {isSafetyLocked ? (
        <div className="paper-oat p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBF0EE] text-[#C85C54]">
              <Lock className="h-4.5 w-4.5" strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#2B2A27]">已为您暂缓互动小游戏</h2>
              <p className="mt-1 text-sm text-[#625F58]">
                您当前评估处于中重度或存在红旗征象，请优先前往广医五院康复科/骨科线下评估。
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
      ) : (
        <section className="paper-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE7DC] bg-[#F2EFE5] px-5 py-3 text-xs text-[#625F58]">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#D47847]" strokeWidth={1.8} />
              <span>温和提醒：动作缓慢、在无痛范围内进行，如出现头晕或不适请立即停止。</span>
            </div>
            {iframeActive && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setReloadNonce((n) => n + 1)}
                  className="btn-paper inline-flex items-center gap-1 px-2.5 py-1 text-[11px] cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" strokeWidth={1.8} />
                  <span>重载</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded((e) => !e)}
                  className="btn-paper inline-flex items-center gap-1 px-2.5 py-1 text-[11px] cursor-pointer"
                >
                  {expanded ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
                  <span>{expanded ? '标准高度' : '加高窗口'}</span>
                </button>
              </div>
            )}
          </div>

          {!iframeActive ? (
            <div className="p-8 sm:p-10 text-center space-y-6 bg-white">
              <div className="flex justify-center">
                <GameSpotIllustration type="starfighter" />
              </div>

              <div className="mx-auto max-w-sm space-y-2">
                <div className="text-xs font-medium tracking-widest text-[#3C6E8A]">
                  日常颈椎微活动 · 1—3 分钟
                </div>
                <h1 className="text-2xl font-bold text-[#2B2A27]">星际护颈战机</h1>
                <p className="text-sm text-[#625F58] leading-relaxed">
                  支持在当前页直接加载游玩（开放摄像头体感或触控试玩），手机端也可一键全屏打开。
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2 text-xs text-[#4C4943]">
                {['低头', '仰头', '左侧屈', '右侧屈', '左旋', '右旋', '抱头对抗'].map((tag) => (
                  <span key={tag} className="rounded-xl bg-[#F2EFE5] px-3 py-1 font-medium">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIframeActive(true)}
                  className="btn-ink w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-medium cursor-pointer"
                >
                  <Play className="h-4 w-4" strokeWidth={1.9} />
                  <span>在当前页启动游戏</span>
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
                title="颈享安康 · 星际护颈战机"
                allow="camera; microphone; autoplay; fullscreen; accelerometer; gyroscope"
                allowFullScreen
                className={`w-full border-0 transition-all duration-300 ${
                  expanded ? 'h-[82vh] min-h-[680px]' : 'h-[72vh] min-h-[560px]'
                }`}
              />
            </div>
          )}
        </section>
      )}
    </div>
  );
};
