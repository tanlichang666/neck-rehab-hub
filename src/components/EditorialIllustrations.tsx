import React from 'react';
import { NDIDisabilityLevel } from '../types/clinical';

/**
 * 颈享安康 × 广医五院「山羽」温柔水彩治愈插画库
 * - 主视觉：温柔水彩治愈插画（超轻量 WebP，与 #FAF9F4 宣纸底色无缝融边）+ 原创 IP「山羽」互动陪伴
 * - 辅助微插画：无生硬黑粗描边，采用柔和水彩晕染与低饱和矿石色调
 */

interface HomePostureIllustrationProps {
  relaxed: boolean;
  className?: string;
}

export const HomePostureIllustration: React.FC<HomePostureIllustrationProps> = ({
  relaxed,
  className = '',
}) => {
  return (
    <div className={`relative w-full max-w-[344px] aspect-[10/9] mx-auto select-none ${className}`}>
      {/* ================= STATE A: 久坐微疲 · 山羽轻唤 ================= */}
      <div
        className={`absolute inset-0 transition-all duration-500 ease-out ${
          relaxed ? 'opacity-0 scale-[0.985] pointer-events-none' : 'opacity-100 scale-100'
        }`}
      >
        <img
          src="./art/home-watercolor-tired.webp"
          alt="温柔水彩治愈插画：久坐后轻抚颈部微疲状态"
          width={720}
          height={648}
          loading="eager"
          decoding="async"
          className="h-full w-full object-contain pointer-events-none"
        />

        {/* Delicate Watercolor Breeze Trail Leading From Shanyu */}
        <svg
          viewBox="0 0 360 324"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path
            d="M 278 118 C 266 144 242 154 222 148"
            stroke="#5D8DA8"
            strokeWidth="1.6"
            strokeDasharray="3.5 4.5"
            strokeLinecap="round"
            opacity="0.52"
          />
          <path
            d="M 268 130 C 258 152 238 162 220 158"
            stroke="#D98B5F"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.4"
          />
          <circle cx="256" cy="84" r="2.2" fill="#F4D57A" opacity="0.85" />
          <circle cx="316" cy="116" r="1.8" fill="#6F9AB2" opacity="0.65" />
        </svg>

        {/* Real Floating Shanyu IP Mascot Gently Nudging Character on Upper-Right */}
        <img
          src="./ip/shanyu-side.webp"
          alt="山羽精灵轻唤护颈"
          className="animate-breathe pointer-events-none absolute right-[5%] top-[8%] h-[82px] w-auto object-contain drop-shadow-[0_8px_18px_rgba(60,110,138,0.18)]"
        />
      </div>

      {/* ================= STATE B: 坐直微收下巴 · 山羽微风舒颈 ================= */}
      <div
        className={`absolute inset-0 transition-all duration-500 ease-out ${
          relaxed ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.015] pointer-events-none'
        }`}
      >
        <img
          src="./art/home-watercolor-relaxed.webp"
          alt="温柔水彩治愈插画：坐直微收下巴舒展放松状态"
          width={720}
          height={648}
          loading="eager"
          decoding="async"
          className="h-full w-full object-contain pointer-events-none"
        />

        {/* Soft Luminous Watercolor Sparkles Accompanying Shanyu */}
        <svg
          viewBox="0 0 360 324"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path
            d="M 244 74 L 245.6 68.5 L 247.2 74 L 252.5 75.6 L 247.2 77.2 L 245.6 82.5 L 244 77.2 L 238.5 75.6 Z"
            fill="#F0C45A"
            opacity="0.85"
          />
          <path
            d="M 322 108 L 323.2 104 L 324.4 108 L 328.4 109.2 L 324.4 110.4 L 323.2 114.4 L 322 110.4 L 318 109.2 Z"
            fill="#5D9BC0"
            opacity="0.72"
          />
          <circle cx="268" cy="134" r="2.2" fill="#7FA876" opacity="0.65" />
        </svg>

        {/* Real Shanyu IP Smiling Happily Overhead-Right */}
        <img
          src="./ip/shanyu-front.webp"
          alt="山羽精灵微笑陪伴"
          className="animate-breathe pointer-events-none absolute right-[4%] top-[5%] h-[82px] w-auto object-contain drop-shadow-[0_8px_18px_rgba(244,185,66,0.26)]"
        />
      </div>
    </div>
  );
};

/**
 * Splash / Welcome Screen Centerpiece — Real Shanyu IP Floating in Soft Watercolor Halo
 */
export const SplashWelcomeIllustration: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`relative mx-auto flex h-[220px] w-[260px] items-center justify-center select-none ${className}`}>
    <svg
      viewBox="0 0 260 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <radialGradient id="splashWarmWash" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDF3D7" stopOpacity="0.95" />
          <stop offset="68%" stopColor="#F3EFE3" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#FAF9F4" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="splashBlueWash" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#D6E8F1" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#FAF9F4" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft Translucent Watercolor Washes */}
      <circle cx="130" cy="112" r="94" fill="url(#splashWarmWash)" />
      <circle cx="164" cy="86" r="52" fill="url(#splashBlueWash)" />

      {/* Delicate Watercolor Ribbon Curves */}
      <ellipse
        cx="130"
        cy="116"
        rx="94"
        ry="34"
        transform="rotate(-14 130 116)"
        stroke="#5D8DA8"
        strokeWidth="1.5"
        strokeDasharray="4 5"
        opacity="0.45"
      />
      <path
        d="M 48 142 C 74 172 184 174 214 132"
        stroke="#DC9166"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.42"
      />

      {/* Lineless Watercolor Cloud & Eucalyptus Leaf */}
      <path
        d="M 32 96 C 32 89 39 86 45 88 C 49 81 60 82 63 89 C 69 89 72 94 70 99 L 32 99 Z"
        fill="#FFFFFF"
        opacity="0.88"
      />
      <path
        d="M 196 164 C 206 153 220 153 224 162 C 216 171 204 172 196 164 Z"
        fill="#CFE2CA"
        opacity="0.88"
      />
      <path
        d="M 200 164 Q 211 161 221 161"
        stroke="#7FA876"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Soft Gold & Porcelain-Blue Sparkles */}
      <path d="M 206 60 L 208 53 L 210 60 L 217 62 L 210 64 L 208 71 L 206 64 L 199 62 Z" fill="#F2C65E" opacity="0.9" />
      <path d="M 54 152 L 55.5 147 L 57 152 L 62 153.5 L 57 155 L 55.5 160 L 54 155 L 49 153.5 Z" fill="#5D9BC0" opacity="0.82" />
      <circle cx="192" cy="48" r="2.2" fill="#DC9166" opacity="0.6" />
    </svg>

    {/* Real Shanyu Front Mascot Floating Gently */}
    <img
      src="./ip/shanyu-front.webp"
      alt="广医五院山羽 IP 精灵"
      className="animate-breathe relative z-10 h-[142px] w-auto object-contain drop-shadow-[0_12px_22px_rgba(60,110,138,0.18)]"
    />
  </div>
);

/**
 * Peeled Paper Sticker Badge for Assessment Result Card
 */
interface PeeledStickerBadgeProps {
  level: NDIDisabilityLevel;
  size?: number;
}

const STICKER_THEMES: Record<
  NDIDisabilityLevel,
  { fill: string; rim: string; peel: string; ink: string; mood: 'happy' | 'calm' | 'thoughtful' | 'care' }
> = {
  none_prevent: {
    fill: '#92BF77',
    rim: '#6F9C56',
    peel: '#598243',
    ink: '#2A4020',
    mood: 'happy',
  },
  mild: {
    fill: '#8AB2C6',
    rim: '#628DA3',
    peel: '#4A7287',
    ink: '#1E3947',
    mood: 'calm',
  },
  moderate: {
    fill: '#F2CA6C',
    rim: '#D6A641',
    peel: '#BA8B2C',
    ink: '#453112',
    mood: 'thoughtful',
  },
  moderate_severe: {
    fill: '#DF9B92',
    rim: '#BE756B',
    peel: '#9F584F',
    ink: '#4D221D',
    mood: 'care',
  },
};

export const PeeledStickerBadge: React.FC<PeeledStickerBadgeProps> = ({ level, size = 68 }) => {
  const t = STICKER_THEMES[level];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 76 76"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_6px_12px_rgba(43,42,39,0.12)] select-none"
      aria-hidden="true"
    >
      <path
        d="M 38 7 C 55.12 7 69 20.88 69 38 C 69 42.4 68.1 46.5 66.4 50.3 L 49.5 67.2 C 45.9 68.4 42.0 69 38 69 C 20.88 69 7 55.12 7 38 C 7 20.88 20.88 7 38 7 Z"
        fill={t.fill}
        stroke={t.rim}
        strokeWidth="2.4"
      />
      <circle cx="38" cy="38" r="24.5" stroke="#FFFFFF" strokeWidth="1" opacity="0.28" />

      {t.mood === 'happy' || t.mood === 'calm' ? (
        <>
          <path d="M 27 29.5 Q 29.5 27.5 32 29.5" stroke={t.ink} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M 44 29.5 Q 46.5 27.5 49 29.5" stroke={t.ink} strokeWidth="1.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <line x1="26" y1="30" x2="32" y2="28.5" stroke={t.ink} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="50" y1="30" x2="44" y2="28.5" stroke={t.ink} strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}

      <circle cx="29.5" cy="36" r="2.1" fill={t.ink} />
      <circle cx="46.5" cy="36" r="2.1" fill={t.ink} />

      <line x1="22.5" y1="40.5" x2="25.5" y2="40.5" stroke={t.ink} strokeWidth="1.3" strokeLinecap="round" opacity="0.45" />
      <line x1="50.5" y1="40.5" x2="53.5" y2="40.5" stroke={t.ink} strokeWidth="1.3" strokeLinecap="round" opacity="0.45" />

      {t.mood === 'happy' && (
        <path d="M 33.5 42.5 Q 38 47.5 42.5 42.5" stroke={t.ink} strokeWidth="1.9" strokeLinecap="round" />
      )}
      {t.mood === 'calm' && (
        <path d="M 34 43 Q 38 45.8 42 43" stroke={t.ink} strokeWidth="1.9" strokeLinecap="round" />
      )}
      {t.mood === 'thoughtful' && (
        <path d="M 34 44 Q 38 43.2 42 44" stroke={t.ink} strokeWidth="1.9" strokeLinecap="round" />
      )}
      {t.mood === 'care' && (
        <path d="M 34 45.5 Q 38 42.5 42 45.5" stroke={t.ink} strokeWidth="1.9" strokeLinecap="round" />
      )}

      <path
        d="M 49.5 67.2 C 50.8 57.5 53.5 52.8 66.4 50.3 C 62.6 58.6 56.8 64.2 49.5 67.2 Z"
        fill={t.peel}
      />
      <path
        d="M 49.5 67.2 C 51.2 58.6 54.4 54.2 66.4 50.3"
        stroke={t.rim}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
};

/**
 * Soft Lineless Watercolor Spot Illustrations for Games Picker Cards
 */
export const GameSpotIllustration: React.FC<{ type: 'starfighter' | 'mckenzie' }> = ({ type }) => {
  if (type === 'starfighter') {
    return (
      <svg viewBox="0 0 88 76" fill="none" className="h-16 w-19 shrink-0 select-none" aria-hidden="true">
        <defs>
          <radialGradient id="sfHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FCEBB9" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FDF5DE" stopOpacity="0.15" />
          </radialGradient>
        </defs>
        <circle cx="46" cy="38" r="32" fill="url(#sfHalo)" />
        <path
          d="M 14 52 C 26 24 58 14 78 24"
          stroke="#5D8DA8"
          strokeWidth="1.4"
          strokeDasharray="3 4"
          strokeLinecap="round"
          opacity="0.65"
        />
        <circle cx="67" cy="24" r="7.5" fill="#CFE2EC" opacity="0.92" />
        <circle cx="65" cy="22" r="2.2" fill="#FFFFFF" opacity="0.65" />
        <g transform="translate(42, 39) rotate(-24)">
          <path d="M 0 -19 L 12 10 L 0 5 L -12 10 Z" fill="#F2C864" />
          <path d="M 0 -19 L 0 5 L 12 10 Z" fill="#DA8959" opacity="0.65" />
          <circle cx="0" cy="-3" r="3.2" fill="#FAF9F4" />
          <circle cx="0" cy="14" r="2.1" fill="#D47847" opacity="0.8" />
          <circle cx="0" cy="20" r="1.4" fill="#D47847" opacity="0.45" />
        </g>
        <path d="M 22 24 L 22 30 M 19 27 L 25 27" stroke="#DC9166" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 88 76" fill="none" className="h-16 w-19 shrink-0 select-none" aria-hidden="true">
      <defs>
        <radialGradient id="mkHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#D7E9F2" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#E8F1F5" stopOpacity="0.15" />
        </radialGradient>
      </defs>
      <circle cx="44" cy="38" r="32" fill="url(#mkHalo)" />
      {/* Gentle Botanical Spine & Posture Wave (Lineless Watercolor) */}
      <circle cx="44" cy="38" r="21" fill="#EAF3E7" opacity="0.68" />
      <path
        d="M 44 16 C 42 26 46 36 44 46 C 43 52 44 58 44 62"
        stroke="#3C6E8A"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.72"
      />
      {/* 5 Clinical Sequence Nodes Along Gentle Curve */}
      <circle cx="44" cy="19" r="3.5" fill="#F4D57A" />
      <circle cx="43.5" cy="29.5" r="3" fill="#6F9AB2" />
      <circle cx="44.5" cy="39.5" r="3.2" fill="#7FA876" />
      <circle cx="44" cy="49.5" r="3" fill="#6F9AB2" opacity="0.8" />
      <circle cx="44" cy="59" r="2.6" fill="#D47847" opacity="0.78" />
      {/* Delicate Watercolor Eucalyptus Leaves Embracing Axis */}
      <path d="M 38 44 C 27 42 24 34 30 30 C 36 32 38 38 38 44 Z" fill="#9AC091" opacity="0.82" />
      <path d="M 50 34 C 60 32 64 24 58 20 C 52 22 50 28 50 34 Z" fill="#8AB2C6" opacity="0.78" />
      <path d="M 65 44 L 56 44 M 59.5 41 L 56 44 L 59.5 47" stroke="#3C6E8A" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
    </svg>
  );
};

/**
 * Soft Watercolor Vignette for Hospital Science & Education Header
 */
export const HospitalEduBannerArt: React.FC = () => (
  <svg viewBox="0 0 84 68" fill="none" className="h-15 w-18 shrink-0 select-none" aria-hidden="true">
    <defs>
      <radialGradient id="eduHalo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#D8E9F2" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#E8F1F5" stopOpacity="0.1" />
      </radialGradient>
    </defs>
    <circle cx="46" cy="34" r="29" fill="url(#eduHalo)" />
    <path
      d="M 16 22 C 26 19 36 21 42 25 C 48 21 58 19 68 22 L 68 52 C 58 49 48 51 42 55 C 36 51 26 49 16 52 Z"
      fill="#FAF9F4"
      stroke="#A8B8C2"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <line x1="42" y1="25" x2="42" y2="55" stroke="#C5D2DA" strokeWidth="1.2" />
    <line x1="23" y1="30" x2="36" y2="30" stroke="#DC9166" strokeWidth="1.9" strokeLinecap="round" opacity="0.88" />
    <line x1="23" y1="36" x2="35" y2="36" stroke="#8FA9B8" strokeWidth="1.5" strokeLinecap="round" opacity="0.75" />
    <line x1="23" y1="42" x2="33" y2="42" stroke="#8FA9B8" strokeWidth="1.5" strokeLinecap="round" opacity="0.75" />
    <circle cx="55" cy="36" r="8" fill="#F4D57A" opacity="0.92" />
    <path d="M 53 32.8 L 58.8 36 L 53 39.2 Z" fill="#5A4520" />
    <path d="M 65 15 C 71 10 76 11 75 17 C 70 19 66 18 65 15 Z" fill="#8FB886" opacity="0.88" />
  </svg>
);
