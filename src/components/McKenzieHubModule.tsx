import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Building2,
  ClipboardCheck,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { CLINIC_REFERRAL_INFO, RED_FLAG_QUESTIONS } from '../data/ndiScale';
import {
  NDIAssessmentResult,
  TrainingSessionRecord,
  UserProfile,
} from '../types/clinical';
import { hasAnyRedFlag, NDI_LEVEL_GUIDANCE } from '../utils/scoring';
import { McKenzieMapView } from './McKenzieMapView';

interface McKenzieHubModuleProps {
  profile: UserProfile;
  latestNDI: NDIAssessmentResult | null;
  onSessionSaved: (record: TrainingSessionRecord) => void;
  onGoNDI: () => void;
  onGoHistory: () => void;
  onGoHome: () => void;
  onFlagDiscomfort: () => void;
}

export const McKenzieHubModule: React.FC<McKenzieHubModuleProps> = ({
  profile,
  latestNDI,
  onSessionSaved,
  onGoNDI,
  onGoHistory,
  onGoHome,
  onFlagDiscomfort,
}) => {
  const redFlagActive = hasAnyRedFlag(profile);
  const severeNDILocked = Boolean(
    latestNDI && !NDI_LEVEL_GUIDANCE[latestNDI.level].canStartMcKenzie
  );

  // If user has mild/moderate NDI, already cleared! Otherwise show quick 5s safety check once.
  const [quickConfirmed, setQuickConfirmed] = useState<boolean>(
    Boolean(latestNDI && !severeNDILocked && !redFlagActive)
  );

  return (
    <div className="space-y-5 pb-12">
      {/* Gothic Header */}
      <div className="gothic-card overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] items-center">
          <div className="h-36 sm:h-full overflow-hidden border-b-2 sm:border-b-0 sm:border-r-2 border-[#3E3429]">
            <img
              src="./art/card-mckenzie-ward.jpg"
              alt="麦肯基坐位护颈序列"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-4 sm:p-5 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#4CA08C]/45 bg-[#1B2B26] px-2.5 py-0.5 text-[11px] font-bold text-[#88D8C4]">
              <Activity className="h-3.5 w-3.5" />
              <span>一期坐位临床序列 · 克制游戏化</span>
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#F5EAD2]">
              麦肯基颈部回缩 — 伸展 — 旋转序列地图
            </h1>
            <p className="text-xs leading-relaxed text-[#B9AC95]">
              不拼速度、不拼幅度，按“头部回缩 → 颈部伸展 → 中立放松 → 左右旋转 → 侧屈(可选)”依次点亮，把暗影黑手温柔请出颈椎！
            </p>
          </div>
        </div>
      </div>

      {/* Aged Parchment Clinical Panel */}
      <div className="parchment-sheet p-4 sm:p-6">
        {redFlagActive || severeNDILocked ? (
          <div className="rounded-2xl border-2 border-[#E4B3B3] bg-[#FDF4F4] p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F9DFDF] text-[#A12727]">
                <Lock className="h-5.5 w-5.5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#3D1D1D]">
                  已为您安全暂停麦肯基自主训练
                </h2>
                <p className="mt-1 text-sm text-[#664141] leading-relaxed">
                  {redFlagActive
                    ? '您此前勾选了颈椎红旗征象，为避免居家活动带来风险，系统已暂停训练入口。'
                    : `您最近的 NDI 评估为 ${latestNDI?.percentage}%（${latestNDI?.levelLabel}），建议优先线下就诊评估后再决定是否居家训练。`}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#D8E5DF] bg-white p-4 text-xs sm:text-sm text-[#32433D] space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-[#1D5340]">
                <Building2 className="h-4 w-4 text-[#2C6E58]" />
                <span>
                  {CLINIC_REFERRAL_INFO.hospitalName} · {CLINIC_REFERRAL_INFO.departments}
                </span>
              </div>
              <p className="text-[#54635E]">{CLINIC_REFERRAL_INFO.address}</p>
              <p className="text-[#54635E]">{CLINIC_REFERRAL_INFO.globalNote}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onGoNDI}
                className="btn-ward inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-bold cursor-pointer"
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>前往 NDI 模块重新核对/评估</span>
              </button>
            </div>
          </div>
        ) : !quickConfirmed ? (
          <div className="space-y-5 py-2">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF2F2] border border-[#EABABA] text-[#B83B3B]">
                <AlertOctagon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#1E1915]">
                  开始麦肯基训练前 · 5 秒安全确认
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#564D43]">
                  您尚未做过 NDI 评估（也可随时去独立评估页打分）。进入序列前请先确认您当前<strong>不存在</strong>以下任何一项：
                </p>
              </div>
            </div>

            <ul className="space-y-2 rounded-2xl border border-[#DFC9B5] bg-white/80 p-4 text-sm text-[#3A2F27]">
              {RED_FLAG_QUESTIONS.map((q, idx) => (
                <li key={q.key} className="flex items-start gap-2">
                  <span className="font-bold text-[#B83B3B]">{idx + 1}.</span>
                  <span>{q.question}</span>
                </li>
              ))}
              <li className="flex items-start gap-2">
                <span className="font-bold text-[#B83B3B]">4.</span>
                <span>当前存在难以忍受的剧烈颈痛或明显头晕</span>
              </li>
            </ul>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setQuickConfirmed(true)}
                className="btn-ward inline-flex flex-1 items-center justify-center gap-2 px-5 py-3.5 text-sm sm:text-base font-bold cursor-pointer"
              >
                <ShieldCheck className="h-4.5 w-4.5" />
                <span>确认均无上述情况 · 解锁麦肯基序列地图</span>
              </button>
              <button
                type="button"
                onClick={onFlagDiscomfort}
                className="inline-flex items-center justify-center rounded-2xl border border-[#E5B8B8] bg-[#FDF2F2] px-4 py-3 text-xs sm:text-sm font-bold text-[#A12727] hover:bg-[#FCE6E6] cursor-pointer"
              >
                我有上述情况
              </button>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={onGoNDI}
                className="text-xs font-semibold text-[#235D49] underline underline-offset-4 hover:text-[#184434] cursor-pointer"
              >
                想先测颈椎受损指数？点此去做独立 NDI 评估 →
              </button>
            </div>
          </div>
        ) : (
          <McKenzieMapView
            onBackToResult={latestNDI ? onGoNDI : onGoHome}
            onSessionSaved={onSessionSaved}
            onOpenHistory={onGoHistory}
          />
        )}
      </div>
    </div>
  );
};
