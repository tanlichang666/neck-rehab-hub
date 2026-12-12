import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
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
      setErrorMsg('请先完成下方 3 项安全筛查（必答）');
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
    onChange: (val: T) => void
  ) => (
    <div className="space-y-2">
      <label className="text-sm font-medium text-[#3B3732]">
        {label} <span className="text-xs text-[#A9A297]">（选填）</span>
      </label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`rounded-xl border px-3.5 py-2 text-xs sm:text-sm transition cursor-pointer ${
                active
                  ? 'border-[#B8D4E2] bg-[#DCEBF2] text-[#2F5B6D] font-medium'
                  : 'border-[#EAE4D8] bg-[#FAF8F4] text-[#645E55] hover:bg-[#F3EFE6]'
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
    <form onSubmit={handleSubmit} className="space-y-6 pb-6">
      <div className="flex items-center justify-between">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-[#7A746B] hover:text-[#33302C] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.7} />
            <span>返回</span>
          </button>
        ) : (
          <div />
        )}
        <span className="text-xs text-[#8E877C]">
          {isFirstTime ? '第 1 步 · 不适部位与安全筛查' : '随访前安全确认'}
        </span>
      </div>

      {/* Discomfort Areas */}
      <section className="cream-card p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#33302C]">哪里感觉不太舒服？（可多选）</h2>
          <p className="mt-1 text-xs text-[#8E877C]">帮助为您推荐更贴合的放松方式</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {DISCOMFORT_AREA_OPTIONS.map((area) => {
            const active = profile.discomfortAreas.includes(area);
            return (
              <button
                key={area}
                type="button"
                onClick={() => toggleDiscomfortArea(area)}
                className={`rounded-xl border px-3.5 py-2 text-xs sm:text-sm transition cursor-pointer ${
                  active
                    ? 'border-[#E6D1AE] bg-[#F4E6CC] text-[#6A4F29] font-medium'
                    : 'border-[#EAE4D8] bg-[#FAF8F4] text-[#5F5951] hover:bg-[#F3EFE6]'
                }`}
              >
                {area}
              </button>
            );
          })}
        </div>
      </section>

      {/* Optional Basic Info */}
      <section className="cream-card p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-[#33302C]">日常用颈习惯（选填）</h2>
          <p className="mt-1 text-xs text-[#8E877C]">不参与量表计分，可快速点选或直接跳过</p>
        </div>

        {renderPillGroup('年龄段', AGE_OPTIONS, profile.ageGroup, (ageGroup) =>
          setProfile({ ...profile, ageGroup })
        )}
        {renderPillGroup('性别', GENDER_OPTIONS, profile.gender, (gender) =>
          setProfile({ ...profile, gender })
        )}
        {renderPillGroup('日均屏幕时长', DURATION_OPTIONS, profile.screenTime, (screenTime) =>
          setProfile({ ...profile, screenTime })
        )}
        {renderPillGroup('日均久坐时长', DURATION_OPTIONS, profile.sedentaryTime, (sedentaryTime) =>
          setProfile({ ...profile, sedentaryTime })
        )}
        {renderPillGroup('既往颈痛史', PAIN_HISTORY_OPTIONS, profile.neckPainHistory, (neckPainHistory) =>
          setProfile({ ...profile, neckPainHistory })
        )}
        {renderPillGroup(
          '是否曾被诊断颈椎疾病',
          DIAGNOSED_OPTIONS,
          profile.diagnosedCervical,
          (diagnosedCervical) => setProfile({ ...profile, diagnosedCervical })
        )}
      </section>

      {/* Mandatory 3 Red Flags */}
      <section className="rounded-[22px] border border-[#EED5D5] bg-[#FCF7F7] p-6 space-y-4">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#A85555]" strokeWidth={1.6} />
          <div>
            <h2 className="text-base font-semibold text-[#4A2828]">安全前置筛查（必答 3 题）</h2>
            <p className="mt-1 text-xs text-[#856565] leading-relaxed">
              若存在以下任一情况，建议优先线下就医，系统暂不开启自主小游戏。
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {RED_FLAG_QUESTIONS.map((item, idx) => {
            const currentVal = profile.redFlags[item.key];
            return (
              <div
                key={item.key}
                className="rounded-2xl border border-[#EFE3E3] bg-white p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="text-sm font-medium text-[#33302C]">
                    {idx + 1}. {item.question}
                  </div>
                  <div className="text-xs text-[#948D82]">{item.detail}</div>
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
                    className={`min-w-[64px] rounded-xl border px-3.5 py-2 text-sm font-medium transition cursor-pointer ${
                      currentVal === true
                        ? 'border-[#D9A7A7] bg-[#F7E6E6] text-[#9C4444]'
                        : 'border-[#EAE4D8] bg-[#FAF8F4] text-[#6B655C]'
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
                    className={`min-w-[64px] rounded-xl border px-3.5 py-2 text-sm font-medium transition cursor-pointer ${
                      currentVal === false
                        ? 'border-[#B8D4E2] bg-[#DCEBF2] text-[#2F5B6D]'
                        : 'border-[#EAE4D8] bg-[#FAF8F4] text-[#6B655C]'
                    }`}
                  >
                    否
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {anyRedFlagYes && (
          <div className="flex items-start gap-2 rounded-xl bg-[#F7E6E6] px-4 py-3 text-xs text-[#9C4444]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.6} />
            <span>检测到红旗征象，点击继续后将为您提供广医五院康复科/骨科线下就诊指引。</span>
          </div>
        )}
      </section>

      {errorMsg && <div className="text-sm text-[#A85555] px-1">{errorMsg}</div>}

      <button
        type="submit"
        className={`w-full py-3.5 px-6 text-[15px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ${
          anyRedFlagYes
            ? 'rounded-2xl border border-[#DFB5B5] bg-[#F7E6E6] text-[#9C4444]'
            : 'btn-soft-blue'
        }`}
      >
        <span>{anyRedFlagYes ? '查看线下就诊指引' : '进入颈椎状态问卷（10 题）'}</span>
        <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
      </button>
    </form>
  );
};
