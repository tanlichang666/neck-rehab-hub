import React from 'react';
import { NDIDisabilityLevel } from '../types/clinical';

/**
 * 颈享安康 × 广医五院「山羽」原创绘本简笔动漫风插画库
 * - 画风：暖棕细描边日系治愈绘本动漫风 + 广医五院原创 IP「山羽」轻量化透明 WebP（仅 ~23KB）
 * - 完全原创构图，告别扁平办公椅人像，轻触人物即可触发「山羽微风舒颈」互动彩蛋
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
    <div className={`relative w-full max-w-[330px] aspect-[10/9] mx-auto select-none ${className}`}>
      {/* ================= STATE A: 久坐微疲 · 山羽轻唤 ================= */}
      <div
        className={`absolute inset-0 transition-all duration-350 ease-out ${
          relaxed ? 'opacity-0 scale-[0.97] pointer-events-none' : 'opacity-100 scale-100'
        }`}
      >
        <svg
          viewBox="0 0 360 324"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="绘本动漫风久坐护颈插画"
          className="h-full w-full"
        >
          {/* Soft Storybook Arch Window & Warm Morning Sky */}
          <path
            d="M 62 276 L 62 150 C 62 78 114 34 180 34 C 246 34 298 78 298 150 L 298 276 Z"
            fill="#F3EFE3"
          />
          <path
            d="M 74 276 L 74 152 C 74 88 120 48 180 48 C 240 48 286 88 286 152 L 286 276"
            stroke="#DFD8C8"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* Soft Storybook Clouds inside Window */}
          <path
            d="M 92 106 C 92 98 100 94 108 96 C 113 88 127 89 130 98 C 138 98 142 104 140 110 L 92 110 Z"
            fill="#FAF9F4"
            opacity="0.92"
          />
          <circle cx="238" cy="88" r="16" fill="#F4D57A" opacity="0.52" />

          {/* Delicate Storybook Wind Ribbon Trail Leading From Shanyu */}
          <path
            d="M 272 138 C 266 168 238 180 218 172"
            stroke="#3C6E8A"
            strokeWidth="1.8"
            strokeDasharray="4 4"
            strokeLinecap="round"
            opacity="0.6"
          />
          <path
            d="M 262 152 C 254 176 232 187 214 182"
            stroke="#D47847"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.5"
          />

          {/* ===== Healing Storybook-Anime Protagonist (Front-3/4 Bust, Touching Neck) ===== */}
          <g className="animate-breathe">
            {/* Cozy Cream Knit Cardigan Shoulders */}
            <path
              d="M 100 274 C 103 226 124 202 162 200 C 198 198 223 224 228 274 Z"
              fill="#FAF7EE"
              stroke="#3A3530"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Soft Porcelain-Blue Sailor/Shawl Collar (Echoing Shanyu's Blue) */}
            <path
              d="M 136 202 L 163 230 L 191 202 C 180 198 148 198 136 202 Z"
              fill="#86A9BC"
              stroke="#3A3530"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Warm Apricot Ribbon Tie at Collar */}
            <path
              d="M 157 224 L 169 224 L 173 242 L 163 236 L 153 242 Z"
              fill="#F3CA68"
              stroke="#3A3530"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />

            {/* Neck */}
            <path
              d="M 151 182 L 151 206 C 156 212 170 212 175 206 L 175 182 Z"
              fill="#FCE3CD"
              stroke="#3A3530"
              strokeWidth="2"
            />
            {/* Soft neck shadow under chin */}
            <path d="M 152 192 Q 163 198 174 192 L 174 185 L 152 185 Z" fill="#E8C2A2" opacity="0.65" />

            {/* Right Hand Gently Reaching Up to Massage Side/Back of Neck */}
            <path
              d="M 206 254 C 218 236 218 206 204 192 C 197 185 186 187 183 194 C 180 201 186 208 192 212 L 191 246"
              fill="#FAF7EE"
              stroke="#3A3530"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 183 191 C 177 190 173 195 176 200 C 179 205 187 205 192 201"
              fill="#FCE3CD"
              stroke="#3A3530"
              strokeWidth="1.9"
              strokeLinecap="round"
            />

            {/* Slightly Tilted Anime Head (Cute Tired Pose) */}
            <g transform="translate(163, 146) rotate(-6)">
              {/* Fluffy Back Hair Silhouette */}
              <path
                d="M -46 -4 C -52 -36 -30 -60 2 -60 C 34 -60 52 -34 46 -2 C 48 16 42 32 32 38 L -34 38 C -44 30 -48 14 -46 -4 Z"
                fill="#483D37"
                stroke="#3A3530"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              {/* Cute Ears */}
              <circle cx="-39" cy="8" r="7.5" fill="#FCE3CD" stroke="#3A3530" strokeWidth="1.9" />
              <circle cx="39" cy="8" r="7.5" fill="#FCE3CD" stroke="#3A3530" strokeWidth="1.9" />

              {/* Soft Rounded Storybook-Anime Face */}
              <path
                d="M -38 -12 C -38 -40 -22 -48 0 -48 C 22 -48 38 -40 38 -12 C 38 18 22 36 0 36 C -22 36 -38 18 -38 -12 Z"
                fill="#FFF1E4"
                stroke="#3A3530"
                strokeWidth="2.1"
              />

              {/* Layered Soft Anime Bangs */}
              <path
                d="M -41 -12 C -42 -42 -20 -56 2 -56 C 24 -56 42 -40 41 -10 C 34 -22 25 -26 20 -14 C 15 -26 6 -28 0 -13 C -7 -27 -17 -26 -22 -14 C -28 -25 -36 -22 -41 -12 Z"
                fill="#483D37"
                stroke="#3A3530"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Subtle warm hair gloss */}
              <path d="M -18 -38 Q -4 -44 12 -39" stroke="#7A6B62" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />

              {/* Expressive Cute Anime Tired Face */}
              {/* Soft worried brows */}
              <path d="M -23 -9 Q -16 -12 -10 -7" stroke="#3A3530" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M 10 -7 Q 16 -12 23 -9" stroke="#3A3530" strokeWidth="1.8" strokeLinecap="round" />
              {/* Gentle squinting tired anime eyes (> < soft style) */}
              <path d="M -22 1 Q -15 6 -10 1" stroke="#3A3530" strokeWidth="2.1" strokeLinecap="round" />
              <path d="M 10 1 Q 15 6 22 1" stroke="#3A3530" strokeWidth="2.1" strokeLinecap="round" />
              {/* Rosy storybook peach cheeks */}
              <ellipse cx="-22" cy="12" rx="6.5" ry="3.6" fill="#E89A82" opacity="0.48" />
              <ellipse cx="22" cy="12" rx="6.5" ry="3.6" fill="#E89A82" opacity="0.48" />
              {/* Cute tiny "hmm~" wavy mouth */}
              <path d="M -5 18 Q 0 15 5 18" stroke="#3A3530" strokeWidth="1.9" strokeLinecap="round" />
            </g>

            {/* Cute Anime Stiff-Neck Sparkle / Tension Swirl (Warm Terracotta) */}
            <g className="animate-pulse-soft" stroke="#D47847" strokeWidth="2" strokeLinecap="round">
              <path d="M 110 176 Q 102 184 109 192" />
              <path d="M 101 180 Q 95 186 100 192" opacity="0.7" />
              {/* Tiny anime comic sigh curl */}
              <path d="M 104 126 C 98 122 93 128 98 133 C 102 137 109 132 105 127" stroke="#8BAABB" strokeWidth="1.6" />
            </g>
          </g>

          {/* Foreground Cozy Storybook Desk Sill + Steaming Herbal Tea Cup */}
          <line x1="42" y1="274" x2="318" y2="274" stroke="#3A3530" strokeWidth="2.2" strokeLinecap="round" />
          {/* Cute Ceramic Tea Mug on Left */}
          <g transform="translate(66, 238)">
            <path d="M 2 6 L 30 6 L 28 34 C 27.5 36 25.5 36 24 36 L 8 36 C 6.5 36 4.5 36 4 34 Z" fill="#F4D57A" stroke="#3A3530" strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M 30 12 C 37 12 37 26 29 26" stroke="#3A3530" strokeWidth="1.9" strokeLinecap="round" />
            <path d="M 11 -2 Q 8 -8 12 -13" stroke="#9B968C" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 20 -3 Q 17 -9 21 -14" stroke="#9B968C" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          {/* Small Sprout Pot on Right */}
          <g transform="translate(262, 244)">
            <path d="M 4 10 L 28 10 L 25 30 L 7 30 Z" fill="#E8F1F5" stroke="#3A3530" strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M 16 10 L 16 -2" stroke="#3A3530" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M 16 2 C 8 -2 5 -10 12 -11 C 16 -9 17 -3 16 2 Z" fill="#7FA876" stroke="#3A3530" strokeWidth="1.5" />
            <path d="M 16 0 C 24 -4 27 -12 20 -13 C 16 -11 15 -5 16 0 Z" fill="#9AC091" stroke="#3A3530" strokeWidth="1.5" />
          </g>
        </svg>

        {/* Real Floating Shanyu IP Mascot Gently Nudging Character on Top-Right */}
        <img
          src="./ip/shanyu-side.webp"
          alt="山羽精灵轻唤护颈"
          className="animate-breathe pointer-events-none absolute right-[10%] top-[16%] h-[84px] w-auto object-contain drop-shadow-[0_8px_16px_rgba(60,110,138,0.2)]"
        />
      </div>

      {/* ================= STATE B: 坐直微收下巴 · 山羽微风舒颈 ================= */}
      <div
        className={`absolute inset-0 transition-all duration-350 ease-out ${
          relaxed ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.03] pointer-events-none'
        }`}
      >
        <svg
          viewBox="0 0 360 324"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="绘本动漫风坐直舒颈与山羽陪伴插画"
          className="h-full w-full"
        >
          {/* Warm Sunlit Arch Backdrop */}
          <path
            d="M 62 276 L 62 150 C 62 78 114 34 180 34 C 246 34 298 78 298 150 L 298 276 Z"
            fill="#FDF5DE"
          />
          <circle cx="180" cy="146" r="88" fill="#EAF3E7" opacity="0.58" />

          {/* Luminous Blue-Apricot Healing Wind Ribbon Encircling Shoulders (Shanyu's Ribbon Motif!) */}
          <path
            d="M 74 176 C 96 130 264 128 286 176 C 296 198 258 220 180 218 C 102 216 64 198 74 176 Z"
            stroke="#3C6E8A"
            strokeWidth="2.2"
            strokeDasharray="6 5"
            opacity="0.55"
          />
          <path
            d="M 88 192 C 122 158 238 158 272 192"
            stroke="#D47847"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.55"
          />

          {/* Floating Sage Leaves & 4-Point Gold Sparkles */}
          <path d="M 82 114 L 84 107 L 86 114 L 93 116 L 86 118 L 84 125 L 82 118 L 75 116 Z" fill="#F4B942" />
          <path d="M 274 128 L 276 122 L 278 128 L 284 130 L 278 132 L 276 138 L 274 132 L 268 130 Z" fill="#3CA4DC" />
          <path
            d="M 88 152 C 78 144 82 132 92 130 C 98 138 96 148 88 152 Z"
            fill="#9AC091"
            stroke="#3A3530"
            strokeWidth="1.4"
          />

          {/* ===== Upright Serene Storybook-Anime Protagonist ===== */}
          <g className="animate-breathe">
            {/* Open Relaxed Shoulders in Cozy Cardigan */}
            <path
              d="M 110 274 C 114 226 136 204 180 204 C 224 204 246 226 250 274 Z"
              fill="#FAF7EE"
              stroke="#3A3530"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Porcelain-Blue Collar */}
            <path
              d="M 152 204 L 180 232 L 208 204 C 194 200 166 200 152 204 Z"
              fill="#86A9BC"
              stroke="#3A3530"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Warm Apricot Ribbon Tie */}
            <path
              d="M 174 226 L 186 226 L 190 244 L 180 238 L 170 244 Z"
              fill="#F3CA68"
              stroke="#3A3530"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />

            {/* Balanced Straight Neck */}
            <path
              d="M 168 178 L 168 206 C 173 212 187 212 192 206 L 192 178 Z"
              fill="#FCE3CD"
              stroke="#3A3530"
              strokeWidth="2"
            />

            {/* Upright Balanced Anime Head */}
            <g transform="translate(180, 142)">
              {/* Back Hair */}
              <path
                d="M -46 -4 C -52 -36 -30 -60 0 -60 C 30 -60 52 -36 46 -4 C 48 14 42 30 32 36 L -32 36 C -42 30 -48 14 -46 -4 Z"
                fill="#483D37"
                stroke="#3A3530"
                strokeWidth="2.1"
              />
              <circle cx="-39" cy="8" r="7.5" fill="#FCE3CD" stroke="#3A3530" strokeWidth="1.9" />
              <circle cx="39" cy="8" r="7.5" fill="#FCE3CD" stroke="#3A3530" strokeWidth="1.9" />

              {/* Face Oval */}
              <path
                d="M -38 -12 C -38 -40 -22 -48 0 -48 C 22 -48 38 -40 38 -12 C 38 18 22 36 0 36 C -22 36 -38 18 -38 -12 Z"
                fill="#FFF1E4"
                stroke="#3A3530"
                strokeWidth="2.1"
              />

              {/* Bangs */}
              <path
                d="M -41 -12 C -42 -42 -20 -56 0 -56 C 22 -56 42 -42 41 -12 C 34 -23 25 -26 20 -14 C 15 -26 6 -28 0 -13 C -7 -27 -17 -26 -22 -14 C -28 -25 -36 -22 -41 -12 Z"
                fill="#483D37"
                stroke="#3A3530"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M -18 -38 Q 0 -45 18 -38" stroke="#7A6B62" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />

              {/* Radiant Happy Anime Smile (^ ◡ ^) */}
              <path d="M -22 -9 Q -16 -13 -10 -9" stroke="#3A3530" strokeWidth="1.7" strokeLinecap="round" />
              <path d="M 10 -9 Q 16 -13 22 -9" stroke="#3A3530" strokeWidth="1.7" strokeLinecap="round" />
              <path d="M -23 3 Q -16 -4 -9 3" stroke="#3A3530" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M 9 3 Q 16 -4 23 3" stroke="#3A3530" strokeWidth="2.2" strokeLinecap="round" />
              <ellipse cx="-23" cy="12" rx="7" ry="4" fill="#E89A82" opacity="0.52" />
              <ellipse cx="23" cy="12" rx="7" ry="4" fill="#E89A82" opacity="0.52" />
              <path
                d="M -8 15 Q 0 24 8 15"
                fill="#E88B7D"
                stroke="#3A3530"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Subtle Gentle Shoulder-Drop Arrows */}
            <g stroke="#3C6E8A" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" opacity="0.85">
              <line x1="92" y1="210" x2="92" y2="232" />
              <polyline points="87,226 92,233 97,226" />
              <line x1="268" y1="210" x2="268" y2="232" />
              <polyline points="263,226 268,233 273,226" />
            </g>
          </g>

          {/* Ground Desk Line */}
          <line x1="42" y1="274" x2="318" y2="274" stroke="#3A3530" strokeWidth="2.2" strokeLinecap="round" />
        </svg>

        {/* Real Shanyu IP Smiling Happily Overhead-Right */}
        <img
          src="./ip/shanyu-front.webp"
          alt="山羽精灵微笑陪伴"
          className="animate-breathe pointer-events-none absolute right-[8%] top-[4%] h-[82px] w-auto object-contain drop-shadow-[0_8px_16px_rgba(244,185,66,0.3)]"
        />
      </div>
    </div>
  );
};

/**
 * Splash / Welcome Screen Centerpiece — Real Shanyu IP Floating in Storybook Ribbon Wreath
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
      {/* Warm Sunlit Halo */}
      <circle cx="130" cy="112" r="80" fill="#F3EFE3" />
      <circle cx="130" cy="112" r="62" fill="#FDF5DE" opacity="0.72" />

      {/* Storybook Orbital Ribbon Curves */}
      <ellipse
        cx="130"
        cy="116"
        rx="96"
        ry="36"
        transform="rotate(-14 130 116)"
        stroke="#3C6E8A"
        strokeWidth="1.8"
        strokeDasharray="5 5"
        opacity="0.55"
      />
      <path
        d="M 48 142 C 74 172 184 174 214 132"
        stroke="#D47847"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.5"
      />

      {/* Storybook Clouds & Botanical Leaves */}
      <path
        d="M 32 96 C 32 89 39 86 45 88 C 49 81 60 82 63 89 C 69 89 72 94 70 99 L 32 99 Z"
        fill="#FAF9F4"
        stroke="#3A3530"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M 196 164 C 206 154 220 154 224 162 C 216 170 204 172 196 164 Z"
        fill="#EAF3E7"
        stroke="#3A3530"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* 4-Point Gold & Blue Sparkles */}
      <path d="M 206 60 L 208 53 L 210 60 L 217 62 L 210 64 L 208 71 L 206 64 L 199 62 Z" fill="#F4B942" />
      <path d="M 54 152 L 55.5 147 L 57 152 L 62 153.5 L 57 155 L 55.5 160 L 54 155 L 49 153.5 Z" fill="#3CA4DC" />
      <circle cx="192" cy="48" r="2.2" fill="#D47847" opacity="0.7" />
    </svg>

    {/* Real Shanyu Front Mascot Floating Gently */}
    <img
      src="./ip/shanyu-front.webp"
      alt="广医五院山羽 IP 精灵"
      className="animate-breathe relative z-10 h-[142px] w-auto object-contain drop-shadow-[0_12px_22px_rgba(60,110,138,0.2)]"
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
 * Storybook Ink-Line Spot Illustrations for Games Picker Cards
 */
export const GameSpotIllustration: React.FC<{ type: 'starfighter' | 'mckenzie' }> = ({ type }) => {
  if (type === 'starfighter') {
    return (
      <svg viewBox="0 0 88 76" fill="none" className="h-16 w-19 shrink-0 select-none" aria-hidden="true">
        <circle cx="46" cy="38" r="30" fill="#FDF5DE" />
        <path
          d="M 14 52 C 26 24 58 14 78 24"
          stroke="#3C6E8A"
          strokeWidth="1.5"
          strokeDasharray="3 4"
          strokeLinecap="round"
          opacity="0.7"
        />
        <circle cx="67" cy="24" r="7" fill="#E8F1F5" stroke="#3A3530" strokeWidth="1.6" />
        <g transform="translate(42, 39) rotate(-24)">
          <path
            d="M 0 -18 L 11 10 L 0 5 L -11 10 Z"
            fill="#F3CA68"
            stroke="#3A3530"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M 0 -18 L 0 5 L 11 10 Z" fill="#D47847" opacity="0.4" />
          <circle cx="0" cy="-3" r="3" fill="#FAF9F4" stroke="#3A3530" strokeWidth="1.4" />
          <circle cx="0" cy="14" r="1.9" fill="#D47847" />
          <circle cx="0" cy="20" r="1.3" fill="#D47847" opacity="0.6" />
        </g>
        <path d="M 22 24 L 22 30 M 19 27 L 25 27" stroke="#D47847" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 88 76" fill="none" className="h-16 w-19 shrink-0 select-none" aria-hidden="true">
      <circle cx="44" cy="38" r="30" fill="#E8F1F5" />
      <line x1="44" y1="12" x2="44" y2="66" stroke="#3C6E8A" strokeWidth="1.3" strokeDasharray="3 3" opacity="0.55" />
      <path d="M 27 62 C 29 50 36 46 44 46 C 52 46 59 50 61 62 Z" fill="#FAF7EE" stroke="#3A3530" strokeWidth="1.7" />
      <path d="M 36 46 L 44 54 L 52 46 Z" fill="#86A9BC" stroke="#3A3530" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="40" y="38" width="8" height="9" rx="3" fill="#FCE3CD" stroke="#3A3530" strokeWidth="1.5" />
      <circle cx="44" cy="29" r="10.5" fill="#FFF1E4" stroke="#3A3530" strokeWidth="1.7" />
      <path
        d="M 33.5 29 C 33.5 20.5 39 17.5 44 17.5 C 49 17.5 54.5 20.5 54.5 29 C 50 24.5 47 24 44 24 C 41 24 38 24.5 33.5 29 Z"
        fill="#483D37"
        stroke="#3A3530"
        strokeWidth="1.5"
      />
      <path d="M 66 30 L 58 30 M 61 27 L 58 30 L 61 33" stroke="#3C6E8A" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 22 48 C 20 40 23 34 28 31" stroke="#7FA876" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
};

/**
 * Storybook Ink-Line Vignette for Hospital Science & Education Header
 */
export const HospitalEduBannerArt: React.FC = () => (
  <svg viewBox="0 0 84 68" fill="none" className="h-15 w-18 shrink-0 select-none" aria-hidden="true">
    <circle cx="46" cy="34" r="26" fill="#E8F1F5" />
    <path
      d="M 16 22 C 26 19 36 21 42 25 C 48 21 58 19 68 22 L 68 52 C 58 49 48 51 42 55 C 36 51 26 49 16 52 Z"
      fill="#FAF9F4"
      stroke="#3A3530"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <line x1="42" y1="25" x2="42" y2="55" stroke="#3A3530" strokeWidth="1.4" />
    <line x1="23" y1="30" x2="36" y2="30" stroke="#D47847" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="23" y1="36" x2="35" y2="36" stroke="#8CA4B0" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="23" y1="42" x2="33" y2="42" stroke="#8CA4B0" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="55" cy="36" r="7.5" fill="#F4D57A" stroke="#3A3530" strokeWidth="1.5" />
    <path d="M 53 33 L 58.5 36 L 53 39 Z" fill="#3A3530" />
    <path d="M 65 15 C 71 10 76 11 75 17 C 70 19 66 18 65 15 Z" fill="#7FA876" stroke="#3A3530" strokeWidth="1.2" />
  </svg>
);
