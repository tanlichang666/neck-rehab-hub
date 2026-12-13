import React from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  Building2,
  Globe2,
  HeartPulse,
  MapPin,
  ShieldAlert,
} from 'lucide-react';
import { CLINIC_REFERRAL_INFO, RED_FLAG_QUESTIONS } from '../data/ndiScale';
import { UserProfile } from '../types/clinical';

interface RedFlagBlockViewProps {
  profile: UserProfile;
  onEditIntake: () => void;
  onGoHome: () => void;
}

export const RedFlagBlockView: React.FC<RedFlagBlockViewProps> = ({
  profile,
  onEditIntake,
  onGoHome,
}) => {
  const triggeredList = RED_FLAG_QUESTIONS.filter((q) => profile.redFlags[q.key] === true);

  return (
    <div className="space-y-5 pb-10 animate-fade-up">
      <div className="rounded-[26px] border border-[#EACBC6] bg-white p-6 sm:p-8 shadow-[0_12px_32px_rgba(200,92,84,0.06)] space-y-5">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FBF0EE] text-[#C85C54]">
            <AlertOctagon className="h-6 w-6" strokeWidth={1.8} />
          </div>
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF0EE] px-3 py-1 text-xs font-semibold text-[#963B35]">
              <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.8} />
              安全前置拦截 · 暂不启动游戏训练
            </span>
            <h1 className="mt-2.5 text-xl sm:text-2xl font-bold text-[#2B2A27] leading-snug">
              您的情况建议优先线下就诊，暂不启动自主游戏训练
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#625F58]">
              红旗征象提示可能存在需要医生面对面排查的神经受压、脊髓受累或外伤性问题。在未经康复科或骨科医生评估前，居家自主颈部训练存在风险，因此系统未为您开启常规 NDI 分层与训练模块。
            </p>
          </div>
        </div>

        {/* Triggered Items */}
        {triggeredList.length > 0 && (
          <div className="rounded-2xl border border-[#F0DCDA] bg-[#FBF0EE]/60 p-4">
            <div className="text-xs font-semibold text-[#963B35] mb-2">本次触发安全拦截的条目：</div>
            <ul className="space-y-1.5 text-sm text-[#4A2522]">
              {triggeredList.map((item) => (
                <li key={item.key} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C85C54]" />
                  <span>{item.question}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Clinic Referral Card */}
        <div className="rounded-2xl bg-[#F2EFE5] p-5 space-y-3">
          <div className="flex items-center gap-2 text-base font-bold text-[#23495E]">
            <Building2 className="h-5 w-5 text-[#3C6E8A]" strokeWidth={1.8} />
            <span>线下就诊指引</span>
          </div>

          <div className="space-y-2 text-sm text-[#3F3D38]">
            <div className="font-semibold text-[#2B2A27]">
              {CLINIC_REFERRAL_INFO.hospitalName} · {CLINIC_REFERRAL_INFO.departments}
            </div>
            <div className="flex items-start gap-2 text-xs sm:text-sm text-[#625F58]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#3C6E8A]" strokeWidth={1.7} />
              <span>{CLINIC_REFERRAL_INFO.address}</span>
            </div>
            <div className="flex items-start gap-2 text-xs sm:text-sm text-[#625F58]">
              <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3C6E8A]" strokeWidth={1.7} />
              <span>{CLINIC_REFERRAL_INFO.globalNote}</span>
            </div>
          </div>

          <div className="rounded-xl bg-white p-3.5 text-xs leading-relaxed text-[#55524B] space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-[#23495E]">
              <HeartPulse className="h-4 w-4 text-[#D47847]" strokeWidth={1.8} />
              <span>就诊前的居家保护建议</span>
            </div>
            <p>· 避免低头久看手机、避免大力按摩扳颈、避免自行拉伸或甩头。</p>
            <p>· 若麻木无力迅速加重、大小便异常或剧烈头晕，请立即前往医院急诊。</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="button"
            onClick={onEditIntake}
            className="btn-paper inline-flex flex-1 items-center justify-center gap-2 px-5 py-3 text-sm font-medium cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
            <span>我误选了选项，返回核对</span>
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="btn-ink inline-flex flex-1 items-center justify-center gap-2 px-5 py-3 text-sm font-medium cursor-pointer"
          >
            <span>返回首页浏览五院科普</span>
          </button>
        </div>
      </div>

      <p className="px-2 text-xs text-[#8E897F] leading-relaxed">{CLINIC_REFERRAL_INFO.disclaimer}</p>
    </div>
  );
};
