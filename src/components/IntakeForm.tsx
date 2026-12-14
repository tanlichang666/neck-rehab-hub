import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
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
import { NeckAnatomyPicker } from './NeckAnatomyPicker';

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
  const [showOptionalHabits, setShowOptionalHabits] = useState<boolean>(false);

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
      <label className="text-sm font-semibold text-[#2B2A27]">
        {label} <span className="text-xs font-normal text-[#989389]">（选填）</span>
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
                  ? 'border-[#3C6E8A] bg-[#E8F1F5] text-[#23495E] font-semibold'
                  : 'border-[#E6E1D5] bg-[#FAF9F4] text-[#625F58] hover:bg-[#F2EFE5]'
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
    <form onSubmit={handleSubmit} className="space-y-6 pb-6 animate-fade-up">
      <div className="flex items-center justify-between">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-[#625F58] hover:text-[#2B2A27] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
            <span>返回</span>
          </button>
        ) : (
          <div />
        )}
        <span className="rounded-full bg-[#F2EFE5] px-3 py-1 text-xs font-medium text-[#625F58]">
          {isFirstTime ? '第 1 步 · 不适部位与安全筛查' : '随访前安全确认'}
        </span>
      </div>

      {/* Discomfort Areas + Interactive Cervical Anatomy Map (Yang Yiqi) */}
      <section className="paper-card p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#2B2A27]">哪里感觉不太舒服？（可点图或多选）</h2>
          <p className="mt-1 text-xs text-[#8E897F]">先对照简明解剖图定位不适部位，问卷结果更贴合</p>
        </div>

        <NeckAnatomyPicker
          selectedAreas={profile.discomfortAreas}
          onToggleArea={toggleDiscomfortArea}
        />

        <div className="flex flex-wrap gap-2">
          {DISCOMFORT_AREA_OPTIONS.map((area) => {
            const active = profile.discomfortAreas.includes(area);
            return (
              <button
                key={area}
                type="button"
                onClick={() => toggleDiscomfortArea(area)}
                className={`rounded-xl border px-3 py-1.5 text-xs sm:text-sm transition cursor-pointer ${
                  active
                    ? 'border-[#E5C66D] bg-[#F4D57A] text-[#352A14] font-semibold'
                    : 'border-[#E6E1D5] bg-[#FAF9F4] text-[#58554E] hover:bg-[#F2EFE5]'
                }`}
              >
                {area}
              </button>
            );
          })}
        </div>
      </section>

      {/* Mandatory 3 Red Flags Placed Prominently Right Below Anatomy */}
      <section className="rounded-[22px] border border-[#EACBC6] bg-[#FBF0EE]/70 p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#C85C54]" strokeWidth={1.8} />
          <div>
            <h2 className="text-base font-bold text-[#4A2522]">安全前置筛查（必答 3 题）</h2>
            <p className="mt-1 text-xs text-[#7F5652] leading-relaxed">
              若存在任一情况，将优先引导线下就医，暂不开启自主训练。
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {RED_FLAG_QUESTIONS.map((item, idx) => {
            const currentVal = profile.redFlags[item.key];
            return (
              <div
                key={item.key}
                className="rounded-2xl border border-[#F0DCDA] bg-white p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="text-sm font-semibold text-[#2B2A27]">
                    {idx + 1}. {item.question}
                  </div>
                  <div className="text-xs text-[#8E897F]">{item.detail}</div>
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
                    className={`min-w-[64px] rounded-xl border px-3.5 py-2 text-sm font-semibold transition cursor-pointer ${
                      currentVal === true
                        ? 'border-[#C85C54] bg-[#FBF0EE] text-[#963B35]'
                        : 'border-[#E6E1D5] bg-[#FAF9F4] text-[#625F58]'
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
                    className={`min-w-[64px] rounded-xl border px-3.5 py-2 text-sm font-semibold transition cursor-pointer ${
                      currentVal === false
                        ? 'border-[#3C6E8A] bg-[#E8F1F5] text-[#23495E]'
                        : 'border-[#E6E1D5] bg-[#FAF9F4] text-[#625F58]'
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
          <div className="flex items-start gap-2 rounded-xl bg-white border border-[#EACBC6] px-4 py-3 text-xs font-medium text-[#963B35]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#C85C54]" strokeWidth={1.8} />
            <span>检测到红旗征象，继续后将为您提供广医五院康复科/骨科线下就诊指引。</span>
          </div>
        )}
      </section>

      {/* Collapsible Optional Habits to Keep Screen Clean & Less Text-Heavy */}
      <section className="paper-card overflow-hidden">
        <button
          type="button"
          onClick={() => setShowOptionalHabits((v) => !v)}
          className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-[#FAF9F4] transition cursor-pointer"
        >
          <div>
            <div className="text-sm font-bold text-[#2B2A27]">补充日常用颈习惯（选填，可跳过）</div>
            <div className="text-xs text-[#989389]">年龄、屏幕与久坐时长，不参与量表计分</div>
          </div>
          {showOptionalHabits ? (
            <ChevronUp className="h-4.5 w-4.5 text-[#7D786F]" />
          ) : (
            <ChevronDown className="h-4.5 w-4.5 text-[#7D786F]" />
          )}
        </button>

        {showOptionalHabits && (
          <div className="border-t border-[#EFEBE1] px-5 py-5 space-y-5">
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
          </div>
        )}
      </section>

      {errorMsg && <div className="text-sm font-medium text-[#C85C54] px-1">{errorMsg}</div>}

      <button
        type="submit"
        className={`w-full py-3.5 px-6 text-[15.5px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer ${
          anyRedFlagYes
            ? 'rounded-2xl border border-[#DFB5AF] bg-[#FBF0EE] text-[#963B35] font-semibold'
            : 'btn-ink'
        }`}
      >
        <span>{anyRedFlagYes ? '查看线下就诊指引' : '进入颈椎状态问卷（10 题）'}</span>
        <ArrowRight className="h-4.5 w-4.5" strokeWidth={1.8} />
      </button>
    </form>
  );
};
