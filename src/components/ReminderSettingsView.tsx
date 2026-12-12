import React, { useState } from 'react';
import { BellRing, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { ReminderSettings } from '../types/clinical';

interface ReminderSettingsViewProps {
  settings: ReminderSettings;
  onSave: (next: ReminderSettings) => void;
  onBack: () => void;
}

const FREQ_OPTIONS: { key: ReminderSettings['frequency']; label: string }[] = [
  { key: 'daily', label: '每天一次（推荐）' },
  { key: 'every_2h', label: '久坐每 2 小时提醒' },
  { key: 'three_per_week', label: '每周 3 次（麦肯基推荐）' },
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
        // gracefully ignore if blocked
      }
    }
    setSavedNotice(nextEnabled ? '已开启护颈打卡提醒！' : '已关闭打卡提醒');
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
    <div className="min-h-[calc(100vh-24px)] flex flex-col px-5 py-5 sm:px-6">
      {/* Minimalist App Top Bar (Matching Screenshot 3) */}
      <div className="relative flex items-center justify-center py-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回"
          className="absolute left-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#1E3A5F] text-[#153152] hover:bg-[#E0F2FE] cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-extrabold text-[#153152]">打卡提醒</h1>
      </div>

      {/* Settings List */}
      <div className="mt-6 flex-1 space-y-3">
        {/* Row 1: Main Toggle */}
        <div className="flex items-center justify-between rounded-2xl bg-white px-5 py-4 border border-[#DCECF8]">
          <div>
            <div className="text-base font-bold text-[#153152]">每日护颈打卡提醒</div>
            <div className="text-xs text-[#6B849D] mt-0.5">温和提醒，不打扰休息</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={draft.enabled}
            onClick={() => void handleToggleEnabled()}
            className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              draft.enabled ? 'bg-[#0284C7]' : 'bg-[#CBD5E1]'
            }`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
                draft.enabled ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Row 2: Reminder Frequency */}
        <div className="rounded-2xl bg-white border border-[#DCECF8] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowFreqPicker((s) => !s)}
            className="flex w-full items-center justify-between px-5 py-4 text-left cursor-pointer hover:bg-[#F8FCFF]"
          >
            <span className="text-base font-bold text-[#153152]">提醒频率</span>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#647E99]">
              <span>{currentFreqLabel}</span>
              <ChevronRight className={`h-4 w-4 transition ${showFreqPicker ? 'rotate-90' : ''}`} />
            </span>
          </button>

          {showFreqPicker && (
            <div className="border-t border-[#E6F2FA] bg-[#F8FCFF] p-3 space-y-1.5">
              {FREQ_OPTIONS.map((opt) => {
                const active = (draft.enabled ? draft.frequency : 'off') === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handlePickFrequency(opt.key)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold cursor-pointer ${
                      active
                        ? 'bg-[#E0F2FE] text-[#0369A1]'
                        : 'text-[#355575] hover:bg-white'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {active && <CheckCircle2 className="h-4 w-4 text-[#0284C7]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Row 3: Reminder Time */}
        {draft.enabled && (
          <div className="rounded-2xl bg-white px-5 py-4 border border-[#DCECF8] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-[#153152]">偏好提醒时间</span>
              <span className="text-sm font-extrabold text-[#EA580C] tabular-nums">
                {draft.timeOfDay}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {TIME_PRESETS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handlePickTime(t)}
                  className={`rounded-xl py-2 text-sm font-bold tabular-nums transition cursor-pointer ${
                    draft.timeOfDay === t
                      ? 'bg-[#FB923C] text-white'
                      : 'bg-[#F0F9FF] text-[#284768] hover:bg-[#E0F2FE]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Row 4: 1/3/6 Month Follow-up Reminder */}
        <div className="flex items-center justify-between rounded-2xl bg-white px-5 py-4 border border-[#DCECF8]">
          <div>
            <div className="text-base font-bold text-[#153152]">1 / 3 / 6 月随访复评提醒</div>
            <div className="text-xs text-[#6B849D] mt-0.5">定期提醒做 NDI 问卷，追踪颈部改善</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={draft.followUpReminder}
            onClick={handleToggleFollowUp}
            className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              draft.followUpReminder ? 'bg-[#0284C7]' : 'bg-[#CBD5E1]'
            }`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
                draft.followUpReminder ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {savedNotice && (
          <div className="flex items-center gap-2 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] px-4 py-3 text-xs font-bold text-[#0369A1]">
            <BellRing className="h-4 w-4 text-[#EA580C]" />
            <span>{savedNotice}</span>
          </div>
        )}
      </div>

      {/* Bottom Done Button */}
      <div className="pt-4">
        <button
          type="button"
          onClick={onBack}
          className="w-full rounded-full bg-[#153152] py-4 text-base font-extrabold text-white hover:bg-[#1F4470] cursor-pointer"
        >
          保存并返回首页
        </button>
      </div>
    </div>
  );
};
