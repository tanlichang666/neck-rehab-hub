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
    <div className="space-y-5 pb-12">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-1.5 text-sm text-[#7A746B] hover:text-[#33302C] cursor-pointer"
        >
          <ChevronLeft className="h-4.5 w-4.5" strokeWidth={1.7} />
          <span>返回首页</span>
        </button>

        <span className="rounded-xl bg-[#DCEBF2] px-3 py-1 text-xs font-medium text-[#2F5B6D]">
          麦肯基坐位临床序列
        </span>
      </div>

      <div className="cream-card p-5 sm:p-6">
        {redFlagActive || severeNDILocked ? (
          <div className="space-y-5 py-2">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F7E6E6] text-[#9C4444]">
                <Lock className="h-4.5 w-4.5" strokeWidth={1.7} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#33302C]">已为您暂缓麦肯基自主训练</h2>
                <p className="mt-1 text-sm text-[#7A746B] leading-relaxed">
                  {redFlagActive
                    ? '您此前勾选了颈椎红旗征象，建议优先前往线下医院专科评估。'
                    : `您当前 NDI 标准分为 ${latestNDI?.equivalentScore50} 分（中重度 ≥25分），暂不启动自主游戏训练。`}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F4F0E7] p-4 text-xs text-[#59534B] space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-[#2F5B6D]">
                <Building2 className="h-4 w-4" strokeWidth={1.6} />
                <span>
                  {CLINIC_REFERRAL_INFO.hospitalName} · {CLINIC_REFERRAL_INFO.departments}
                </span>
              </div>
              <p className="text-[#857E73]">{CLINIC_REFERRAL_INFO.address}</p>
            </div>

            <button
              type="button"
              onClick={onGoNDI}
              className="btn-soft-blue px-5 py-3 text-sm font-semibold cursor-pointer"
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
