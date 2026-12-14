import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { CLINIC_REFERRAL_INFO } from '../data/ndiScale';
import { PainChangeStatus } from '../types/clinical';
import { describeVAS } from '../utils/scoring';

interface VASPainModalProps {
  title?: string;
  subtitle?: string;
  onSubmit: (
    vasScore: number,
    painChange: PainChangeStatus,
    note: string,
    discomfortFeedback: string[]
  ) => void;
}

const DISCOMFORT_FEEDBACK_OPTIONS = [
  '做完很轻松，无不适',
  '后颈部略酸紧',
  '双侧肩背发紧',
  '仰头/转头时牵拉感',
  '轻微头晕或发胀',
  '手臂麻木或放射痛',
];

const FACE_LEVELS = [
  { score: 0, label: '0 无痛', mouth: 'M 14 27 Q 20 33 26 27', brow: 'flat', color: '#6F9E68' },
  { score: 2, label: '2 轻痛', mouth: 'M 15 28 Q 20 30 25 28', brow: 'soft', color: '#3C6E8A' },
  { score: 4, label: '4 略痛', mouth: 'M 15 29 L 25 29', brow: 'slight', color: '#C99B3E' },
  { score: 6, label: '6 中痛', mouth: 'M 15 31 Q 20 27 25 31', brow: 'worried', color: '#D47847' },
  { score: 8, label: '8 很痛', mouth: 'M 14 32 Q 20 25 26 32', brow: 'tense', color: '#C85C54' },
  { score: 10, label: '10 剧痛', mouth: 'M 13 33 Q 20 24 27 33', brow: 'severe', color: '#963B35' },
];

export const VASPainModal: React.FC<VASPainModalProps> = ({
  title = '练后体感与不适反馈',
  subtitle = '快速记录疼痛评分与做完后的体感，帮助追踪安全与改善。',
  onSubmit,
}) => {
  const [vasScore, setVasScore] = useState<number>(1);
  const [painChange, setPainChange] = useState<PainChangeStatus>('better_or_same');
  const [discomfortFeedback, setDiscomfortFeedback] = useState<string[]>(['做完很轻松，无不适']);
  const [note, setNote] = useState('');

  const toggleFeedback = (opt: string) => {
    if (opt === '做完很轻松，无不适') {
      setDiscomfortFeedback(['做完很轻松，无不适']);
      return;
    }
    setDiscomfortFeedback((prev) => {
      const cleaned = prev.filter((x) => x !== '做完很轻松，无不适');
      const next = cleaned.includes(opt)
        ? cleaned.filter((x) => x !== opt)
        : [...cleaned, opt];
      return next.length === 0 ? ['做完很轻松，无不适'] : next;
    });
  };

  const vasDesc = describeVAS(vasScore);
  const hasAlertSymptom =
    discomfortFeedback.includes('手臂麻木或放射痛') ||
    discomfortFeedback.includes('轻微头晕或发胀');
  const needsClinicAlert = vasScore >= 7 || painChange === 'markedly_worse' || hasAlertSymptom;

  return (
    <div className="rounded-3xl border border-[#E6E1D5] bg-white p-5 sm:p-7 space-y-6">
      <div>
        <span className="inline-flex rounded-lg bg-[#E8F1F5] px-3 py-1 text-xs font-semibold text-[#23495E]">
          临床收尾记录
        </span>
        <h2 className="mt-2 text-xl font-bold text-[#2B2A27]">{title}</h2>
        <p className="mt-1 text-xs sm:text-sm text-[#625F58]">{subtitle}</p>
      </div>

      {/* 6 Expressive Faces */}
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
                  ? 'border-[#3C6E8A] bg-[#E8F1F5]/75 shadow-xs'
                  : isNearest
                    ? 'border-[#CEE0EA] bg-[#FAF9F4]'
                    : 'border-[#E6E1D5] bg-[#FAF9F4]/60 hover:bg-white'
              }`}
            >
              <svg viewBox="0 0 40 40" className="h-10 w-10">
                <circle cx="20" cy="20" r="17" fill="#FAF9F4" stroke={face.color} strokeWidth="2" />
                <circle cx="14.5" cy="17" r="1.8" fill={face.color} />
                <circle cx="25.5" cy="17" r="1.8" fill={face.color} />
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
                <path d={face.mouth} fill="none" stroke={face.color} strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span className="mt-1 text-[11px] font-semibold text-[#3F3D38]">{face.label}</span>
            </button>
          );
        })}
      </div>

      {/* VAS 0-10 Slider */}
      <div className="space-y-3 rounded-2xl bg-[#F2EFE5] p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#58554E]">视觉模拟评分（VAS）滑动微调</span>
          <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold tabular-nums ${vasDesc.colorClass}`}>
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
              'linear-gradient(90deg, #7FA876 0%, #3C6E8A 32%, #E5B952 58%, #D47847 80%, #C85C54 100%)',
          }}
        />

        <div className="flex justify-between text-[11px] font-medium text-[#7D786F] tabular-nums px-0.5">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setVasScore(n)}
              className={`w-5 text-center rounded cursor-pointer ${
                vasScore === n ? 'font-bold text-[#2B2A27] bg-white shadow-xs' : 'hover:text-[#3C6E8A]'
              }`}
            >
              {n}
            </button>
          ))}
        </div>

        <div className="flex justify-between text-[11px] text-[#8E897F]">
          <span>0 无痛 · 轻度(1-3)</span>
          <span>中度疼痛(4-6)</span>
          <span>重度疼痛(7-10)</span>
        </div>

        <p className="text-xs text-[#55524B] pt-1.5 border-t border-[#E2DDD1]">{vasDesc.vrsText}</p>
      </div>

      {/* Pain Change Confirmation */}
      <div className="space-y-2.5">
        <div className="text-sm font-semibold text-[#2B2A27]">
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
                      ? 'border-[#C85C54] bg-[#FBF0EE] text-[#963B35]'
                      : 'border-[#3C6E8A] bg-[#E8F1F5] text-[#23495E]'
                    : 'border-[#E6E1D5] bg-[#FAF9F4] text-[#58554E] hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Post-Training Discomfort Area Feedback (Yang Yiqi) */}
      <div className="space-y-2.5">
        <div className="text-sm font-semibold text-[#2B2A27]">
          做完后体验 / 哪里不适？（可多选）
        </div>
        <div className="flex flex-wrap gap-2">
          {DISCOMFORT_FEEDBACK_OPTIONS.map((opt) => {
            const active = discomfortFeedback.includes(opt);
            const isDanger = opt === '手臂麻木或放射痛' || opt === '轻微头晕或发胀';
            return (
              <button
                key={opt}
                type="button"
                onClick={() => toggleFeedback(opt)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? isDanger
                      ? 'border-[#C85C54] bg-[#FBF0EE] text-[#963B35]'
                      : opt === '做完很轻松，无不适'
                        ? 'border-[#7FA876] bg-[#EAF3E7] text-[#315434]'
                        : 'border-[#E5C66D] bg-[#F4D57A] text-[#352A14]'
                    : 'border-[#E6E1D5] bg-[#FAF9F4] text-[#58554E] hover:bg-white'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Note */}
      <div className="space-y-1.5">
        <label htmlFor="vas-note" className="text-xs font-semibold text-[#625F58]">
          补充感受（选填）
        </label>
        <input
          id="vas-note"
          type="text"
          maxLength={80}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="例如：左转时略紧、做完后肩背放松"
          className="w-full rounded-xl border border-[#E6E1D5] bg-[#FAF9F4] px-3.5 py-2.5 text-sm text-[#2B2A27] focus:border-[#3C6E8A] focus:bg-white focus:outline-none"
        />
      </div>

      {needsClinicAlert && (
        <div className="rounded-2xl border border-[#EACBC6] bg-[#FBF0EE] p-4 text-xs leading-relaxed text-[#963B35] space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-sm">
            <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-[#C85C54]" />
            <span>安全提示：请暂停后续训练并关注线下就诊</span>
          </div>
          <p>
            您记录了较重疼痛或头晕/手麻等不适。请立即休息，切勿继续加练；建议前往{' '}
            <strong>
              {CLINIC_REFERRAL_INFO.hospitalName} {CLINIC_REFERRAL_INFO.departments}
            </strong>
            进行面对面评估。
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={() => onSubmit(vasScore, painChange, note.trim(), discomfortFeedback)}
        className="btn-ink inline-flex w-full items-center justify-center gap-2 px-6 py-3.5 text-[15.5px] font-medium cursor-pointer"
      >
        <CheckCircle2 className="h-5 w-5" />
        <span>保存体验反馈并计入今日打卡</span>
      </button>
    </div>
  );
};
