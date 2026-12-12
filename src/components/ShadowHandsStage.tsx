import React from 'react';

interface ShadowHandsOverlayProps {
  banished: boolean;
}

/**
 * 饥荒暗影黑手互动 SVG 装饰：
 * 默认从左右暗影边缘探爪悄悄伸向屏幕；用户点击「收下巴赶跑黑手」后惊慌缩回暗影深处！
 */
export const ShadowHandsOverlay: React.FC<ShadowHandsOverlayProps> = ({ banished }) => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
      {/* Left Creeping Shadow Hand */}
      <svg
        viewBox="0 0 220 150"
        className={`absolute -left-5 top-1/2 -translate-y-1/2 w-32 sm:w-44 transition-all duration-700 ${
          banished
            ? '-translate-x-28 opacity-0 scale-90'
            : 'translate-x-0 opacity-90 animate-shadow-left'
        }`}
        aria-hidden="true"
      >
        <g fill="#0A0807" stroke="#2D241E" strokeWidth="1.5">
          {/* Wispy shadow arm */}
          <path d="M -10 64 Q 45 55 95 66 Q 112 70 124 64 L 116 90 Q 65 88 -10 96 Z" />
          {/* Spindly sketchy fingers */}
          <path d="M 116 66 Q 152 46 184 52 Q 160 58 134 70 Z" />
          <path d="M 122 72 Q 168 62 198 72 Q 168 74 136 78 Z" />
          <path d="M 122 80 Q 164 82 188 94 Q 160 90 132 86 Z" />
          <path d="M 114 86 Q 144 98 160 112 Q 138 104 116 94 Z" />
          {/* Little smoke wisps */}
          <circle cx="152" cy="40" r="3" opacity="0.55" />
          <circle cx="176" cy="108" r="2.5" opacity="0.45" />
          <path
            d="M 48 56 Q 68 42 86 48"
            fill="none"
            stroke="#16120F"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      </svg>

      {/* Right Creeping Shadow Hand */}
      <svg
        viewBox="0 0 220 150"
        className={`absolute -right-5 top-1/3 -translate-y-1/2 w-32 sm:w-44 transition-all duration-700 ${
          banished
            ? 'translate-x-28 opacity-0 scale-90'
            : 'translate-x-0 opacity-85 animate-shadow-right'
        }`}
        aria-hidden="true"
      >
        <g fill="#0A0807" stroke="#2D241E" strokeWidth="1.5" transform="scale(-1,1) translate(-220,0)">
          <path d="M -10 64 Q 45 55 95 66 Q 112 70 124 64 L 116 90 Q 65 88 -10 96 Z" />
          <path d="M 116 66 Q 152 46 184 52 Q 160 58 134 70 Z" />
          <path d="M 122 72 Q 168 62 198 72 Q 168 74 136 78 Z" />
          <path d="M 122 80 Q 164 82 188 94 Q 160 90 132 86 Z" />
          <path d="M 114 86 Q 144 98 160 112 Q 138 104 116 94 Z" />
          <circle cx="164" cy="44" r="2.8" opacity="0.5" />
        </g>
      </svg>
    </div>
  );
};

interface SurvivalDialProps {
  label: string;
  value: number;
  icon: string;
  color: string;
  subtitle: string;
}

/**
 * 饥荒经典圆形状态表盘（颈椎耐久 / 理智值 SAN / 营火暖意）
 */
export const SurvivalDial: React.FC<SurvivalDialProps> = ({
  label,
  value,
  icon,
  color,
  subtitle,
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  const r = 24;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - clamped / 100);

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[#453A2D] bg-[#1A1613]/92 px-3.5 py-2.5 shadow-[3px_4px_0_rgba(0,0,0,0.55)]">
      <div className="relative h-14 w-14 shrink-0">
        <svg viewBox="0 0 60 60" className="h-14 w-14 -rotate-90">
          <circle cx="30" cy="30" r={r} fill="#120F0D" stroke="#362E25" strokeWidth="5" />
          <circle
            cx="30"
            cy="30"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-lg select-none">
          {icon}
        </div>
      </div>
      <div className="min-w-0">
        <div className="flex items-baseline gap-1.5">
          <span className="text-xs font-bold text-[#EFE3C8]">{label}</span>
          <span className="text-sm font-extrabold tabular-nums" style={{ color }}>
            {clamped}%
          </span>
        </div>
        <div className="text-[11px] text-[#A89A82] truncate">{subtitle}</div>
      </div>
    </div>
  );
};
