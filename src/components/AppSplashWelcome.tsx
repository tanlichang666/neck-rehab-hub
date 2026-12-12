import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PatientAccount } from '../types/clinical';

interface AppSplashWelcomeProps {
  existingAccounts: PatientAccount[];
  onEnterAndTest: (accountKey: string, displayName: string, goStraightToHome: boolean) => void;
}

export const AppSplashWelcome: React.FC<AppSplashWelcomeProps> = ({
  existingAccounts,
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
    <div className="min-h-[calc(100vh-24px)] flex flex-col justify-between px-7 py-10 sm:px-9">
      {/* Quiet Editorial Header */}
      <div className="space-y-3 pt-2">
        <div className="text-xs tracking-[0.16em] text-[#8E867B]">
          广医五院康复宣教协同
        </div>

        <h1 className="font-editorial text-[34px] font-semibold tracking-wider text-[#2F2C28] leading-tight">
          颈享安康
        </h1>

        <p className="text-[15px] text-[#7A746B] leading-relaxed">
          动动脖子，放松一下
        </p>
      </div>

      {/* Seamless Floating Watercolor Illustration (No heavy box!) */}
      <div className="my-6 flex justify-center">
        <img
          src="./art/ins-home-relief.jpg"
          alt="颈享安康极简插画"
          className="w-full max-w-[300px] h-auto object-contain mix-blend-multiply"
        />
      </div>

      {/* Gentle Minimalist Input & Soft Actions */}
      <div className="space-y-4">
        {existingAccounts.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pb-1">
            <span className="text-xs text-[#9C958A]">快捷登录</span>
            {existingAccounts.slice(0, 3).map((acc) => (
              <button
                key={acc.accountKey}
                type="button"
                onClick={() => onEnterAndTest(acc.accountKey, acc.displayName, true)}
                className="rounded-xl bg-[#F3EFE6] px-3 py-1 text-xs font-medium text-[#524D45] hover:bg-[#EAE3D5] transition cursor-pointer"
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
          placeholder="输入称呼或手机号后 4 位（用于记录随访）"
          className="w-full rounded-2xl border border-[#E6DFD3] bg-white px-4 py-3.5 text-[15px] text-[#33302C] placeholder:text-[#B3ACA1] focus:border-[#9EC1D1] focus:outline-none transition"
        />

        <label className="flex items-start gap-2.5 px-0.5 text-xs text-[#8D867B] leading-relaxed cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#528296]"
          />
          <span>
            已知晓本应用仅提供自我管理建议与动作引导，不做临床诊断；记录以去标识化方式保存于本机。
          </span>
        </label>

        {err && <div className="text-xs text-[#B35454]">{err}</div>}

        <button
          type="button"
          onClick={() => handleStart(false)}
          className="btn-soft-blue w-full py-3.5 px-6 text-[15px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>开始颈椎状态测试</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
        </button>

        <div className="pt-1 text-center">
          <button
            type="button"
            onClick={() => handleStart(true)}
            className="text-xs text-[#9E978C] hover:text-[#4E4942] transition cursor-pointer"
          >
            先进入首页看看
          </button>
        </div>
      </div>
    </div>
  );
};
