import React from 'react';
import {
  Building2,
  ChevronLeft,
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
    <div className="space-y-5 pb-12 animate-fade-up">
      <div className="relative flex items-center justify-center py-1">
        <button
          type="button"
          onClick={onGoHome}
          aria-label="返回首页"
          className="btn-back-circle absolute left-0 cursor-pointer"
        >
          <ChevronLeft className="h-4.5 w-4.5" strokeWidth={1.9} />
        </button>

        <span className="text-[16px] font-semibold text-[#2B2A27]">坐位护颈操（麦肯基）</span>

        <span className="absolute right-0 hidden sm:inline-block rounded-xl bg-[#E8F1F5] px-3 py-1 text-xs font-semibold text-[#23495E]">
          临床 5 步序列
        </span>
      </div>

      <div className="paper-card p-5 sm:p-6">
        {redFlagActive || severeNDILocked ? (
          <div className="space-y-5 py-2">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBF0EE] text-[#C85C54]">
                <Lock className="h-4.5 w-4.5" strokeWidth={1.8} />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#2B2A27]">已为您暂缓麦肯基自主训练</h2>
                <p className="mt-1 text-sm text-[#625F58] leading-relaxed">
                  {redFlagActive
                    ? '您此前勾选了颈椎红旗征象，建议优先前往线下医院专科评估。'
                    : `您当前 NDI 标准分为 ${latestNDI?.equivalentScore50} 分（中重度 ≥25分），暂不启动自主游戏训练。`}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F2EFE5] p-4 text-xs text-[#4C4943] space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-[#3C6E8A]">
                <Building2 className="h-4 w-4" strokeWidth={1.7} />
                <span>
                  {CLINIC_REFERRAL_INFO.hospitalName} · {CLINIC_REFERRAL_INFO.departments}
                </span>
              </div>
              <p className="text-[#7D786F]">{CLINIC_REFERRAL_INFO.address}</p>
            </div>

            <button
              type="button"
              onClick={onGoNDI}
              className="btn-ink px-5 py-3 text-sm font-medium cursor-pointer"
            >
              返回随访评估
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
