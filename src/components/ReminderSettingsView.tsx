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
        // ignore
      }
    }
    setSavedNotice(nextEnabled ? '已开启护颈打卡提醒' : '已暂停提醒');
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
  };

  const currentFreqLabel =
    FREQ_OPTIONS.find((f) => f.key === (draft.enabled ? draft.frequency : 'off'))?.label || '不提醒';

  return (
    <div className="min-h-[calc(100vh-24px)] flex flex-col px-7 py-7 sm:px-8">
      {/* Ultra-Clean Minimal Top Bar (Matching Screenshot 3!) */}
      <div className="relative flex items-center justify-center py-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回"
          className="absolute left-0 flex h-8 w-8 items-center justify-center rounded-full border border-[#D8D0C3] text-[#4E4942] hover:bg-[#F2EDE4] transition cursor-pointer"
        >
          <ChevronLeft className="h-4.5 w-4.5" strokeWidth={1.7} />
        </button>
        <h1 className="text-[17px] font-semibold text-[#33302C]">打卡提醒</h1>
      </div>

      {/* Whisper-Clean Setting Rows */}
      <div className="mt-8 flex-1 space-y-3">
        <div className="flex items-center justify-between rounded-2xl bg-white border border-[#ECE6DC] px-5 py-4">
          <div>
            <div className="text-[15px] font-medium text-[#33302C]">打卡提醒</div>
            <div className="text-xs text-[#9C958A] mt-0.5">温和提示每日护颈活动</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={draft.enabled}
            onClick={() => void handleToggleEnabled()}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              draft.enabled ? 'bg-[#8EB8CB]' : 'bg-[#DDD7CC]'
            }`}
          >
            <span
              className={`inline-block h-5.5 w-5.5 transform rounded-full bg-white shadow-xs transition-transform ${
                draft.enabled ? 'translate-x-5.5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="rounded-2xl bg-white border border-[#ECE6DC] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowFreqPicker((s) => !s)}
            className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-[#FAF8F4] transition cursor-pointer"
          >
            <span className="text-[15px] font-medium text-[#33302C]">提醒频率</span>
            <span className="inline-flex items-center gap-1 text-sm text-[#8F887D]">
              <span>{currentFreqLabel}</span>
              <ChevronRight
                className={`h-4 w-4 transition ${showFreqPicker ? 'rotate-90' : ''}`}
                strokeWidth={1.6}
              />
            </span>
          </button>

          {showFreqPicker && (
            <div className="border-t border-[#F1ECE3] bg-[#FAF8F4] p-2.5 space-y-1">
              {FREQ_OPTIONS.map((opt) => {
                const active = (draft.enabled ? draft.frequency : 'off') === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handlePickFrequency(opt.key)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition cursor-pointer ${
                      active
                        ? 'bg-[#DCEBF2] text-[#2F5B6D] font-medium'
                        : 'text-[#5A544C] hover:bg-white'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {active && <Check className="h-4 w-4" strokeWidth={1.8} />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {draft.enabled && (
          <div className="rounded-2xl bg-white border border-[#ECE6DC] px-5 py-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-medium text-[#33302C]">提醒时间</span>
              <span className="text-sm font-medium text-[#6A4F29] tabular-nums">
                {draft.timeOfDay}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {TIME_PRESETS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handlePickTime(t)}
                  className={`rounded-xl py-2 text-xs font-medium tabular-nums transition cursor-pointer ${
                    draft.timeOfDay === t
                      ? 'bg-[#F4E6CC] text-[#664D29]'
                      : 'bg-[#F7F4EE] text-[#6B655C] hover:bg-[#EFEAE0]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between rounded-2xl bg-white border border-[#ECE6DC] px-5 py-4">
          <div>
            <div className="text-[15px] font-medium text-[#33302C]">1 / 3 / 6 月随访提醒</div>
            <div className="text-xs text-[#9C958A] mt-0.5">到点提醒复评 NDI，追踪改善进度</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={draft.followUpReminder}
            onClick={handleToggleFollowUp}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              draft.followUpReminder ? 'bg-[#8EB8CB]' : 'bg-[#DDD7CC]'
            }`}
          >
            <span
              className={`inline-block h-5.5 w-5.5 transform rounded-full bg-white shadow-xs transition-transform ${
                draft.followUpReminder ? 'translate-x-5.5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {savedNotice && (
          <div className="px-2 pt-1 text-xs text-[#597F91]">{savedNotice}</div>
        )}
      </div>

      <div className="pt-6">
        <button
          type="button"
          onClick={onBack}
          className="btn-soft-blue w-full py-3.5 text-[15px] font-semibold cursor-pointer"
        >
          保存并返回首页
        </button>
      </div>
    </div>
  );
};
