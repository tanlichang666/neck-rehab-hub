import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { CLINIC_REFERRAL_INFO } from '../data/ndiScale';
import { PainChangeStatus } from '../types/clinical';
import { describeVAS } from '../utils/scoring';

interface VASPainModalProps {
  title?: string;
  subtitle?: string;
  onSubmit: (vasScore: number, painChange: PainChangeStatus, note: string) => void;
}

const FACE_LEVELS = [
  { score: 0, label: '0 无痛', mouth: 'M 14 27 Q 20 33 26 27', brow: 'flat', color: '#2C6E58' },
  { score: 2, label: '2 轻痛', mouth: 'M 15 28 Q 20 30 25 28', brow: 'soft', color: '#4B8B62' },
  { score: 4, label: '4 略痛', mouth: 'M 15 29 L 25 29', brow: 'slight', color: '#B38E39' },
  { score: 6, label: '6 中痛', mouth: 'M 15 31 Q 20 27 25 31', brow: 'worried', color: '#C98643' },
  { score: 8, label: '8 很痛', mouth: 'M 14 32 Q 20 25 26 32', brow: 'tense', color: '#C8564B' },
  { score: 10, label: '10 剧痛', mouth: 'M 13 33 Q 20 24 27 33', brow: 'severe', color: '#A12727' },
];

export const VASPainModal: React.FC<VASPainModalProps> = ({
  title = '训练后疼痛自评（VAS 0—10 分）',
  subtitle = '结合视觉模拟评分法（VAS）与面部表情量表，如实记录本次练习后的颈部感受。',
  onSubmit,
}) => {
  const [vasScore, setVasScore] = useState<number>(1);
  const [painChange, setPainChange] = useState<PainChangeStatus>('better_or_same');
  const [note, setNote] = useState('');

  const vasDesc = describeVAS(vasScore);
  const needsClinicAlert = vasScore >= 7 || painChange === 'markedly_worse';

  return (
    <div className="rounded-3xl border border-[#E2DED5] bg-white p-5 sm:p-7 shadow-[0_14px_38px_rgba(31,41,38,0.08)] space-y-6">
      <div>
        <span className="inline-flex rounded-full bg-[#EDF5F1] px-3 py-1 text-xs font-semibold text-[#235D49]">
          临床收尾记录
        </span>
        <h2 className="mt-2 text-xl font-bold text-[#1A2622]">{title}</h2>
        <p className="mt-1 text-xs sm:text-sm text-[#5A6863]">{subtitle}</p>
      </div>

      {/* 6 Expressive Faces matching Page 3 */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {FACE_LEVELS.map((face) => {
          const isNearest = Math.abs(vasScore - face.score) <= 1 && (face.score === 0 ? vasScore === 0 : true);
          const isExact = vasScore === face.score;
          return (
            <button
              key={face.score}
              type="button"
              onClick={() => setVasScore(face.score)}
              className={`flex flex-col items-center rounded-2xl border p-2.5 transition cursor-pointer ${
                isExact
                  ? 'border-[#2C6E58] bg-[#EEF6F2] shadow-sm'
                  : isNearest
                    ? 'border-[#C7DDD1] bg-[#F8FBF9]'
                    : 'border-[#E8E4DC] bg-[#FCFBF8] hover:border-[#2C6E58]/40'
              }`}
            >
              <svg viewBox="0 0 40 40" className="h-10 w-10">
                <circle
                  cx="20"
                  cy="20"
                  r="17"
                  fill="#FFFDF9"
                  stroke={face.color}
                  strokeWidth="2.2"
                />
                {/* Eyes */}
                <circle cx="14.5" cy="17" r="1.8" fill={face.color} />
                <circle cx="25.5" cy="17" r="1.8" fill={face.color} />
                {/* Eyebrows */}
                {face.brow === 'worried' && (
                  <>
                    <line x1="11" y1="13" x2="16" y2="11.5" stroke={face.color} strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="29" y1="13" x2="24" y2="11.5" stroke={face.color} strokeWidth="1.5" strokeLinecap="round" />
                  </>
                )}
                {(face.brow === 'tense' || face.brow === 'severe') && (
                  <>
                    <line x1="11" y1="12" x2="17" y2="14" stroke={face.color} strokeWidth="1.7" strokeLinecap="round" />
                    <line x1="29" y1="12" x2="23" y2="14" stroke={face.color} strokeWidth="1.7" strokeLinecap="round" />
                  </>
                )}
                {/* Mouth */}
                <path
                  d={face.mouth}
                  fill="none"
                  stroke={face.color}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <span className="mt-1 text-[11px] font-semibold text-[#3C4B45]">{face.label}</span>
            </button>
          );
        })}
      </div>

      {/* VAS 0-10 Slider */}
      <div className="space-y-3 rounded-2xl border border-[#EAE6DD] bg-[#FAF9F5] p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#5C6A65]">视觉模拟评分（VAS）滑动微调</span>
          <span
            className={`rounded-full border px-3 py-0.5 text-xs font-bold tabular-nums ${vasDesc.colorClass}`}
          >
            {vasDesc.label}
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={10}
          step={1}
          value={vasScore}
          onChange={(e) => setVasScore(Number(e.target.value))}
          className="vas-slider w-full"
          style={{
            background:
              'linear-gradient(90deg, #2C6E58 0%, #5A9A6E 30%, #D49A4A 55%, #C8564B 80%, #9E2626 100%)',
          }}
        />

        <div className="flex justify-between text-[11px] font-medium text-[#6C7A75] tabular-nums px-0.5">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setVasScore(n)}
              className={`w-5 text-center rounded cursor-pointer ${
                vasScore === n ? 'font-bold text-[#1F2926] bg-white shadow-xs' : 'hover:text-[#2C6E58]'
              }`}
            >
              {n}
            </button>
          ))}
        </div>

        <div className="flex justify-between text-[11px] text-[#7D8A85]">
          <span>0 无痛 · 轻度(1-3)</span>
          <span>中度疼痛(4-6)</span>
          <span>重度疼痛(7-10)</span>
        </div>

        <p className="text-xs text-[#4C5C56] pt-1 border-t border-[#EAE6DD]">{vasDesc.vrsText}</p>
      </div>

      {/* Pain Change Confirmation */}
      <div className="space-y-2.5">
        <div className="text-sm font-semibold text-[#1F2926]">
          与训练前相比，当前颈部疼痛或不适是否有加重？
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {(
            [
              { key: 'better_or_same', label: '无加重 / 感觉更轻松' },
              { key: 'slightly_worse', label: '略有酸胀或轻微加重' },
              { key: 'markedly_worse', label: '明显加重 / 头晕或手麻' },
            ] as const
          ).map((opt) => {
            const active = painChange === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setPainChange(opt.key)}
                className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  active
                    ? opt.key === 'markedly_worse'
                      ? 'border-[#B83B3B] bg-[#FCEAEA] text-[#9A2727]'
                      : 'border-[#2C6E58] bg-[#EEF6F2] text-[#1D5542]'
                    : 'border-[#E2DED6] bg-white text-[#4A5853] hover:bg-[#FAF9F5]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Note */}
      <div className="space-y-1.5">
        <label htmlFor="vas-note" className="text-xs font-semibold text-[#5C6A65]">
          本次体感备注（选填，例如：左转时略紧、做完后肩背放松）
        </label>
        <input
          id="vas-note"
          type="text"
          maxLength={80}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="记录今日体感，方便下次对比或复诊反馈"
          className="w-full rounded-xl border border-[#DDD8CE] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1F2926] focus:border-[#2C6E58] focus:bg-white focus:outline-none"
        />
      </div>

      {/* Safety Alert if Severe or Markedly Worse */}
      {needsClinicAlert && (
        <div className="rounded-2xl border border-[#E5AAAA] bg-[#FDF2F2] p-4 text-xs leading-relaxed text-[#8E2525] space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-sm">
            <AlertTriangle className="h-4.5 w-4.5 shrink-0" />
            <span>安全提示：请暂停后续训练并关注线下就诊</span>
          </div>
          <p>
            您记录的疼痛较重或训练后出现明显加重/头晕手麻。请立即休息，切勿继续加练；建议前往{' '}
            <strong>
              {CLINIC_REFERRAL_INFO.hospitalName} {CLINIC_REFERRAL_INFO.departments}
            </strong>
            （或当地医院康复科/骨科）进行面对面评估。
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={() => onSubmit(vasScore, painChange, note.trim())}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2C6E58] px-6 py-3.5 text-base font-semibold text-white shadow-[0_6px_18px_rgba(44,110,88,0.22)] hover:bg-[#235947] transition cursor-pointer"
      >
        <CheckCircle2 className="h-5 w-5" />
        <span>保存疼痛自评并生成今日完成记录</span>
      </button>
    </div>
  );
};
