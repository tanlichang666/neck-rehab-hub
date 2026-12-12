import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { CLINIC_REFERRAL_INFO } from '../data/ndiScale';
import { PatientAccount } from '../types/clinical';

interface PatientLoginViewProps {
  existingAccounts: PatientAccount[];
  onLogin: (accountKey: string, displayName: string, consentAccepted: boolean) => void;
}

export const PatientLoginView: React.FC<PatientLoginViewProps> = ({
  existingAccounts,
  onLogin,
}) => {
  const [accountKey, setAccountKey] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [consent, setConsent] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountKey.trim()) {
      setError('请输入您的手机号后 4 位、学号或专属代号，用于保存长期随访档案。');
      return;
    }
    if (!consent) {
      setError('首次登录建档请先阅读并勾选《知情同意与去标识化数据说明》。');
      return;
    }
    setError('');
    onLogin(accountKey.trim(), displayName.trim() || accountKey.trim(), true);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      {/* Main Hero + Login Split Card */}
      <section className="sketch-card overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Illustrated Visual Panel */}
          <div className="relative lg:col-span-6 bg-gradient-to-br from-[#E2F3FD] via-[#F2F9FF] to-[#FFF4E8] p-6 sm:p-7 flex flex-col justify-between border-b-2 lg:border-b-0 lg:border-r-2 border-[#1E3A5F]">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#7DD3FC] bg-white/90 px-3 py-1 text-xs font-bold text-[#0369A1]">
                <Building2 className="h-3.5 w-3.5 text-[#0284C7]" />
                <span>广医五院康复医学科参考框架 · 颈椎分层自我管理</span>
              </div>

              <h1 className="font-display-art text-3xl sm:text-4xl font-bold leading-tight">
                <span className="brand-orange-grad">颈</span>
                <span className="brand-blue-grad">享安康</span>
              </h1>
              <p className="text-xs sm:text-sm font-medium leading-relaxed text-[#385270]">
                告别久坐颈肩“紧绷小怪手”！通过<strong>问卷评估 → 自我管理分层匹配 → 双模式康复小游戏 → 广医五院康复宣教 → 1/3/6月 NDI 长期随访</strong>，形成边界清晰的科学护颈闭环。
              </p>
            </div>

            <div className="my-4 overflow-hidden rounded-2xl border-2 border-[#1E3A5F] bg-white shadow-[3px_4px_0_rgba(30,58,95,0.16)]">
              <img
                src="./art/hero-stiff-blue.jpg"
                alt="手绘漫画风格：久坐低头颈部酸胀不适示意"
                className="w-full h-48 sm:h-52 object-cover"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold text-[#1E3A5F]">
              <div className="rounded-xl border border-[#BAE6FD] bg-white/85 py-2 px-1.5">
                <div className="text-[#0284C7] text-xs">Step 1</div>
                <div className="mt-0.5">评估分层</div>
              </div>
              <div className="rounded-xl border border-[#FDBA74] bg-white/85 py-2 px-1.5">
                <div className="text-[#EA580C] text-xs">Step 2</div>
                <div className="mt-0.5">匹配小游戏</div>
              </div>
              <div className="rounded-xl border border-[#BAE6FD] bg-white/85 py-2 px-1.5">
                <div className="text-[#0284C7] text-xs">Step 3</div>
                <div className="mt-0.5">1·3·6月随访</div>
              </div>
            </div>
          </div>

          {/* Right Login & Informed Consent Panel */}
          <div className="lg:col-span-6 p-6 sm:p-8 bg-white flex flex-col justify-center space-y-5">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EA580C]">
                <UserPlus className="h-4 w-4" />
                <span>患者 / 受试者建档登录</span>
              </div>
              <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-[#153152]">
                登录进入您的个人护颈档案
              </h2>
              <p className="mt-1 text-xs text-[#5A718B] leading-relaxed">
                登录后系统将先引导您完成颈部不适与基线 NDI 评估，为您自动匹配康复方案、推荐小游戏并追踪 1/3/6 个月随访改善曲线。
              </p>
            </div>

            {/* Returning Local Accounts Quick Login */}
            {existingAccounts.length > 0 && (
              <div className="rounded-2xl border border-[#BAE6FD] bg-[#F2FAFF] p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0369A1]">
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>本机已有档案（点击一键继续）：</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {existingAccounts.slice(0, 4).map((acc) => (
                    <button
                      key={acc.accountKey}
                      type="button"
                      onClick={() => onLogin(acc.accountKey, acc.displayName, true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#7DD3FC] bg-white px-3 py-1.5 text-xs font-bold text-[#0C4A6E] hover:border-[#0284C7] hover:bg-[#E0F2FE] transition cursor-pointer"
                    >
                      <span>{acc.displayName}</span>
                      <span className="text-[10px] font-medium text-[#64748B] tabular-nums">
                        ({acc.participantId})
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="login-key" className="text-xs font-bold text-[#1E3A5F]">
                  登录识别码（手机号后 4 位 / 学号 / 个人代号）<span className="text-[#EA580C]">*</span>
                </label>
                <input
                  id="login-key"
                  type="text"
                  maxLength={24}
                  value={accountKey}
                  onChange={(e) => setAccountKey(e.target.value)}
                  placeholder="例如：8866 或 lin2026（免密码，自动生成去标识化编号）"
                  className="w-full rounded-xl border-2 border-[#BDD9EC] bg-[#F8FCFF] px-3.5 py-2.5 text-sm text-[#153152] placeholder:text-[#8CA3BA] focus:border-[#0284C7] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-name" className="text-xs font-bold text-[#1E3A5F]">
                  您的称呼 <span className="font-normal text-[#7991A8]">（选填）</span>
                </label>
                <input
                  id="login-name"
                  type="text"
                  maxLength={20}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="例如：陈同学、林女士"
                  className="w-full rounded-xl border-2 border-[#BDD9EC] bg-[#F8FCFF] px-3.5 py-2.5 text-sm text-[#153152] placeholder:text-[#8CA3BA] focus:border-[#0284C7] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Informed Consent Box */}
              <label className="flex items-start gap-2.5 rounded-2xl border border-[#D3E8F6] bg-[#F5FAFE] p-3.5 text-xs leading-relaxed text-[#3B5570] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#0284C7]"
                />
                <span>
                  <strong className="text-[#0C4A6E]">知情同意与去标识化说明：</strong>
                  我知晓本平台仅提供颈椎<strong>自我管理分层建议</strong>、动作节拍引导与科普宣教，不做临床诊断、不承诺疗效；我的问卷与随访记录将采用去标识化编号保存于本地（可用于个人复诊或课题随访导出）。
                </span>
              </label>

              {error && (
                <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn-sky inline-flex w-full items-center justify-center gap-2 px-6 py-3.5 text-base font-extrabold cursor-pointer"
              >
                <CheckCircle2 className="h-5 w-5" />
                <span>登录并进入颈部评估 / 康复中心</span>
                <ArrowRight className="h-4.5 w-4.5" />
              </button>
            </form>

            <div className="flex items-center gap-2 text-[11px] text-[#6A8198] pt-1">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#0284C7]" />
              <span>{CLINIC_REFERRAL_INFO.disclaimer}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
