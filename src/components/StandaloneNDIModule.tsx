import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  ClipboardCheck,
  History,
  Rocket,
  ShieldCheck,
} from 'lucide-react';
import {
  NDIAssessmentResult,
  UserProfile,
} from '../types/clinical';
import { hasAnyRedFlag } from '../utils/scoring';
import { IntakeForm } from './IntakeForm';
import { NDIQuiz } from './NDIQuiz';
import { NDIResultView } from './NDIResultView';
import { RedFlagBlockView } from './RedFlagBlockView';

interface StandaloneNDIModuleProps {
  profile: UserProfile;
  latestNDI: NDIAssessmentResult | null;
  ndiCount: number;
  onUpdateProfile: (p: UserProfile) => void;
  onCompleteNDI: (result: NDIAssessmentResult) => void;
  onGoMcKenzie: () => void;
  onGoStarfighter: () => void;
  onOpenHistory: () => void;
}

type NDISubStep = 'intro' | 'intake' | 'red_flag' | 'quiz' | 'result';

/**
 * 单独拎出来的 NDI 颈椎功能障碍指数评估模块
 * 羊皮纸古卷包装，保持临床原版十题、红旗前置拦截与四段式分层报告高可读性
 */
export const StandaloneNDIModule: React.FC<StandaloneNDIModuleProps> = ({
  profile,
  latestNDI,
  ndiCount,
  onUpdateProfile,
  onCompleteNDI,
  onGoMcKenzie,
  onGoStarfighter,
  onOpenHistory,
}) => {
  const [step, setStep] = useState<NDISubStep>(() => {
    if (hasAnyRedFlag(profile)) return 'red_flag';
    if (latestNDI) return 'result';
    return 'intro';
  });

  const handlePassIntake = (nextProfile: UserProfile) => {
    onUpdateProfile(nextProfile);
    setStep('quiz');
  };

  const handleRedFlag = (nextProfile: UserProfile) => {
    onUpdateProfile(nextProfile);
    setStep('red_flag');
  };

  const handleQuizFinished = (result: NDIAssessmentResult) => {
    onCompleteNDI(result);
    setStep('result');
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Gothic Section Header Banner */}
      <div className="gothic-card overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] items-center">
          <div className="h-36 sm:h-full overflow-hidden border-b-2 sm:border-b-0 sm:border-r-2 border-[#3E3429]">
            <img
              src="./art/card-ndi-scroll.jpg"
              alt="NDI 评估羊皮卷"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-4 sm:p-5 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E39B3E]/40 bg-[#2A221A] px-2.5 py-0.5 text-[11px] font-bold text-[#F0BE73]">
              <ClipboardCheck className="h-3.5 w-3.5" />
              <span>独立临床量表模块 · NDI（Neck Disability Index）</span>
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#F5EAD2]">
              颈椎功能障碍指数（NDI）独立评估卷轴
            </h1>
            <p className="text-xs leading-relaxed text-[#B9AC95]">
              严格保留原版中文 10 题与 0—5 分选项文案，内置 3 题红旗征象前置拦截、驾驶项“不适用”动态分母算法与四段式临床分层报告。
            </p>
          </div>
        </div>
      </div>

      {/* Aged Parchment Container for Crisp Clinical Readability */}
      <div className="parchment-sheet p-4 sm:p-6">
        {step === 'intro' && (
          <div className="space-y-5 py-2">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2C6E58]/12 px-3 py-1 text-xs font-bold text-[#215946]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>预计用时 3—5 分钟 · 零注册免登录</span>
              </div>
              <h2 className="text-xl font-extrabold text-[#1E1915]">
                准备好给颈椎做一次“体检打分”了吗？
              </h2>
              <p className="text-sm leading-relaxed text-[#4E453B]">
                评估共分两步：① 先完成 <strong>3 项红旗征象安全快筛</strong>（基本生活习惯选填）；② 再按此刻真实感受填写 <strong>10 道 NDI 原版单选题</strong>（若不开车，第 9 题可选“不适用”）。系统会自动计算您的颈椎功能受损指数，并匹配对应的麦肯基训练或星际战机方向。
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-2xl border border-[#D4C3A3] bg-white/75 p-3.5">
                <div className="font-bold text-[#215946]">0%—20% · 轻度</div>
                <p className="mt-1 text-[#5A5045]">主推星际护颈战机等日常活动游戏，麦肯基作为预防可选。</p>
              </div>
              <div className="rounded-2xl border border-[#D4C3A3] bg-white/75 p-3.5">
                <div className="font-bold text-[#9A5B1A]">21%—40% · 中度</div>
                <p className="mt-1 text-[#5A5045]">推荐规律进行麦肯基临床序列训练，搭配温和久坐间断活动。</p>
              </div>
              <div className="rounded-2xl border border-[#D4C3A3] bg-white/75 p-3.5">
                <div className="font-bold text-[#A12727]">41%—100% · 重度及以上</div>
                <p className="mt-1 text-[#5A5045]">安全锁定自主训练，优先提供广医五院康复科/骨科线下就医指引。</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={() => setStep('intake')}
                className="btn-ward inline-flex flex-1 items-center justify-center gap-2 px-6 py-3.5 text-base font-bold cursor-pointer"
              >
                <span>开始 NDI 评估</span>
                <ArrowRight className="h-4.5 w-4.5" />
              </button>

              {ndiCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenHistory}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[#3E3328] bg-[#FAF4E6] px-5 py-3.5 text-sm font-bold text-[#2B231C] hover:bg-white cursor-pointer"
                >
                  <History className="h-4 w-4" />
                  <span>历史评估记录（{ndiCount}）</span>
                </button>
              )}
            </div>
          </div>
        )}

        {step === 'intake' && (
          <IntakeForm
            initialProfile={profile}
            onBack={() => setStep(latestNDI ? 'result' : 'intro')}
            onPassToNDI={handlePassIntake}
            onRedFlagTriggered={handleRedFlag}
          />
        )}

        {step === 'red_flag' && (
          <RedFlagBlockView
            profile={profile}
            onEditIntake={() => setStep('intake')}
            onGoHome={() => setStep('intro')}
          />
        )}

        {step === 'quiz' && (
          <NDIQuiz
            profile={profile}
            onBackToIntake={() => setStep('intake')}
            onComplete={handleQuizFinished}
          />
        )}

        {step === 'result' && latestNDI && (
          <div className="space-y-4">
            <NDIResultView
              result={latestNDI}
              profile={profile}
              onStartMcKenzie={onGoMcKenzie}
              onStartDailyGame={onGoStarfighter}
              onRetakeAssessment={() => setStep('intake')}
              onOpenHistory={onOpenHistory}
            />
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1 text-xs text-[#594E41]">
              <span className="inline-flex items-center gap-1">
                <Activity className="h-3.5 w-3.5 text-[#2C6E58]" />
                轻/中度用户可随时从顶部导航切换「麦肯基序列」或「星际护颈战机」
              </span>
              <span className="inline-flex items-center gap-1">
                <Rocket className="h-3.5 w-3.5 text-[#C98643]" />
                评估数据仅保存在本地浏览器
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
