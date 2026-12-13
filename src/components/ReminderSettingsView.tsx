import React, { useState } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { ReminderSettings } from '../types/clinical';

interface ReminderSettingsViewProps {
  settings: ReminderSettings;
  onSave: (next: ReminderSettings) => void;
  onBack: () => void;
}

const FREQ_OPTIONS: { key: ReminderSettings['frequency']; label: string }[] = [
  { key: 'daily', label: '每天一次' },
  { key: 'every_2h', label: '每 2 小时久坐提醒' },
  { key: 'three_per_week', label: '每周 3 次' },
  { key: 'off', label: '不提醒' },
];

const TIME_PRESETS = ['09:30', '10:30', '15:30', '20:00'];

export const ReminderSettingsView: React.FC<ReminderSettingsViewProps> = ({
  settings,
  onSave,
  onBack,
}) => {
  const [draft, setDraft] = useState<ReminderSettings>({ ...settings });
  const [showFreqPicker, setShowFreqPicker] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const handleToggleEnabled = async () => {
    const nextEnabled = !draft.enabled;
    const nextDraft: ReminderSettings = {
      ...draft,
      enabled: nextEnabled,
      frequency: nextEnabled && draft.frequency === 'off' ? 'daily' : draft.frequency,
    };
    setDraft(nextDraft);
    onSave(nextDraft);

    if (nextEnabled && typeof window !== 'undefined' && 'Notification' in window) {
      try {
        if (Notification.permission === 'default') {
          await Notification.requestPermission();
        }
      } catch {
        // ignore browser permission restrictions
      }
    }
    setSavedNotice(nextEnabled ? '已开启护颈打卡提醒' : '已暂停打卡提醒');
  };

  const handlePickFrequency = (freq: ReminderSettings['frequency']) => {
    const nextDraft: ReminderSettings = {
      ...draft,
      frequency: freq,
      enabled: freq !== 'off',
    };
    setDraft(nextDraft);
    onSave(nextDraft);
    setShowFreqPicker(false);
    setSavedNotice('提醒频率已更新');
  };

  const handlePickTime = (time: string) => {
    const nextDraft: ReminderSettings = { ...draft, timeOfDay: time };
    setDraft(nextDraft);
    onSave(nextDraft);
    setSavedNotice(`提醒时间已设为 ${time}`);
  };

  const handleToggleFollowUp = () => {
    const nextDraft: ReminderSettings = {
      ...draft,
      followUpReminder: !draft.followUpReminder,
    };
    setDraft(nextDraft);
    onSave(nextDraft);
    setSavedNotice(nextDraft.followUpReminder ? '已开启 1/3/6 月随访提醒' : '已关闭随访提醒');
  };

  const currentFreqLabel =
    FREQ_OPTIONS.find((f) => f.key === (draft.enabled ? draft.frequency : 'off'))?.label || '不提醒';

  return (
    <div className="min-h-[calc(100vh-48px)] flex flex-col px-7 py-7 sm:px-8 animate-fade-up">
      {/* Ultra-Clean Native Minimal Top Bar (Matching Screenshot 3) */}
      <div className="relative flex items-center justify-center py-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回"
          className="btn-back-circle absolute left-0 cursor-pointer"
        >
          <ChevronLeft className="h-4.5 w-4.5" strokeWidth={1.9} />
        </button>
        <h1 className="text-[17px] font-semibold text-[#2B2A27]">打卡提醒</h1>
      </div>

      {/* Pure Borderless Native Setting Rows directly on #FAF9F4 */}
      <div className="mt-7 flex-1 divide-y divide-[#ECE7DC]">
        {/* Row 1: Daily Reminder Toggle */}
        <div className="flex items-center justify-between py-5">
          <div>
            <div className="text-[16px] font-medium text-[#2B2A27]">打卡提醒</div>
            <div className="text-xs text-[#989389] mt-0.5">温和提示每日护颈微活动</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={draft.enabled}
            onClick={() => void handleToggleEnabled()}
            className={`relative inline-flex h-[30px] w-[52px] shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer ${
              draft.enabled ? 'bg-[#3C6E8A]' : 'bg-[#CCC8BF]'
            }`}
          >
            <span
              className={`inline-block h-[24px] w-[24px] transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                draft.enabled ? 'translate-x-[25px]' : 'translate-x-[3px]'
              }`}
            />
          </button>
        </div>

        {/* Row 2: Reminder Frequency Picker */}
        <div className="py-5">
          <button
            type="button"
            onClick={() => setShowFreqPicker((s) => !s)}
            className="flex w-full items-center justify-between text-left cursor-pointer"
          >
            <span className="text-[16px] font-medium text-[#2B2A27]">提醒频率</span>
            <span className="inline-flex items-center gap-1 text-[15px] text-[#989389]">
              <span>{currentFreqLabel}</span>
              <ChevronRight
                className={`h-4.5 w-4.5 text-[#ABA59B] transition-transform ${
                  showFreqPicker ? 'rotate-90' : ''
                }`}
                strokeWidth={1.7}
              />
            </span>
          </button>

          {showFreqPicker && (
            <div className="mt-4 rounded-2xl bg-[#F2EFE5] p-2 space-y-1">
              {FREQ_OPTIONS.map((opt) => {
                const active = (draft.enabled ? draft.frequency : 'off') === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handlePickFrequency(opt.key)}
                    className={`flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm transition cursor-pointer ${
                      active
                        ? 'bg-white text-[#23495E] font-semibold shadow-xs'
                        : 'text-[#625F58] hover:bg-white/60'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {active && <Check className="h-4 w-4 text-[#3C6E8A]" strokeWidth={2} />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Row 3: Reminder Time Presets (visible when enabled) */}
        {draft.enabled && (
          <div className="py-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[16px] font-medium text-[#2B2A27]">提醒时间</span>
              <span className="text-sm font-semibold text-[#3C6E8A] tabular-nums">
                {draft.timeOfDay}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {TIME_PRESETS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handlePickTime(t)}
                  className={`rounded-xl py-2.5 text-xs font-semibold tabular-nums transition cursor-pointer ${
                    draft.timeOfDay === t
                      ? 'bg-[#F4D57A] text-[#352A14]'
                      : 'bg-[#F2EFE5] text-[#625F58] hover:bg-[#E9E4D7]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Row 4: 1/3/6 Month Follow-up Reminder */}
        <div className="flex items-center justify-between py-5">
          <div>
            <div className="text-[16px] font-medium text-[#2B2A27]">1 / 3 / 6 月随访提醒</div>
            <div className="text-xs text-[#989389] mt-0.5">到点提醒复评 NDI，追踪改善趋势</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={draft.followUpReminder}
            onClick={handleToggleFollowUp}
            className={`relative inline-flex h-[30px] w-[52px] shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer ${
              draft.followUpReminder ? 'bg-[#3C6E8A]' : 'bg-[#CCC8BF]'
            }`}
          >
            <span
              className={`inline-block h-[24px] w-[24px] transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                draft.followUpReminder ? 'translate-x-[25px]' : 'translate-x-[3px]'
              }`}
            />
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="py-2 text-center text-xs font-medium text-[#3C6E8A]">{savedNotice}</div>
      )}

      <div className="pt-4">
        <button
          type="button"
          onClick={onBack}
          className="btn-ink w-full py-3.5 text-[15.5px] font-medium cursor-pointer"
        >
          保存并返回首页
        </button>
      </div>
    </div>
  );
};
