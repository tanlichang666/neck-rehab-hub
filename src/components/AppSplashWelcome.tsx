import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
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
    <div className="min-h-[calc(100vh-24px)] flex flex-col justify-between px-5 py-7 sm:px-7">
      {/* Top Identity */}
      <div className="space-y-3 text-center pt-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E0F2FE] px-3.5 py-1 text-xs font-bold text-[#0369A1]">
          <span>广医五院康复宣教协同</span>
        </div>

        <h1 className="font-display-art text-4xl font-bold tracking-wide">
          <span className="brand-orange-grad">颈</span>
          <span className="brand-blue-grad">享安康</span>
        </h1>

        <p className="text-base font-semibold text-[#3C5875]">
          欢迎进入颈享安康 · 动动脖子，放松一下
        </p>
      </div>

      {/* Center Minimalist Illustration */}
      <div className="my-5 space-y-4">
        <div className="mx-auto overflow-hidden rounded-3xl border-2 border-[#C6E3F6] bg-white shadow-[0_12px_32px_rgba(14,116,179,0.09)]">
          <img
            src="./art/hero-relief-blue.jpg"
            alt="颈享安康科学护颈插画"
            className="w-full h-52 object-cover"
          />
        </div>

        {/* 3 Super Short Elder-Friendly Highlights */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-[#F0F9FF] py-3 px-2">
            <div className="text-lg">📋</div>
            <div className="mt-1 text-xs font-bold text-[#153152]">测颈椎状态</div>
          </div>
          <div className="rounded-2xl bg-[#FFF7ED] py-3 px-2">
            <div className="text-lg">🎮</div>
            <div className="mt-1 text-xs font-bold text-[#153152]">玩护颈游戏</div>
          </div>
          <div className="rounded-2xl bg-[#F0F9FF] py-3 px-2">
            <div className="text-lg">🏅</div>
            <div className="mt-1 text-xs font-bold text-[#153152]">打卡领勋章</div>
          </div>
        </div>
      </div>

      {/* Simple Login & Primary CTA */}
      <div className="space-y-3.5">
        {existingAccounts.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-[#647E99]">老用户快捷进入：</span>
            {existingAccounts.slice(0, 3).map((acc) => (
              <button
                key={acc.accountKey}
                type="button"
                onClick={() => onEnterAndTest(acc.accountKey, acc.displayName, true)}
                className="rounded-full border border-[#7DD3FC] bg-[#F0F9FF] px-3 py-1 text-xs font-bold text-[#0369A1] hover:bg-[#E0F2FE] cursor-pointer"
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
          placeholder="输入您的称呼或手机号后4位（用于保存打卡）"
          className="w-full rounded-2xl border-2 border-[#CBE4F5] bg-white px-4 py-3.5 text-base text-[#153152] placeholder:text-[#8BA3B9] focus:border-[#0284C7] focus:outline-none"
        />

        <label className="flex items-start gap-2 px-1 text-xs text-[#546E88] leading-relaxed cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#0284C7]"
          />
          <span>
            我知晓本应用提供<strong>自我管理建议</strong>与动作引导，不做临床诊断；记录以去标识化编号存本地。
          </span>
        </label>

        {err && (
          <div className="text-center text-xs font-bold text-[#DC2626]">{err}</div>
        )}

        <button
          type="button"
          onClick={() => handleStart(false)}
          className="w-full rounded-full bg-[#153152] py-4 px-6 text-base font-extrabold text-white shadow-[0_8px_20px_rgba(21,49,82,0.22)] hover:bg-[#1E436E] active:scale-[0.99] transition inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <CheckCircle2 className="h-5 w-5 text-[#38BDF8]" />
          <span>开始测试我的颈椎状态</span>
          <ArrowRight className="h-5 w-5" />
        </button>

        <div className="flex items-center justify-between pt-1 px-1">
          <span className="inline-flex items-center gap-1 text-[11px] text-[#7D94AB]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0284C7]" />
            <span>广医五院康复科参考框架</span>
          </span>
          <button
            type="button"
            onClick={() => handleStart(true)}
            className="text-xs font-semibold text-[#647E99] hover:text-[#0284C7] cursor-pointer"
          >
            先逛逛首页 &gt;
          </button>
        </div>
      </div>
    </div>
  );
};
