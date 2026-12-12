import React, { useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { RED_FLAG_QUESTIONS } from '../data/ndiScale';
import {
  AgeGroup,
  DiagnosedStatus,
  DurationBracket,
  GenderOption,
  PainHistory,
  UserProfile,
} from '../types/clinical';
import { hasAnyRedFlag } from '../utils/scoring';

interface IntakeFormProps {
  initialProfile: UserProfile;
  onBack: () => void;
  onPassToNDI: (profile: UserProfile) => void;
  onRedFlagTriggered: (profile: UserProfile) => void;
}

const AGE_OPTIONS: AgeGroup[] = ['18—25', '26—35', '36—45', '46—60', '60以上'];
const GENDER_OPTIONS: GenderOption[] = ['男', '女', '不便透露'];
const DURATION_OPTIONS: DurationBracket[] = ['<2小时', '2—4小时', '4—6小时', '≥6小时'];
const PAIN_HISTORY_OPTIONS: PainHistory[] = ['无', '偶尔', '经常', '持续'];
const DIAGNOSED_OPTIONS: DiagnosedStatus[] = ['是', '否', '不清楚'];

export const IntakeForm: React.FC<IntakeFormProps> = ({
  initialProfile,
  onBack,
  onPassToNDI,
  onRedFlagTriggered,
}) => {
  const [profile, setProfile] = useState<UserProfile>({
    ...initialProfile,
    redFlags: { ...initialProfile.redFlags },
  });
  const [errorMsg, setErrorMsg] = useState<string>('');

  const redFlagsComplete =
    profile.redFlags.progressiveArmNumbness !== null &&
    profile.redFlags.unsteadyGait !== null &&
    profile.redFlags.postTraumaPain !== null;

  const anyRedFlagYes = hasAnyRedFlag(profile);

  const basicComplete =
    Boolean(profile.ageGroup) &&
    Boolean(profile.gender) &&
    Boolean(profile.screenTime) &&
    Boolean(profile.sedentaryTime) &&
    Boolean(profile.neckPainHistory) &&
    Boolean(profile.diagnosedCervical);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!redFlagsComplete) {
      setErrorMsg('请先完成底部的 3 项「红旗征象快速筛查」（安全前置必答）。');
      return;
    }
    if (anyRedFlagYes) {
      setErrorMsg('');
      onRedFlagTriggered(profile);
      return;
    }
    setErrorMsg('');
    onPassToNDI(profile);
  };

  const renderPillGroup = <T extends string>(
    label: string,
    options: T[],
    value: T | '',
    onChange: (val: T) => void,
    subHint?: string
  ) => (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <label className="text-sm font-semibold text-[#1F2926]">
          {label} <span className="text-xs font-normal text-[#86928D]">（选填）</span>
        </label>
        {subHint && <span className="text-xs text-[#72807B]">{subHint}</span>}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`rounded-xl border px-3.5 py-2 text-sm font-medium transition cursor-pointer ${
                active
                  ? 'border-[#2C6E58] bg-[#2C6E58] text-white shadow-sm'
                  : 'border-[#DDD8CE] bg-[#FAF9F6] text-[#35443E] hover:border-[#2C6E58]/50 hover:bg-[#F1F7F4]'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-5 pb-10">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium text-[#4E5E58] hover:bg-white/80 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>返回首页</span>
        </button>
        <span className="rounded-full bg-[#E9F3EE] px-3 py-1 text-xs font-semibold text-[#235D49]">
          第 1 步 / 共 3 步 · 约 30 秒
        </span>
      </div>

      {/* Part 1: Basic Info */}
      <section className="rounded-3xl border border-[#E4E0D8] bg-white/95 p-5 sm:p-7 shadow-[0_8px_28px_rgba(31,41,38,0.04)] space-y-5">
        <div>
          <h1 className="text-xl font-bold text-[#1A2622]">极简基本信息采集</h1>
          <p className="mt-1 text-xs sm:text-sm text-[#5A6863]">
            以下基本资料均为选填（可快速点选生成久坐/用屏贴士，也可直接留空），<strong>不参与 NDI 临床计分</strong>。只需完成底部 3 项安全快筛即可进入问卷。
          </p>
        </div>

        {/* Nickname */}
        <div className="space-y-1.5">
          <label htmlFor="nickname-input" className="text-sm font-semibold text-[#1F2926]">
            昵称 / 称呼 <span className="text-xs font-normal text-[#7B8883]">（选填）</span>
          </label>
          <input
            id="nickname-input"
            type="text"
            maxLength={24}
            placeholder="例如：小陈、林女士（可留空）"
            value={profile.nickname}
            onChange={(e) => setProfile({ ...profile, nickname: e.target.value })}
            className="w-full rounded-xl border border-[#DDD8CE] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1F2926] placeholder:text-[#9AA5A0] focus:border-[#2C6E58] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2C6E58]/15"
          />
        </div>

        {renderPillGroup('年龄段', AGE_OPTIONS, profile.ageGroup, (ageGroup) =>
          setProfile({ ...profile, ageGroup })
        )}

        {renderPillGroup('性别', GENDER_OPTIONS, profile.gender, (gender) =>
          setProfile({ ...profile, gender })
        )}

        {renderPillGroup(
          '日均屏幕使用时长',
          DURATION_OPTIONS,
          profile.screenTime,
          (screenTime) => setProfile({ ...profile, screenTime }),
          '手机 + 电脑合计'
        )}

        {renderPillGroup(
          '日均久坐时长',
          DURATION_OPTIONS,
          profile.sedentaryTime,
          (sedentaryTime) => setProfile({ ...profile, sedentaryTime }),
          '办公 / 学习 / 居家'
        )}

        {renderPillGroup('既往颈痛史', PAIN_HISTORY_OPTIONS, profile.neckPainHistory, (neckPainHistory) =>
          setProfile({ ...profile, neckPainHistory })
        )}

        {renderPillGroup(
          '是否曾被诊断为颈椎病或其他颈部疾病',
          DIAGNOSED_OPTIONS,
          profile.diagnosedCervical,
          (diagnosedCervical) => setProfile({ ...profile, diagnosedCervical })
        )}
      </section>

      {/* Part 2: Mandatory Red Flag Screening (Before NDI) */}
      <section className="rounded-3xl border-2 border-[#EBC9C5] bg-[#FFFBF9] p-5 sm:p-7 shadow-[0_8px_24px_rgba(184,59,59,0.05)] space-y-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FCEAEA] text-[#B83B3B]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B83B3B]">
              <span>安全前置筛查 · 进入 NDI 问卷前必答</span>
            </div>
            <h2 className="mt-0.5 text-lg font-bold text-[#2B1F1E]">红旗征象快速筛查（3题）</h2>
            <p className="mt-1 text-xs text-[#6B5756] leading-relaxed">
              为保障颈椎安全，请如实回答以下 3 题。若任一项为“是”，系统将优先提示线下就诊，暂不启动自主训练。
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {RED_FLAG_QUESTIONS.map((item, idx) => {
            const currentVal = profile.redFlags[item.key];
            return (
              <div
                key={item.key}
                className={`rounded-2xl border p-4 transition ${
                  currentVal === true
                    ? 'border-[#D98282] bg-[#FDF1F1]'
                    : currentVal === false
                      ? 'border-[#C5DEC9] bg-white'
                      : 'border-[#EBD9D5] bg-white'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-[#1F2926]">
                      {idx + 1}. {item.question}
                    </div>
                    <div className="text-xs text-[#6A7571]">{item.detail}</div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setProfile({
                          ...profile,
                          redFlags: { ...profile.redFlags, [item.key]: true },
                        })
                      }
                      className={`min-w-[68px] rounded-xl border px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                        currentVal === true
                          ? 'border-[#B83B3B] bg-[#B83B3B] text-white'
                          : 'border-[#E2CECC] bg-white text-[#5D4847] hover:bg-[#FDF2F2]'
                      }`}
                    >
                      是
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProfile({
                          ...profile,
                          redFlags: { ...profile.redFlags, [item.key]: false },
                        })
                      }
                      className={`min-w-[68px] rounded-xl border px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                        currentVal === false
                          ? 'border-[#2C6E58] bg-[#2C6E58] text-white'
                          : 'border-[#D9E0DC] bg-white text-[#3F4D47] hover:bg-[#EFF6F2]'
                      }`}
                    >
                      否
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {anyRedFlagYes && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-[#E5A7A7] bg-[#FCEAEA] px-4 py-3 text-xs text-[#8E2525]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              您勾选了至少一项红旗征象提示。点击下方按钮后，系统将直接为您提供安全的线下就诊指引，不进入常规训练路径。
            </span>
          </div>
        )}
      </section>

      {errorMsg && (
        <div className="rounded-2xl border border-[#E8B4B4] bg-[#FDF2F2] px-4 py-3 text-sm font-medium text-[#A12727]">
          {errorMsg}
        </div>
      )}

      {/* Submit */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2 text-xs text-[#64726D]">
          <CheckCircle2
            className={`h-4 w-4 ${redFlagsComplete ? 'text-[#2C6E58]' : 'text-[#C2C9C5]'}`}
          />
          <span>
            {anyRedFlagYes
              ? '已检测到安全红旗项，将进入线下就诊指引'
              : redFlagsComplete
                ? basicComplete
                  ? '信息与安全筛查已填写完毕，可进入 NDI 问卷'
                  : '3 项安全筛查已完成，可直接进入 NDI 问卷'
                : '请完成底部 3 题安全筛查即可继续'}
          </span>
        </div>

        <button
          type="submit"
          className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-3.5 text-base font-semibold text-white shadow-sm transition cursor-pointer ${
            anyRedFlagYes
              ? 'bg-[#B83B3B] hover:bg-[#9D2E2E]'
              : 'bg-[#2C6E58] hover:bg-[#245C49]'
          }`}
        >
          <span>{anyRedFlagYes ? '查看安全就诊指引' : '通过筛查，进入 NDI 问卷'}</span>
          <ArrowRight className="h-4.5 w-4.5" />
        </button>
      </div>
    </form>
  );
};
