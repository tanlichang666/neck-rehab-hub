import React, { useEffect, useState } from 'react';

interface BrandPreloaderProps {
  onFinish: () => void;
}

interface OrbitPose {
  x: number;
  y: number;
  scale: number;
  rotate: number;
  flipX: boolean;
  inFront: boolean;
  sprite: 'front' | 'side' | 'back';
  opacity: number;
  trailProgress: number;
  logoReveal: number;
  taglineReveal: number;
  settled: boolean;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

/**
 * 广医五院 × 颈享安康 开场创意预加载动画
 * - 原创 IP 精灵「山羽」调用三视图（背面 → 侧面滑翔 → 正面微笑着陆），绕「广医五院 · 颈享安康」立体环绕飞行一周
 * - 伴随蓝橙丝带流光轨迹与星芒点缀，自然淡入应用主页
 */
export const BrandPreloader: React.FC<BrandPreloaderProps> = ({ onFinish }) => {
  const [exiting, setExiting] = useState(false);
  const [pose, setPose] = useState<OrbitPose>({
    x: -135,
    y: 26,
    scale: 0.72,
    rotate: -12,
    flipX: true,
    inFront: false,
    sprite: 'side',
    opacity: 0,
    trailProgress: 0,
    logoReveal: 0,
    taglineReveal: 0,
    settled: false,
  });

  useEffect(() => {
    let rafId = 0;
    const startMs = performance.now();
    const ORBIT_MS = 1750;
    const LAND_MS = 450;
    const HOLD_MS = 650;
    const EXIT_START = ORBIT_MS + LAND_MS + HOLD_MS; // ~2.85s
    const TOTAL_MS = EXIT_START + 420;

    let exitTriggered = false;
    let doneTriggered = false;

    const tick = (now: number) => {
      const elapsed = now - startMs;

      if (elapsed >= TOTAL_MS) {
        if (!doneTriggered) {
          doneTriggered = true;
          onFinish();
        }
        return;
      }

      if (elapsed >= EXIT_START && !exitTriggered) {
        exitTriggered = true;
        setExiting(true);
      }

      const logoReveal = Math.min(1, easeOutCubic(Math.max(0, (elapsed - 120) / 720)));
      const taglineReveal = Math.min(1, easeOutCubic(Math.max(0, (elapsed - 1150) / 520)));

      if (elapsed <= ORBIT_MS) {
        // Phase 1 & 2: Full 360-degree tilted 2.5D orbit around the logo!
        // Angle runs from PI (left) -> 1.5*PI (top-back) -> 2*PI (right) -> 2.5*PI (bottom-front) -> 3*PI (left) -> 3.35*PI (upper-left approach)
        const u = easeInOutSine(elapsed / ORBIT_MS);
        const theta = Math.PI + u * (Math.PI * 2.18);
        const rx = 148;
        const ry = 56;
        const tilt = -0.22; // -12.6 deg ribbon tilt

        const rawX = Math.cos(theta) * rx;
        const rawY = Math.sin(theta) * ry;
        const x = rawX * Math.cos(tilt) - rawY * Math.sin(tilt);
        const y = rawX * Math.sin(tilt) + rawY * Math.cos(tilt) - 10;

        // sin(theta) < 0 => back arc (behind logo); sin(theta) >= 0 => front arc (in front of logo)
        const depth = Math.sin(theta); // -1 (farthest back) to +1 (closest front)
        const inFront = depth >= -0.05;
        const scale = 0.78 + 0.28 * ((depth + 1) / 2);

        // Horizontal velocity sign determines facing direction: d(cos(theta))/dt = -sin(theta)
        const vx = -Math.sin(theta);
        // shanyu-side.webp naturally faces LEFT. If flying right (vx > 0), flipX = true!
        const flipX = vx > 0;
        const rotate = vx * 12;

        // True turnaround sprite selection!
        let sprite: 'front' | 'side' | 'back' = 'side';
        if (depth < -0.52) {
          sprite = 'back';
        } else if (u > 0.92) {
          sprite = 'front';
        } else {
          sprite = 'side';
        }

        setPose({
          x,
          y,
          scale,
          rotate,
          flipX: sprite === 'side' ? flipX : false,
          inFront,
          sprite,
          opacity: Math.min(1, elapsed / 220),
          trailProgress: Math.min(1, u * 1.08),
          logoReveal,
          taglineReveal,
          settled: false,
        });
      } else {
        // Phase 3: Smooth arc glide & gentle bounce landing right above the logo!
        const landT = Math.min(1, (elapsed - ORBIT_MS) / LAND_MS);
        const e = easeOutCubic(landT);

        // End of orbit coordinates at theta = PI + 2.18*PI
        const endTheta = Math.PI + Math.PI * 2.18;
        const rx = 148;
        const ry = 56;
        const tilt = -0.22;
        const rX = Math.cos(endTheta) * rx;
        const rY = Math.sin(endTheta) * ry;
        const startX = rX * Math.cos(tilt) - rY * Math.sin(tilt);
        const startY = rX * Math.sin(tilt) + rY * Math.cos(tilt) - 10;

        const targetX = 0;
        const targetY = -92;
        const hoverWave =
          landT >= 1 ? Math.sin(((elapsed - ORBIT_MS - LAND_MS) / 1000) * 5.2) * 3.5 : 0;

        const x = startX + (targetX - startX) * e;
        const y = startY + (targetY - startY) * e + hoverWave;
        const bounceScale = landT < 1 ? 0.92 + 0.14 * Math.sin(landT * Math.PI) : 1.0;

        setPose({
          x,
          y,
          scale: bounceScale,
          rotate: (1 - e) * -8,
          flipX: false,
          inFront: true,
          sprite: 'front',
          opacity: 1,
          trailProgress: 1,
          logoReveal: 1,
          taglineReveal,
          settled: landT >= 0.85,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onFinish]);

  const handleSkip = () => {
    setExiting(true);
    window.setTimeout(onFinish, 240);
  };

  const spriteSrc =
    pose.sprite === 'front'
      ? './ip/shanyu-front.webp'
      : pose.sprite === 'back'
        ? './ip/shanyu-back.webp'
        : './ip/shanyu-side.webp';

  const orbitPerimeter = 720;
  const dashOffset = orbitPerimeter * (1 - pose.trailProgress);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#FAF9F4] px-6 py-10 transition-all duration-400 ${
        exiting ? 'opacity-0 scale-[1.015] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Subtle Skip Button */}
      <div className="w-full max-w-[430px] flex justify-end">
        <button
          type="button"
          onClick={handleSkip}
          className="rounded-full border border-[#E6E1D5] bg-white/80 px-3.5 py-1 text-xs font-medium text-[#7D786F] hover:text-[#2B2A27] hover:bg-white transition cursor-pointer"
        >
          跳过
        </button>
      </div>

      {/* Center Stage: Shanyu 2.5D Orbital Flight Around 广医五院 × 颈享安康 */}
      <div className="relative flex w-full max-w-[380px] h-[320px] items-center justify-center select-none">
        {/* Soft Ambient Sunlight & Porcelain Blue Aura */}
        <div
          className="pointer-events-none absolute h-56 w-56 rounded-full blur-3xl transition-opacity duration-700"
          style={{
            opacity: 0.45 * pose.logoReveal,
            background:
              'radial-gradient(circle, rgba(244,213,122,0.55) 0%, rgba(130,180,210,0.32) 58%, rgba(250,249,244,0) 100%)',
          }}
        />

        {/* Back-half Orbital Silk Ribbon SVG (z-0, behind text) */}
        <svg
          viewBox="0 0 360 220"
          className="pointer-events-none absolute inset-0 m-auto w-[340px] h-[210px] z-[2] overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="shanyuOrbitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3C6E8A" stopOpacity="0.18" />
              <stop offset="45%" stopColor="#3CA4DC" stopOpacity="0.72" />
              <stop offset="78%" stopColor="#F4B942" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#E67E33" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <g transform="rotate(-12.6 180 105)">
            <ellipse
              cx="180"
              cy="105"
              rx="148"
              ry="56"
              fill="none"
              stroke="url(#shanyuOrbitGrad)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray={orbitPerimeter}
              strokeDashoffset={dashOffset}
              opacity={pose.settled ? 0.42 : 0.85}
              className="transition-opacity duration-500"
            />
          </g>
        </svg>

        {/* Core Brand Lockup (z-10, Shanyu orbits BEHIND at z-5 and IN FRONT at z-25!) */}
        <div
          className="relative z-10 flex flex-col items-center text-center"
          style={{
            opacity: pose.logoReveal,
            transform: `translateY(${(1 - pose.logoReveal) * 14}px) scale(${0.96 + 0.04 * pose.logoReveal})`,
          }}
        >
          {/* Hospital Medical Emblem + 广医五院 × 颈享安康 */}
          <div className="flex items-center gap-2.5">
            {/* Clean Medical Cross Inside Blue-Orange Silk Pill (Echoing BOKE crispness + GY5Y identity) */}
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2F7FA8] to-[#3C6E8A] shadow-[0_6px_16px_rgba(60,110,138,0.22)]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                <rect x="9.5" y="4" width="5" height="16" rx="1.8" fill="#FAF9F4" />
                <rect x="4" y="9.5" width="16" height="5" rx="1.8" fill="#FAF9F4" />
              </svg>
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-[#F4B942] border-2 border-[#FAF9F4]" />
            </span>

            <div className="flex items-baseline gap-2">
              <span className="text-[22px] sm:text-[24px] font-extrabold tracking-[0.08em] text-[#3C6E8A]">
                广医五院
              </span>
              <span className="text-sm font-light text-[#C9C3B6]">×</span>
              <span className="font-brand text-[28px] sm:text-[30px] font-extrabold italic tracking-tight text-[#2B2A27]">
                颈享安康
              </span>
            </div>
          </div>

          {/* Handwritten-Feel Slanted Slogan (Inspired by BOKE splash elegance) */}
          <div
            className="mt-2.5 pl-10"
            style={{
              opacity: pose.taglineReveal,
              transform: `translateY(${(1 - pose.taglineReveal) * 8}px) rotate(-2.5deg)`,
            }}
          >
            <span className="font-editorial text-[16px] sm:text-[17px] font-semibold tracking-[0.14em] text-[#3C6E8A]">
              让护颈融入轻松日常
            </span>
          </div>

          {/* Subtle golden sparkle dots when Shanyu settles */}
          {pose.settled && (
            <div className="pointer-events-none absolute -top-24 inset-x-0 flex justify-center">
              <svg viewBox="0 0 180 60" className="w-44 h-14 overflow-visible animate-fade-up">
                <path d="M 30 34 L 32 28 L 34 34 L 40 36 L 34 38 L 32 44 L 30 38 L 24 36 Z" fill="#F4B942" />
                <path d="M 148 22 L 150 17 L 152 22 L 157 24 L 152 26 L 150 31 L 148 26 L 143 24 Z" fill="#3CA4DC" opacity="0.85" />
                <circle cx="52" cy="14" r="2.2" fill="#E67E33" opacity="0.75" />
                <circle cx="132" cy="42" r="2" fill="#F4B942" opacity="0.8" />
              </svg>
            </div>
          )}
        </div>

        {/* Flying Shanyu IP Mascot (True 2.5D Layering + Turnaround Sprites!) */}
        <div
          className="pointer-events-none absolute flex items-center justify-center will-change-transform"
          style={{
            zIndex: pose.inFront ? 25 : 5,
            opacity: pose.opacity,
            transform: `translate3d(${pose.x}px, ${pose.y}px, 0) scale(${pose.scale}) rotate(${pose.rotate}deg)`,
          }}
        >
          <img
            src={spriteSrc}
            alt="广医五院山羽 IP 精灵"
            className="h-[88px] w-auto object-contain drop-shadow-[0_10px_18px_rgba(60,110,138,0.22)]"
            style={{
              transform: pose.flipX ? 'scaleX(-1)' : undefined,
            }}
          />
        </div>
      </div>

      {/* Bottom Co-Branding Credit (Matching Clean Medical Splash Rhythm) */}
      <div
        className="text-center space-y-1.5 transition-opacity duration-500"
        style={{ opacity: Math.max(0.2, pose.logoReveal) }}
      >
        <div className="text-[11px] tracking-[0.22em] text-[#ABA59B]">- 康复宣教协同 · 联合出品 -</div>
        <div className="text-xs font-medium text-[#8E897F]">广州医科大学附属第五医院康复医学科</div>
        <div className="text-[11px] text-[#ABA59B]">颈享安康 · 颈椎分层自我管理平台</div>
      </div>
    </div>
  );
};
