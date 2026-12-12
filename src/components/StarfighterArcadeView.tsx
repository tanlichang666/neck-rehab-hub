import React, { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  ExternalLink,
  Lock,
  Maximize2,
  Minimize2,
  Play,
  RefreshCw,
  Rocket,
  Wind,
} from 'lucide-react';
import {
  NDIAssessmentResult,
  TrainingSessionRecord,
  UserProfile,
} from '../types/clinical';
import { hasAnyRedFlag, NDI_LEVEL_GUIDANCE } from '../utils/scoring';
import { DailyMobilityGame } from './DailyMobilityGame';

const STARFIGHTER_URL = 'https://tanlichang666.github.io/neck-starfighter/?v=3';

interface StarfighterArcadeViewProps {
  profile: UserProfile;
  latestNDI: NDIAssessmentResult | null;
  onSessionSaved: (record: TrainingSessionRecord) => void;
  onGoNDI: () => void;
  onGoHistory: () => void;
}

export const StarfighterArcadeView: React.FC<StarfighterArcadeViewProps> = ({
  profile,
  latestNDI,
  onSessionSaved,
  onGoNDI,
  onGoHistory,
}) => {
  const [subMode, setSubMode] = useState<'starfighter' | 'desk_breeze'>('starfighter');
  const [iframeActive, setIframeActive] = useState<boolean>(false);
  const [expanded, setExpanded] = useState<boolean>(false);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  const isSafetyLocked =
    hasAnyRedFlag(profile) ||
    Boolean(latestNDI && !NDI_LEVEL_GUIDANCE[latestNDI.level].canStartDailyGame);

  return (
    <div className="space-y-5 pb-12">
      {/* Gothic Header Banner */}
      <div className="gothic-card overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] items-center">
          <div className="h-40 sm:h-full overflow-hidden border-b-2 sm:border-b-0 sm:border-r-2 border-[#3E3429]">
            <img
              src="./art/card-starfighter-gothic.jpg"
              alt="星际护颈战机暗黑童话插画"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-4 sm:p-5 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E39B3E]/50 bg-[#2C2217] px-2.5 py-0.5 text-[11px] font-bold text-[#F3C070]">
                <Rocket className="h-3.5 w-3.5" />
                <span>趣味日常护颈游戏 · 团队原创作品整合</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#1C2A26] px-2.5 py-0.5 text-[11px] font-semibold text-[#7FD3BF]">
                <Camera className="h-3 w-3" />
                <span>支持前置摄像头体感 / 触控试玩</span>
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#F5EAD2]">
              颈享安康 · 星际护颈战机（7 关护颈冒险）
            </h1>
            <p className="text-xs leading-relaxed text-[#BFB29B]">
              驾驶你的护颈战机穿越低头、仰头、左侧屈、右侧屈、左旋、右旋与抱头对抗 7 大关卡，用温和的颈部活动击退怪兽、升级战机！
            </p>
          </div>
        </div>
      </div>

      {/* Mode Switcher: Starfighter vs 2-min Desk Breeze */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-2xl border-2 border-[#453A2D] bg-[#1C1814] p-1">
          <button
            type="button"
            onClick={() => setSubMode('starfighter')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
              subMode === 'starfighter'
                ? 'bg-[#E39B3E] text-[#1A130C] shadow-xs'
                : 'text-[#C2B59E] hover:text-[#F5EAD2]'
            }`}
          >
            <Rocket className="h-4 w-4" />
            <span>星际护颈战机（原版整合）</span>
          </button>
          <button
            type="button"
            onClick={() => setSubMode('desk_breeze')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
              subMode === 'desk_breeze'
                ? 'bg-[#3C8674] text-[#F6EFE0] shadow-xs'
                : 'text-[#C2B59E] hover:text-[#F5EAD2]'
            }`}
          >
            <Wind className="h-4 w-4" />
            <span>工位 2 分钟微放松（免镜头）</span>
          </button>
        </div>

        <a
          href={STARFIGHTER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#564838] bg-[#241E19] px-3.5 py-2 text-xs font-bold text-[#F0C886] hover:border-[#E39B3E] transition"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>新窗口全屏打开战机（手机推荐）</span>
        </a>
      </div>

      {/* Safety Lock if Severe NDI or Red Flag */}
      {isSafetyLocked ? (
        <div className="parchment-sheet p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F9DFDF] text-[#A12727]">
              <Lock className="h-5.5 w-5.5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#3D1D1D]">
                当前已安全锁定日常体感游戏入口
              </h2>
              <p className="mt-1 text-sm text-[#664141] leading-relaxed">
                根据您最近的红旗筛查或 NDI 分级（重度及以上），暂不建议游玩颈部互动游戏，请优先前往康复医学科或骨科线下评估。
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoNDI}
            className="btn-ward px-5 py-2.5 text-sm font-bold cursor-pointer"
          >
            返回 NDI 评估查看就诊指引
          </button>
        </div>
      ) : subMode === 'desk_breeze' ? (
        <div className="parchment-sheet p-4 sm:p-6">
          <DailyMobilityGame
            onBackToResult={onGoNDI}
            onSessionSaved={onSessionSaved}
            onOpenHistory={onGoHistory}
          />
        </div>
      ) : (
        /* ================= STARFIGHTER EMBEDDED ARCADE CABINET ================= */
        <section className="gothic-card overflow-hidden">
          {/* Clinical Safety Ribbon */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3A3127] bg-[#221B15] px-4 py-2.5 text-xs text-[#DFC8A0]">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#E39B3E]" />
              <span>
                护颈提醒：适合轻度/日常预防活动；游戏中请保持动作缓慢、在无痛范围内进行，若头晕或疼痛加重请立即停止。
              </span>
            </div>
            {iframeActive && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setReloadNonce((n) => n + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#4D4133] bg-[#2B231C] px-2.5 py-1 text-[11px] font-semibold text-[#EFE3C8] hover:border-[#E39B3E] cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>重载</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded((e) => !e)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#4D4133] bg-[#2B231C] px-2.5 py-1 text-[11px] font-semibold text-[#EFE3C8] hover:border-[#E39B3E] cursor-pointer"
                >
                  {expanded ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
                  <span>{expanded ? '标准高度' : '加高窗口'}</span>
                </button>
              </div>
            )}
          </div>

          {!iframeActive ? (
            /* Launch Pad */
            <div className="relative p-6 sm:p-10 text-center space-y-5 bg-gradient-to-b from-[#171310] to-[#110E0C]">
              <div className="mx-auto max-w-md space-y-2">
                <div className="text-xs font-bold uppercase tracking-widest text-[#E39B3E]">
                  READY FOR LAUNCH · 7-STAGE ARCADE
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#F5EAD2]">
                  启动「星际护颈战机」
                </h2>
                <p className="text-xs sm:text-sm text-[#B8AB94] leading-relaxed">
                  支持在本页面内直接加载游玩（已开放摄像头体感权限），也可点击右侧按钮在新窗口全屏启动，获得最佳手机竖屏体感体验。
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2 text-[11px] text-[#D7C8AE]">
                {['1. 低头俯冲', '2. 仰头巡航', '3. 左侧屈', '4. 右侧屈', '5. 左旋', '6. 右旋', '7. 抱头对抗 BOSS'].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#463B2E] bg-[#231D18] px-3 py-1 font-semibold"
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
                  className="btn-lantern inline-flex w-full sm:w-auto items-center justify-center gap-2 px-7 py-3.5 text-base font-extrabold cursor-pointer"
                >
                  <Play className="h-4.5 w-4.5 fill-current" />
                  <span>在当前网页内启动游戏</span>
                </button>

                <a
                  href={STARFIGHTER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ward inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>新窗口全屏畅玩 ↗</span>
                </a>
              </div>
            </div>
          ) : (
            /* Live Embedded Iframe */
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
