import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Flame,
  Hand,
  Rocket,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { CLINIC_REFERRAL_INFO } from '../data/ndiScale';
import { NDIAssessmentResult, TrainingSessionRecord } from '../types/clinical';
import { MaterialItem } from '../types/materials';
import { calmAudio } from '../utils/sound';
import { ShadowHandsOverlay, SurvivalDial } from './ShadowHandsStage';

export type HubSection = 'home' | 'ndi' | 'mckenzie' | 'starfighter' | 'materials' | 'history';

interface GothicHomeViewProps {
  latestNDI: NDIAssessmentResult | null;
  trainingHistory: TrainingSessionRecord[];
  materials: MaterialItem[];
  onNavigate: (section: HubSection) => void;
}

const WITTY_WARNINGS = [
  '深夜低头刷屏？小心暗影黑手悄悄搭上你的第七颈椎！',
  '颈椎发出“咔吧”抗议：理智值正在下降，速来营火边收下巴！',
  '拒绝暴力“米字操”！科学评估 + 慢节拍麦肯基，把黑手温柔请回树林。',
];

export const GothicHomeView: React.FC<GothicHomeViewProps> = ({
  latestNDI,
  trainingHistory,
  materials,
  onNavigate,
}) => {
  const [banished, setBanished] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);

  const completedTrainings = trainingHistory.filter((t) => !t.stoppedEarlyForDiscomfort).length;
  const neckDurability = banished ? 92 : Math.min(86, 38 + completedTrainings * 12);
  const sanityVal = banished ? 96 : latestNDI ? Math.max(25, 100 - Math.round(latestNDI.percentage)) : 48;
  const campfireWarmth = Math.min(100, 35 + completedTrainings * 18 + (latestNDI ? 20 : 0) + (banished ? 15 : 0));

  const handleToggleShadowHands = () => {
    const next = !banished;
    setBanished(next);
    setQuoteIdx((i) => (i + 1) % WITTY_WARNINGS.length);
    if (next) {
      calmAudio.playNodeComplete();
    } else {
      calmAudio.playPhaseStart();
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* ================= HERO STAGE: DON'T STARVE DARK FAIRYTALE ================= */}
      <section className="gothic-card relative overflow-hidden">
        <ShadowHandsOverlay banished={banished} />

        {/* Full-bleed Art Backdrop with Crossfade to Banished Ward Art */}
        <div className="relative aspect-[16/9] sm:aspect-[21/10] w-full overflow-hidden border-b-2 border-[#3E3429] bg-[#0F0C0A]">
          <img
            src="./art/hero-shadow-neck.jpg"
            alt="暗黑童话风：深夜低头看电脑被暗影黑手搭住脖子的颈椎不适小人"
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${
              banished ? 'opacity-20 scale-105 blur-[2px]' : 'opacity-95 scale-100'
            }`}
          />
          <img
            src="./art/card-mckenzie-ward.jpg"
            alt="端正坐直收下巴后金色护颈光环惊退暗影黑手"
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${
              banished ? 'opacity-95 scale-100' : 'opacity-0 scale-95'
            }`}
          />

          {/* Moody Bottom Vignette for Crisp Overlay Text */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14110F] via-[#14110F]/45 to-transparent" />

          {/* Floating Speech Bubble */}
          <div className="absolute right-3 top-3 sm:right-5 sm:top-5 z-20 max-w-[260px] sm:max-w-xs">
            <div className="rounded-2xl border-2 border-[#2A221B] bg-[#F5EAD2]/95 px-3.5 py-2 text-xs font-bold text-[#1E1915] shadow-[3px_4px_0_rgba(0,0,0,0.6)]">
              {banished
                ? '🔥 “嘶——！这家伙居然坐直微收下巴了，暗影黑手无从下手，快撤！”'
                : '👁️ “桀桀桀…你已经低头 45 分钟了，第七颈椎归我啦！”'}
            </div>
          </div>

          {/* Bottom Hero Title & Witty Copy */}
          <div className="absolute inset-x-0 bottom-0 z-20 p-5 sm:p-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E39B3E]/50 bg-[#1B1612]/90 px-3 py-1 text-xs font-bold text-[#F0BE73]">
              <Flame className="h-3.5 w-3.5 text-[#E39B3E] animate-lantern" />
              <span>颈享安康 · 暗黑童话护颈生存指南</span>
            </div>

            <h1 className="mt-2.5 text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F7EDD8] drop-shadow-[0_3px_10px_rgba(0,0,0,0.85)]">
              别让暗影黑手掐住你的脖子
            </h1>
            <p className="mt-2 max-w-2xl text-xs sm:text-sm leading-relaxed text-[#DDD0B6] drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
              {WITTY_WARNINGS[quoteIdx]} 本站整合<strong className="text-[#F4C47C]">独立 NDI 临床量表评估</strong>、
              <strong className="text-[#7DD3BE]">麦肯基慢节拍序列训练</strong>、
              <strong className="text-[#F4C47C]">星际护颈战机体感游戏</strong>与
              <strong className="text-[#EFE3C8]">课题资料典籍馆</strong>，免登录打开即用。
            </p>
          </div>
        </div>

        {/* Interactive Survival HUD + Banish Shadow Hands Button */}
        <div className="relative z-20 p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SurvivalDial
              label="颈椎耐久度"
              value={neckDurability}
              icon="🦴"
              color={banished ? '#4CA08C' : '#E39B3E'}
              subtitle={banished ? '下巴微收 · 轴线端正' : '疑似低头驼背 · 急需舒展'}
            />
            <SurvivalDial
              label="理智值 SAN"
              value={sanityVal}
              icon="🧠"
              color={sanityVal >= 60 ? '#4CA08C' : '#C94A4A'}
              subtitle={latestNDI ? `上次 NDI：${latestNDI.percentage}% (${latestNDI.levelLabel})` : '尚未做过 NDI 评估'}
            />
            <SurvivalDial
              label="营火暖意"
              value={campfireWarmth}
              icon="🔥"
              color="#E39B3E"
              subtitle={`已累计完成 ${completedTrainings} 次护颈练习`}
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={handleToggleShadowHands}
              className="btn-lantern inline-flex flex-1 items-center justify-center gap-2 px-5 py-3 text-sm sm:text-base font-extrabold cursor-pointer"
            >
              <Hand className="h-4.5 w-4.5" />
              <span>
                {banished
                  ? '恢复低头姿势（看看暗影黑手怎么摸回来）'
                  : '✋ 立刻坐直微收下巴 · 赶跑暗影黑手！'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('ndi')}
              className="btn-ward inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold cursor-pointer"
            >
              <ClipboardCheck className="h-4.5 w-4.5" />
              <span>去做独立 NDI 颈椎评估</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ================= 4 ILLUSTRATED PORTAL CARDS ================= */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-2 px-1">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-[#E39B3E]">
              CHAPTERS · 四大核心板块
            </div>
            <h2 className="mt-0.5 text-xl sm:text-2xl font-extrabold text-[#F5EAD2]">
              选择今晚的护颈生存任务
            </h2>
          </div>
          <span className="hidden sm:inline text-xs text-[#9C8F79]">
            临床评估 · 科学训练 · 趣味体感 · 课题典籍
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Card 1: Standalone NDI */}
          <article className="gothic-card group overflow-hidden flex flex-col">
            <div className="relative h-48 overflow-hidden border-b-2 border-[#3E3429]">
              <img
                src="./art/card-ndi-scroll.jpg"
                alt="NDI 颈椎功能障碍指数独立评估问卷"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-full border border-[#2B2219] bg-[#F3E8D0] px-3 py-1 text-xs font-extrabold text-[#1E1915] shadow-sm">
                01 · 独立评估量表
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#F5EAD2] flex items-center gap-2">
                  <ClipboardCheck className="h-5 w-5 text-[#E39B3E]" />
                  <span>NDI 颈椎功能障碍评估（独立问卷）</span>
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#BFB29B]">
                  单独拎出的标准临床评估：3 项红旗征象前置拦截 + 原版 NDI 10 题（驾驶支持“不适用”、动态分母计分）+ 五档分层结果与训练方向处方。
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('ndi')}
                className="btn-lantern inline-flex w-full items-center justify-center gap-2 py-2.5 text-sm font-extrabold cursor-pointer"
              >
                <span>进入 NDI 独立问卷</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>

          {/* Card 2: McKenzie Sequence */}
          <article className="gothic-card group overflow-hidden flex flex-col">
            <div className="relative h-48 overflow-hidden border-b-2 border-[#3E3429]">
              <img
                src="./art/card-mckenzie-ward.jpg"
                alt="麦肯基坐位临床序列训练"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-full border border-[#122923] bg-[#3B8472] px-3 py-1 text-xs font-extrabold text-[#F6EFE0] shadow-sm">
                02 · 慢节拍临床序列
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#F5EAD2] flex items-center gap-2">
                  <Activity className="h-5 w-5 text-[#4CA08C]" />
                  <span>麦肯基坐位临床序列小游戏</span>
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#BFB29B]">
                  有意克制游戏化，拒绝甩头拼速度：按“头部回缩 → 颈部伸展 → 中立放松 → 左右旋转 → 温和侧屈(可选)”依次点亮，配动作动画、节拍保持与 VAS 疼痛自评。
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('mckenzie')}
                className="btn-ward inline-flex w-full items-center justify-center gap-2 py-2.5 text-sm font-extrabold cursor-pointer"
              >
                <span>进入麦肯基序列地图</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>

          {/* Card 3: Neck Starfighter */}
          <article className="gothic-card group overflow-hidden flex flex-col">
            <div className="relative h-48 overflow-hidden border-b-2 border-[#3E3429]">
              <img
                src="./art/card-starfighter-gothic.jpg"
                alt="星际护颈战机体感小游戏"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-full border border-[#2B2219] bg-[#E39B3E] px-3 py-1 text-xs font-extrabold text-[#1B140D] shadow-sm">
                03 · 前置摄像头体感
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#F5EAD2] flex items-center gap-2">
                  <Rocket className="h-5 w-5 text-[#E39B3E]" />
                  <span>星际护颈战机（日常互动小游戏）</span>
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#BFB29B]">
                  无缝整合课题组前期制作的 7 关体感护颈战机！前置摄像头追踪头部温和活动打怪升级（亦支持无摄像头触控试玩），适合轻度与久坐日常舒展。
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('starfighter')}
                className="btn-lantern inline-flex w-full items-center justify-center gap-2 py-2.5 text-sm font-extrabold cursor-pointer"
              >
                <span>登机起飞 · 游玩星际战机</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>

          {/* Card 4: Materials & PPT Library */}
          <article className="gothic-card group overflow-hidden flex flex-col">
            <div className="relative h-48 overflow-hidden border-b-2 border-[#3E3429]">
              <img
                src="./art/card-archive-desk.jpg"
                alt="课题资料与 PPT 典籍馆"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-full border border-[#2B2219] bg-[#2C241D]/95 px-3 py-1 text-xs font-extrabold text-[#F3E8D0] shadow-sm">
                04 · 实时更新典籍库（{materials.length} 份）
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#F5EAD2] flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-[#D8B480]" />
                  <span>课题资料与 PPT 展示典籍馆</span>
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#BFB29B]">
                  集中展示大创课题答辩 PPT、临床量表参考、海报画册、文献手册与宣讲视频。团队通过专用上传后台发布后，此处自动呈现供评委与访客预览下载。
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('materials')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#594B3B] bg-[#29221B] py-2.5 text-sm font-bold text-[#F3E8D0] transition hover:border-[#E39B3E] hover:text-[#F6C87E] cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[#E39B3E]" />
                <span>查阅课题 PPT 与资料库</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* ================= CLINICAL SAFETY FOOTNOTE ================= */}
      <section className="rounded-2xl border-2 border-[#3D3328] bg-[#1B1714]/90 p-5 text-xs leading-relaxed text-[#B2A48E] space-y-2">
        <div className="flex items-center gap-2 text-sm font-bold text-[#F0C886]">
          <ShieldAlert className="h-4.5 w-4.5 text-[#E39B3E]" />
          <span>画风虽幽默，临床绝不儿戏</span>
        </div>
        <p>{CLINIC_REFERRAL_INFO.disclaimer}</p>
        <p className="text-[#8E816D]">
          离线/线下就医参考：{CLINIC_REFERRAL_INFO.hospitalName} {CLINIC_REFERRAL_INFO.departments}（
          {CLINIC_REFERRAL_INFO.address}）；{CLINIC_REFERRAL_INFO.globalNote}
        </p>
      </section>
    </div>
  );
};
