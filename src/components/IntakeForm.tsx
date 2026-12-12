import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { RED_FLAG_QUESTIONS } from '../data/ndiScale';
import {
  AgeGroup,
  DiagnosedStatus,
  DISCOMFORT_AREA_OPTIONS,
  DurationBracket,
  GenderOption,
  PainHistory,
  UserProfile,
} from '../types/clinical';
import { hasAnyRedFlag } from '../utils/scoring';

interface IntakeFormProps {
  initialProfile: UserProfile;
  isFirstTime?: boolean;
  onBack?: () => void;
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
  isFirstTime = false,
  onBack,
  onPassToNDI,
  onRedFlagTriggered,
}) => {
  const [profile, setProfile] = useState<UserProfile>({
    ...initialProfile,
    discomfortAreas: [...(initialProfile.discomfortAreas || [])],
    redFlags: { ...initialProfile.redFlags },
  });
  const [errorMsg, setErrorMsg] = useState<string>('');

  const redFlagsComplete =
    profile.redFlags.progressiveArmNumbness !== null &&
    profile.redFlags.unsteadyGait !== null &&
    profile.redFlags.postTraumaPain !== null;

  const anyRedFlagYes = hasAnyRedFlag(profile);

  const toggleDiscomfortArea = (area: string) => {
    setProfile((prev) => {
      const exists = prev.discomfortAreas.includes(area);
      return {
        ...prev,
        discomfortAreas: exists
          ? prev.discomfortAreas.filter((a) => a !== area)
          : [...prev.discomfortAreas, area],
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!redFlagsComplete) {
      setErrorMsg('请先完成底部的 3 项「红旗征象安全筛查」（安全前置必答）。');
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
        <label className="text-sm font-bold text-[#17304F]">
          {label} <span className="text-xs font-normal text-[#7B92AA]">（选填）</span>
        </label>
        {subHint && <span className="text-xs text-[#6B829A]">{subHint}</span>}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                active
                  ? 'border-[#0284C7] bg-[#0284C7] text-white shadow-xs'
                  : 'border-[#C5DDF0] bg-[#F5FAFE] text-[#284463] hover:border-[#0EA5E9] hover:bg-white'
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
    <form onSubmit={handleSubmit} className="space-y-5 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold text-[#3C5B7C] hover:bg-[#E4F3FC] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>返回</span>
          </button>
        ) : (
          <div />
        )}
        <span className="rounded-full border border-[#7DD3FC] bg-[#E0F2FE] px-3 py-1 text-xs font-bold text-[#0369A1]">
          {isFirstTime ? '首次建档第 1 步 · 不适部位与安全筛查' : '随访前状态更新与安全筛查'}
        </span>
      </div>

      {/* Part 1: Where does it hurt / Discomfort localization */}
      <section className="rounded-2xl border-2 border-[#B9DCF2] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFEDD5] text-[#EA580C]">
            <Stethoscope className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#153152]">
              您目前主要是哪里感觉不舒服？（可多选）
            </h2>
            <p className="mt-0.5 text-xs text-[#5B738C]">
              告诉系统您的主要不适区域，帮助为您精准匹配康复训练重点与广医五院宣教视频。
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {DISCOMFORT_AREA_OPTIONS.map((area) => {
            const active = profile.discomfortAreas.includes(area);
            return (
              <button
                key={area}
                type="button"
                onClick={() => toggleDiscomfortArea(area)}
                className={`rounded-xl border-2 px-3.5 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                  active
                    ? 'border-[#EA580C] bg-[#FFF2E5] text-[#C2410C] shadow-xs'
                    : 'border-[#CFE5F5] bg-[#F8FCFF] text-[#2F4B6B] hover:border-[#F97316]/60'
                }`}
              >
                {active ? `✓ ${area}` : area}
              </button>
            );
          })}
        </div>
      </section>

      {/* Part 2: Lifestyle & Basic Profile (Optional, fast 20s) */}
      <section className="rounded-2xl border-2 border-[#B9DCF2] bg-white p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-lg font-extrabold text-[#153152]">生活习惯与久坐画像（选填，约 20 秒）</h2>
          <p className="mt-0.5 text-xs text-[#5B738C]">
            仅用于生成个性化久坐间断提醒与宣教匹配，<strong>不参与 NDI 临床计分</strong>。
          </p>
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

      {/* Part 3: Mandatory Red Flag Screening (Before NDI) */}
      <section className="rounded-2xl border-2 border-[#FCA5A5] bg-[#FFF8F8] p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-extrabold text-[#DC2626]">
              安全前置筛查 · 进入 NDI 问卷前必答
            </div>
            <h2 className="mt-0.5 text-lg font-extrabold text-[#3B1818]">红旗征象快速筛查（3 题）</h2>
            <p className="mt-1 text-xs text-[#6B4A4A] leading-relaxed">
              为保障颈椎安全，请如实选择以下 3 项。若任一项为“是”，系统将直接提供广医五院康复科/骨科线下就诊指引，不启动自主游戏干预。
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
                    ? 'border-[#EF4444] bg-[#FEF2F2]'
                    : currentVal === false
                      ? 'border-[#86EFAC] bg-white'
                      : 'border-[#FECACA] bg-white'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-[#172B44]">
                      {idx + 1}. {item.question}
                    </div>
                    <div className="text-xs text-[#5E738A]">{item.detail}</div>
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
                      className={`min-w-[68px] rounded-xl border-2 px-4 py-2 text-sm font-bold transition cursor-pointer ${
                        currentVal === true
                          ? 'border-[#DC2626] bg-[#DC2626] text-white'
                          : 'border-[#FECACA] bg-white text-[#7F1D1D] hover:bg-[#FEF2F2]'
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
                      className={`min-w-[68px] rounded-xl border-2 px-4 py-2 text-sm font-bold transition cursor-pointer ${
                        currentVal === false
                          ? 'border-[#0284C7] bg-[#0284C7] text-white'
                          : 'border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F0F9FF]'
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
          <div className="flex items-start gap-2.5 rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] px-4 py-3 text-xs font-semibold text-[#991B1B]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              检测到红旗征象提示：点击下方按钮后将直接为您展示广医五院康复科/骨科线下就诊指引，不启动游戏训练。
            </span>
          </div>
        )}
      </section>

      {errorMsg && (
        <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm font-semibold text-[#B91C1C]">
          {errorMsg}
        </div>
      )}

      {/* Submit */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2 text-xs text-[#546E88]">
          <CheckCircle2
            className={`h-4 w-4 ${redFlagsComplete ? 'text-[#0284C7]' : 'text-[#B4C8DB]'}`}
          />
          <span>
            {anyRedFlagYes
              ? '已触发安全前置拦截，将进入线下就诊指引'
              : redFlagsComplete
                ? '安全筛查已完成，可进入原版 NDI 十题评估'
                : '完成底部 3 题红旗筛查即可继续'}
          </span>
        </div>

        <button
          type="submit"
          className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-extrabold cursor-pointer ${
            anyRedFlagYes
              ? 'rounded-2xl border-2 border-[#7F1D1D] bg-[#DC2626] text-white hover:bg-[#B91C1C]'
              : 'btn-sky'
          }`}
        >
          <span>{anyRedFlagYes ? '查看安全线下就诊指引' : '通过筛查 · 进入 NDI 问卷'}</span>
          <ArrowRight className="h-4.5 w-4.5" />
        </button>
      </div>
    </form>
  );
};
