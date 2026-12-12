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
    <div className="space-y-5 pb-10">
      <div className="rounded-3xl border-2 border-[#E6B2B2] bg-white p-6 sm:p-8 shadow-[0_12px_32px_rgba(184,59,59,0.08)]">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FCEAEA] text-[#B83B3B]">
            <AlertOctagon className="h-6.5 w-6.5" />
          </div>
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FCEAEA] px-3 py-1 text-xs font-bold text-[#A22929]">
              <ShieldAlert className="h-3.5 w-3.5" />
              安全前置拦截 · 暂不启动游戏训练
            </span>
            <h1 className="mt-2.5 text-xl sm:text-2xl font-bold text-[#2A1919] leading-snug">
              您的情况建议优先线下就诊，小程序暂不启动游戏训练
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#5F4E4E]">
              红旗征象提示可能存在需要医生面对面排查的神经受压、脊髓受累或外伤性问题。在未经康复科或骨科医生评估前，居家自主颈部训练存在风险，因此系统未为您开启常规 NDI 分层与训练模块。
            </p>
          </div>
        </div>

        {/* Triggered Items */}
        {triggeredList.length > 0 && (
          <div className="mt-5 rounded-2xl border border-[#F0D3D3] bg-[#FDF6F6] p-4">
            <div className="text-xs font-bold text-[#9C2B2B] mb-2">本次触发安全拦截的条目：</div>
            <ul className="space-y-1.5 text-sm text-[#4F2D2D]">
              {triggeredList.map((item) => (
                <li key={item.key} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B83B3B]" />
                  <span>{item.question}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Clinic Referral Card */}
        <div className="mt-5 rounded-2xl border border-[#D8E5DF] bg-[#F5FAF7] p-5 space-y-3">
          <div className="flex items-center gap-2 text-base font-bold text-[#1D4E3D]">
            <Building2 className="h-5 w-5 text-[#2C6E58]" />
            <span>线下就诊指引</span>
          </div>

          <div className="space-y-2 text-sm text-[#32423C]">
            <div className="font-semibold text-[#1B2B25]">
              {CLINIC_REFERRAL_INFO.hospitalName} · {CLINIC_REFERRAL_INFO.departments}
            </div>
            <div className="flex items-start gap-2 text-xs sm:text-sm text-[#4D5D57]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2C6E58]" />
              <span>{CLINIC_REFERRAL_INFO.address}</span>
            </div>
            <div className="flex items-start gap-2 text-xs sm:text-sm text-[#4D5D57]">
              <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2C6E58]" />
              <span>{CLINIC_REFERRAL_INFO.globalNote}</span>
            </div>
          </div>

          <div className="rounded-xl bg-white/85 border border-[#DCE8E2] p-3.5 text-xs leading-relaxed text-[#4C5C56] space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-[#1F4E3D]">
              <HeartPulse className="h-4 w-4 text-[#2C6E58]" />
              <span>就诊前的居家保护建议</span>
            </div>
            <p>• 避免低头久看手机、避免大力按摩扳颈、避免自行拉伸或甩头。</p>
            <p>• 若麻木无力迅速加重、大小便异常或剧烈头晕，请立即前往医院急诊。</p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onEditIntake}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#D5D0C6] bg-white px-5 py-3 text-sm font-semibold text-[#3C4A45] hover:bg-[#F7F5F0] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>我误选了选项，返回核对筛查</span>
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#2C6E58] px-5 py-3 text-sm font-semibold text-white hover:bg-[#235947] cursor-pointer"
          >
            <span>返回首页</span>
          </button>
        </div>
      </div>

      <p className="px-2 text-xs text-[#6B7873] leading-relaxed">{CLINIC_REFERRAL_INFO.disclaimer}</p>
    </div>
  );
};
