import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  ExternalLink,
  Lock,
  Maximize2,
  Minimize2,
  Play,
  RefreshCw,
  Rocket,
} from 'lucide-react';
import {
  NDIAssessmentResult,
  UserProfile,
} from '../types/clinical';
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
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#B9DCF2] bg-white px-3.5 py-1.5 text-xs sm:text-sm font-bold text-[#1E3A5F] hover:bg-[#E8F5FD] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>返回康复主页</span>
        </button>

        <a
          href={STARFIGHTER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#FB923C] bg-[#FFF7ED] px-3.5 py-1.5 text-xs font-extrabold text-[#C2410C] hover:bg-[#FFEDD5]"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>新窗口全屏畅玩（手机前置摄像头推荐）</span>
        </a>
      </div>

      {/* Header Banner */}
      <div className="sketch-card overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] items-center bg-gradient-to-r from-[#EBF7FE] via-white to-[#FFF7EE]">
          <div className="h-40 sm:h-full overflow-hidden border-b-2 sm:border-b-0 sm:border-r-2 border-[#1E3A5F]">
            <img
              src="./art/card-starfighter-blue.jpg"
              alt="日常颈椎活动游戏：星际护颈战机"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-4 sm:p-5 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFEDD5] border border-[#FDBA74] px-2.5 py-0.5 text-[11px] font-bold text-[#C2410C]">
                <Rocket className="h-3.5 w-3.5" />
                <span>小游戏 01 · 日常颈椎活动游戏</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-[11px] font-bold text-[#0369A1]">
                <Camera className="h-3 w-3" />
                <span>颈动—屏动 · 支持前置摄像头体感 / 触控试玩</span>
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#153152]">
              颈享安康 · 星际护颈战机（7 关护颈冒险）
            </h1>
            <p className="text-xs leading-relaxed text-[#4E6984]">
              专为办公/学习久坐间隙设计，单次 1—3 分钟，通过温和的颈部各方向活动实现“颈动—屏动”，60 秒内即可获得即时胜任感反馈。
            </p>
          </div>
        </div>
      </div>

      {isSafetyLocked ? (
        <div className="sketch-card p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#B91C1C]">
              <Lock className="h-5.5 w-5.5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#451212]">
                已为您安全锁定日常互动游戏
              </h2>
              <p className="mt-1 text-sm text-[#6E2C2C]">
                您当前评估处于中重度分层（NDI ≥ 25分）或存在红旗征象，暂不启动游戏干预，请优先前往广医五院康复科/骨科线下评估。
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoNDI}
            className="btn-sky px-5 py-2.5 text-sm font-extrabold cursor-pointer"
          >
            返回 NDI 评估查看线下就诊指引
          </button>
        </div>
      ) : (
        <section className="sketch-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#CBE3F4] bg-[#F2FAFF] px-4 py-2.5 text-xs text-[#23486B]">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#EA580C]" />
              <span>
                安全边界提示：请保持动作轻缓、在无痛范围内活动，严禁快速猛甩脖子；如出现头晕或疼痛加重请立即停止。
              </span>
            </div>
            {iframeActive && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setReloadNonce((n) => n + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#B7D8EE] bg-white px-2.5 py-1 text-[11px] font-bold text-[#1E3A5F] hover:bg-[#E0F2FE] cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>重载</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded((e) => !e)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#B7D8EE] bg-white px-2.5 py-1 text-[11px] font-bold text-[#1E3A5F] hover:bg-[#E0F2FE] cursor-pointer"
                >
                  {expanded ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
                  <span>{expanded ? '标准高度' : '加高窗口'}</span>
                </button>
              </div>
            )}
          </div>

          {!iframeActive ? (
            <div className="p-6 sm:p-10 text-center space-y-5 bg-gradient-to-b from-white to-[#F0F9FF]">
              <div className="mx-auto max-w-md space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#EA580C]">
                  DAILY MOBILITY GAME · 1—3 MIN
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#153152]">
                  启动「星际护颈战机」
                </h2>
                <p className="text-xs sm:text-sm text-[#4F6A85] leading-relaxed">
                  可直接在当前页内加载游玩（已开放前置摄像头体感权限，无摄像头亦可点击游戏内触控模拟试玩），手机端也可一键新窗口全屏启动。
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2 text-[11px] font-bold text-[#0369A1]">
                {['1. 低头', '2. 仰头', '3. 左侧屈', '4. 右侧屈', '5. 左旋', '6. 右旋', '7. 抱头对抗'].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-3 py-1"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIframeActive(true)}
                  className="btn-orange inline-flex w-full sm:w-auto items-center justify-center gap-2 px-7 py-3.5 text-base font-extrabold cursor-pointer"
                >
                  <Play className="h-4.5 w-4.5 fill-current" />
                  <span>在当前网页内启动游戏</span>
                </button>

                <a
                  href={STARFIGHTER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sky inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-3.5 text-sm font-extrabold"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>新窗口全屏畅玩 ↗</span>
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
