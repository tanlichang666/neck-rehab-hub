import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PatientAccount } from '../types/clinical';
import { SplashWelcomeIllustration } from './EditorialIllustrations';

interface AppSplashWelcomeProps {
  existingAccounts: PatientAccount[];
  elderMode: boolean;
  onToggleElderMode: () => void;
  onEnterAndTest: (accountKey: string, displayName: string, goStraightToHome: boolean) => void;
}

export const AppSplashWelcome: React.FC<AppSplashWelcomeProps> = ({
  existingAccounts,
  elderMode,
  onToggleElderMode,
  onEnterAndTest,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [consent, setConsent] = useState(true);
  const [err, setErr] = useState('');

  const handleStart = (goHomeDirectly: boolean) => {
    if (!consent) {
      setErr('请先勾选下方的知情同意说明');
      return;
    }
    const clean = nameInput.trim() || `护颈用户${Math.floor(100 + Math.random() * 900)}`;
    setErr('');
    onEnterAndTest(clean, clean, goHomeDirectly);
  };

  return (
    <div className="min-h-[calc(100vh-48px)] flex flex-col justify-between px-7 py-9 sm:px-8 animate-fade-up">
      {/* Editorial Brand Header */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.14em] text-[#3C6E8A] font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D47847]" />
            <span>广医五院康复宣教协同</span>
          </div>

          <button
            type="button"
            onClick={onToggleElderMode}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
              elderMode
                ? 'bg-[#3C6E8A] text-[#FAF9F4]'
                : 'border border-[#DDD7CA] bg-white text-[#4C4943] hover:bg-[#F2EFE5]'
            }`}
          >
            {elderMode ? '大字模式 ✓' : '长辈大字'}
          </button>
        </div>

        <h1 className="font-brand text-[34px] font-extrabold tracking-tight text-[#2B2A27] leading-none italic">
          颈享安康
        </h1>

        <p className="text-[17px] text-[#5B5851] leading-relaxed">
          动动脖子，放松一下
        </p>
      </div>

      {/* Zero-Latency Inline Editorial SVG Illustration */}
      <div className="my-5 flex justify-center">
        <SplashWelcomeIllustration />
      </div>

      {/* Minimalist Onboarding Entry */}
      <div className="space-y-4">
        {existingAccounts.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pb-0.5">
            <span className="text-xs text-[#989389]">快捷进入</span>
            {existingAccounts.slice(0, 3).map((acc) => (
              <button
                key={acc.accountKey}
                type="button"
                onClick={() => onEnterAndTest(acc.accountKey, acc.displayName, true)}
                className="rounded-xl bg-[#F2EFE5] px-3 py-1 text-xs font-medium text-[#3D3B36] hover:bg-[#E8E3D5] transition cursor-pointer"
              >
                {acc.displayName}
              </button>
            ))}
          </div>
        )}

        <input
          type="text"
          maxLength={18}
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          placeholder="输入称呼或手机号后 4 位（用于随访记录）"
          className="w-full rounded-[16px] border border-[#E6E1D5] bg-white px-4 py-3.5 text-[15px] text-[#2B2A27] placeholder:text-[#ABA59B] focus:border-[#3C6E8A] focus:outline-none transition"
        />

        <label className="flex items-start gap-2.5 px-0.5 text-xs text-[#7D786F] leading-relaxed cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#3C6E8A]"
          />
          <span>
            已知晓本应用仅作自我管理建议，不做临床诊断；记录仅存于本机。
          </span>
        </label>

        {err && <div className="text-xs font-medium text-[#C85C54]">{err}</div>}

        <button
          type="button"
          onClick={() => handleStart(false)}
          className="btn-ink w-full py-4 px-6 text-[16px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>开始 1 分钟颈椎安全测试</span>
          <ArrowRight className="h-4.5 w-4.5" strokeWidth={1.8} />
        </button>

        <div className="pt-0.5 text-center">
          <button
            type="button"
            onClick={() => handleStart(true)}
            className="text-[13px] text-[#989389] hover:text-[#2B2A27] transition cursor-pointer"
          >
            先看看首页
          </button>
        </div>
      </div>
    </div>
  );
};
