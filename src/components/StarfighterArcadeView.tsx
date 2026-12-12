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
    <div className="space-y-5 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-1.5 text-sm text-[#7A746B] hover:text-[#33302C] cursor-pointer"
        >
          <ChevronLeft className="h-4.5 w-4.5" strokeWidth={1.7} />
          <span>返回首页</span>
        </button>

        <a
          href={STARFIGHTER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-soft-butter inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium"
        >
          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.7} />
          <span>新窗口全屏打开（手机推荐）</span>
        </a>
      </div>

      {isSafetyLocked ? (
        <div className="cream-card p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F7E6E6] text-[#9C4444]">
              <Lock className="h-4.5 w-4.5" strokeWidth={1.7} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#33302C]">已为您暂缓互动小游戏</h2>
              <p className="mt-1 text-sm text-[#7A746B]">
                您当前评估处于中重度或存在红旗征象，请优先前往广医五院康复科/骨科线下评估。
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoNDI}
            className="btn-soft-blue px-5 py-2.5 text-sm font-semibold cursor-pointer"
          >
            查看评估与就诊指引
          </button>
        </div>
      ) : (
        <section className="cream-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE0] bg-[#FAF8F4] px-5 py-3 text-xs text-[#7A746B]">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#B48A52]" strokeWidth={1.7} />
              <span>温和提醒：动作缓慢、在无痛范围内进行，如出现头晕或不适请立即停止。</span>
            </div>
            {iframeActive && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setReloadNonce((n) => n + 1)}
                  className="btn-soft-ghost inline-flex items-center gap-1 px-2.5 py-1 text-[11px] cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" strokeWidth={1.7} />
                  <span>重载</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded((e) => !e)}
                  className="btn-soft-ghost inline-flex items-center gap-1 px-2.5 py-1 text-[11px] cursor-pointer"
                >
                  {expanded ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
                  <span>{expanded ? '标准高度' : '加高窗口'}</span>
                </button>
              </div>
            )}
          </div>

          {!iframeActive ? (
            <div className="p-8 sm:p-10 text-center space-y-6 bg-white">
              <div className="mx-auto max-w-sm space-y-2">
                <div className="text-xs tracking-widest text-[#9C958A]">日常颈椎活动 · 1—3 分钟</div>
                <h1 className="font-editorial text-2xl font-semibold text-[#2F2C28]">
                  星际护颈战机
                </h1>
                <p className="text-sm text-[#7A746B] leading-relaxed">
                  支持在当前页直接加载游玩（开放摄像头体感或触控试玩），手机端也可一键全屏打开。
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2 text-xs text-[#6B655C]">
                {['低头', '仰头', '左侧屈', '右侧屈', '左旋', '右旋', '抱头对抗'].map((tag) => (
                  <span key={tag} className="rounded-xl bg-[#F4F0E7] px-3 py-1">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIframeActive(true)}
                  className="btn-soft-blue w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold cursor-pointer"
                >
                  <Play className="h-4 w-4" strokeWidth={1.8} />
                  <span>在当前页启动游戏</span>
                </button>

                <a
                  href={STARFIGHTER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-soft-butter w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 py-3.5 text-sm font-semibold"
                >
                  <ExternalLink className="h-4 w-4" strokeWidth={1.7} />
                  <span>新窗口全屏畅玩</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="bg-[#050816]">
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
