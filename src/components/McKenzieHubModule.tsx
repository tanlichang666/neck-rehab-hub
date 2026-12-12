import React from 'react';
import {
  Activity,
  ArrowLeft,
  Building2,
  ClipboardCheck,
  Lock,
} from 'lucide-react';
import { CLINIC_REFERRAL_INFO } from '../data/ndiScale';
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
  onGoHome: () => void;
}

export const McKenzieHubModule: React.FC<McKenzieHubModuleProps> = ({
  profile,
  latestNDI,
  onSessionSaved,
  onGoNDI,
  onGoHome,
}) => {
  const redFlagActive = hasAnyRedFlag(profile);
  const severeNDILocked = Boolean(
    latestNDI && !NDI_LEVEL_GUIDANCE[latestNDI.level].canStartMcKenzie
  );

  return (
    <div className="space-y-5 pb-12">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#B9DCF2] bg-white px-3.5 py-1.5 text-xs sm:text-sm font-bold text-[#1E3A5F] hover:bg-[#E8F5FD] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>返回康复主页</span>
        </button>

        <span className="rounded-full border border-[#7DD3FC] bg-[#E0F2FE] px-3 py-1 text-xs font-bold text-[#0369A1]">
          小游戏 02 · 麦肯基坐位临床序列
        </span>
      </div>

      <div className="sketch-card overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] items-center bg-gradient-to-r from-[#EBF7FE] via-white to-[#FFF7EE]">
          <div className="h-36 sm:h-full overflow-hidden border-b-2 sm:border-b-0 sm:border-r-2 border-[#1E3A5F]">
            <img
              src="./art/hero-relief-blue.jpg"
              alt="麦肯基坐位临床序列训练"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-4 sm:p-5 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-[11px] font-bold text-[#0369A1]">
              <Activity className="h-3.5 w-3.5" />
              <span>结构化临床序列 · 序列解锁与完成度可视化</span>
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#153152]">
              麦肯基颈部回缩 — 伸展 — 旋转训练地图
            </h1>
            <p className="text-xs leading-relaxed text-[#4E6984]">
              有意克制“闯关打怪”刺激，强调动作顺序与保持质量：慢、小幅度、无痛、不屏气，每次完成记录 VAS 0—10 疼痛自评。
            </p>
          </div>
        </div>
      </div>

      <div className="sketch-card p-4 sm:p-6">
        {redFlagActive || severeNDILocked ? (
          <div className="rounded-2xl border-2 border-[#FCA5A5] bg-[#FEF2F2] p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#B91C1C]">
                <Lock className="h-5.5 w-5.5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#451212]">
                  已为您安全暂停麦肯基自主训练
                </h2>
                <p className="mt-1 text-sm text-[#6E2C2C] leading-relaxed">
                  {redFlagActive
                    ? '您勾选了颈椎红旗征象，系统已暂停自主游戏干预，建议优先前往线下医院专科评估。'
                    : `您当前 NDI 标准分为 ${latestNDI?.equivalentScore50} 分（中重度 ≥25分），暂不启动自主游戏干预。`}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#BAE6FD] bg-white p-4 text-xs sm:text-sm text-[#1E3A5F] space-y-1">
              <div className="flex items-center gap-1.5 font-extrabold text-[#0369A1]">
                <Building2 className="h-4 w-4 text-[#0284C7]" />
                <span>
                  {CLINIC_REFERRAL_INFO.hospitalName} · {CLINIC_REFERRAL_INFO.departments}
                </span>
              </div>
              <p className="text-[#4E6984]">{CLINIC_REFERRAL_INFO.address}</p>
            </div>

            <button
              type="button"
              onClick={onGoNDI}
              className="btn-sky inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-extrabold cursor-pointer"
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>返回 NDI 随访评估</span>
            </button>
          </div>
        ) : (
          <McKenzieMapView
            onBackToResult={onGoHome}
            onSessionSaved={onSessionSaved}
            onOpenHistory={onGoNDI}
          />
        )}
      </div>
    </div>
  );
};
