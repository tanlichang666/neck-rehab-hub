import React from 'react';
import { McKenzieNodeId } from '../types/clinical';

interface NeckExerciseCanvasProps {
  nodeId: McKenzieNodeId;
  /**
   * 0..1 for retraction / extension / neutral_relax
   * -1..1 for rotation / lateral_flexion (negative = left side on screen [mirror], positive = right)
   */
  intensity: number;
  phaseLabel: string;
  isHolding?: boolean;
  isDemo?: boolean;
}

/**
 * 临床生物力学矢量动画示范组件：
 * - 节点1（头部回缩）与节点2（颈部伸展）采用清晰侧面坐姿视角，突出“水平微收不低头”与“小幅后仰不甩头”
 * - 节点3（中立放松）、节点4（左右旋转）、节点5（温和侧屈）采用镜面正面视角，直观跟练不混淆左右
 */
export const NeckExerciseCanvas: React.FC<NeckExerciseCanvasProps> = ({
  nodeId,
  intensity,
  phaseLabel,
  isHolding = false,
  isDemo = false,
}) => {
  const isSideView = nodeId === 'retraction' || nodeId === 'extension';

  // Side view calculations (retraction & extension)
  const clampedUni = Math.max(0, Math.min(1, intensity));
  const clampedBi = Math.max(-1, Math.min(1, intensity));

  // Retraction: pure horizontal glide backward (left on screen as person faces right)
  const retractShiftX = nodeId === 'retraction' ? -18 * clampedUni : -7 * Math.min(1, clampedUni * 1.4);
  // Extension: gentle small-amplitude upward rotation (max -22 deg, facing right -> negative deg tilts face up!)
  const extensionAngle = nodeId === 'extension' ? -22 * clampedUni : 0;

  // Front view calculations
  // Neutral relax: shoulder drop & soft scapular opening + breath halo
  const shoulderDropY = nodeId === 'neutral_relax' ? 6.5 * clampedUni : 0;
  const breathRadius = nodeId === 'neutral_relax' ? 42 + 14 * clampedUni : 42;

  // Rotation (mirror view: -1 faces left, +1 faces right)
  const faceShiftX = nodeId === 'rotation' ? 16 * clampedBi : 0;
  const leftEarScale = nodeId === 'rotation' ? Math.max(0.35, 1 + 0.45 * clampedBi) : 1;
  const rightEarScale = nodeId === 'rotation' ? Math.max(0.35, 1 - 0.45 * clampedBi) : 1;

  // Lateral flexion (mirror view: -1 tilts left ear toward left shoulder, +1 tilts right ear toward right shoulder)
  const lateralAngle = nodeId === 'lateral_flexion' ? 20 * clampedBi : 0;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#DCE6E0] bg-gradient-to-b from-[#F5FAF7] via-[#FAF9F5] to-[#F1F6F3] p-3 sm:p-4">
      {/* Top Status Badges */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-[#DCE5DF] px-2.5 py-0.5 text-[11px] font-semibold text-[#285E4B]">
          <span
            className={`h-2 w-2 rounded-full ${
              isHolding ? 'bg-[#C98643] animate-pulse' : 'bg-[#2C6E58]'
            }`}
          />
          {isDemo ? '动作动画示范' : isSideView ? '侧面坐姿视角' : '正面镜面视角'}
        </span>
        <span className="rounded-full bg-[#2C6E58]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#1F5442]">
          {phaseLabel}
        </span>
      </div>

      <svg
        viewBox="0 0 360 230"
        className="mx-auto w-full max-w-[360px] h-auto select-none"
        role="img"
        aria-label={phaseLabel}
      >
        <defs>
          <radialGradient id="calmHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#2C6E58" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2C6E58" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="holdHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#C98643" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#C98643" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="torsoGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3B846B" />
            <stop offset="100%" stopColor="#275D4B" />
          </linearGradient>
          <linearGradient id="skinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8E7D6" />
            <stop offset="100%" stopColor="#EED4BC" />
          </linearGradient>
        </defs>

        {/* Subtle chair back / desk reference */}
        <line
          x1="40"
          y1="216"
          x2="320"
          y2="216"
          stroke="#DCE3DF"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {isSideView ? (
          /* ================= SIDE PROFILE VIEW (facing right) ================= */
          <g>
            {/* Vertical ideal alignment plumb line */}
            <line
              x1="158"
              y1="28"
              x2="158"
              y2="212"
              stroke={isHolding ? '#C98643' : '#9CC1B2'}
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <text x="164" y="38" fontSize="10" fill="#5D776D" fontWeight="600">
              中立垂线
            </text>

            {/* Chair backrest behind seated torso */}
            <path
              d="M 112 128 L 112 214"
              stroke="#C9D3CE"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M 108 148 Q 112 148 116 152"
              stroke="#C9D3CE"
              strokeWidth="2"
              fill="none"
            />

            {/* Soft holding glow behind cervical region */}
            {isHolding && <circle cx="164" cy="96" r="54" fill="url(#holdHalo)" />}

            {/* Seated Upper Torso (Fixed & Upright) */}
            <path
              d="M 128 215 L 130 164 C 132 146 146 138 164 138 C 184 138 197 148 201 168 L 207 215 Z"
              fill="url(#torsoGrad)"
            />
            {/* Shoulder contour */}
            <ellipse cx="158" cy="158" rx="18" ry="22" fill="#2F6F59" opacity="0.55" />

            {/* Cervical Spine & Neck Segment (flexes smoothly) */}
            <path
              d={`M ${153 + retractShiftX * 0.45} 142
                  Q ${155 + retractShiftX * 0.65} 124 ${158 + retractShiftX} 108
                  L ${176 + retractShiftX} 112
                  Q ${175 + retractShiftX * 0.5} 128 175 144 Z`}
              fill="url(#skinGrad)"
            />

            {/* Animated Head Group pivoting smoothly at upper neck */}
            <g
              transform={`translate(${172 + retractShiftX}, 102) rotate(${extensionAngle}, -8, 12)`}
            >
              {/* Head cranium + profile facing right */}
              <path
                d="M -26 -24
                   C -28 -46 -8 -58 14 -54
                   C 30 -51 39 -37 39 -21
                   L 44 -12
                   C 45 -9 43 -6 39 -6
                   L 38 1
                   C 38 7 35 12 28 14
                   L 10 16
                   C -6 17 -18 11 -23 0
                   C -27 -8 -26 -16 -26 -24 Z"
                fill="url(#skinGrad)"
                stroke="#D4B59A"
                strokeWidth="1.2"
              />
              {/* Hair crown */}
              <path
                d="M -26 -22
                   C -29 -47 -8 -60 15 -56
                   C 29 -53 38 -43 39 -31
                   C 29 -36 16 -38 4 -35
                   C -6 -32 -11 -22 -14 -12
                   C -20 -13 -24 -16 -26 -22 Z"
                fill="#354640"
              />
              {/* Ear */}
              <path
                d="M -9 -14 C -14 -14 -15 -4 -9 -2 C -6 -1 -4 -4 -5 -8"
                fill="#F4DEC8"
                stroke="#CFAF93"
                strokeWidth="1.3"
              />
              {/* Gentle closed/calm eye facing right */}
              <path
                d="M 24 -22 Q 29 -24 33 -21"
                stroke="#354640"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
              />
              {/* Subtle calm smile */}
              <path
                d="M 32 2 Q 35 4 38 2"
                stroke="#B5896B"
                strokeWidth="1.4"
                strokeLinecap="round"
                fill="none"
              />

              {/* Horizontal eye-line guide */}
              <line
                x1="44"
                y1="-21"
                x2="82"
                y2="-21"
                stroke={nodeId === 'retraction' ? '#2C6E58' : '#C98643'}
                strokeWidth="1.5"
                strokeDasharray="3 3"
                opacity="0.7"
              />
            </g>

            {/* Biomechanical Directional Arrows */}
            {nodeId === 'retraction' && (
              <g opacity={0.35 + 0.65 * clampedUni}>
                {/* Arrow pushing chin horizontally back */}
                <line
                  x1="252"
                  y1="112"
                  x2={228 + retractShiftX * 0.6}
                  y2="112"
                  stroke="#2C6E58"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <polyline
                  points={`${235 + retractShiftX * 0.6},106 ${227 + retractShiftX * 0.6},112 ${235 + retractShiftX * 0.6},118`}
                  fill="none"
                  stroke="#2C6E58"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text x="236" y="132" fontSize="11" fill="#215A46" fontWeight="600">
                  下巴水平微收
                </text>

                {/* Occiput arrow */}
                <line
                  x1="128"
                  y1="78"
                  x2="104"
                  y2="78"
                  stroke="#2C6E58"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <polyline
                  points="111,73 103,78 111,83"
                  fill="none"
                  stroke="#2C6E58"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text x="58" y="68" fontSize="11" fill="#215A46" fontWeight="600">
                  后脑勺轻顶
                </text>
              </g>
            )}

            {nodeId === 'extension' && (
              <g>
                {/* Safe small-amplitude arc indicator */}
                <path
                  d="M 244 82 A 76 76 0 0 0 226 42"
                  fill="none"
                  stroke="#C98643"
                  strokeWidth="2.4"
                  strokeDasharray="4 3"
                  strokeLinecap="round"
                />
                <polyline
                  points="224,50 226,41 234,46"
                  fill="none"
                  stroke="#C98643"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text x="242" y="54" fontSize="11" fill="#9A5B1A" fontWeight="600">
                  小幅无痛后仰
                </text>
                <text x="242" y="68" fontSize="10" fill="#7D6853">
                  （不甩头、不仰到极限）
                </text>
              </g>
            )}
          </g>
        ) : (
          /* ================= FRONT MIRROR VIEW (Relax / Rotation / Lateral Flexion) ================= */
          <g>
            {/* Central symmetry line */}
            <line
              x1="180"
              y1="24"
              x2="180"
              y2="212"
              stroke={isHolding ? '#C98643' : '#9CC1B2'}
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />

            {/* Left/Right mirror guides for bilateral moves */}
            {(nodeId === 'rotation' || nodeId === 'lateral_flexion') && (
              <>
                <text x="46" y="42" fontSize="11" fill="#5D776D" fontWeight="600">
                  ← 左侧（镜面）
                </text>
                <text x="246" y="42" fontSize="11" fill="#5D776D" fontWeight="600">
                  右侧（镜面） →
                </text>
              </>
            )}

            {/* Calm breathing aura for Neutral Relax */}
            {nodeId === 'neutral_relax' && (
              <circle
                cx="180"
                cy="158"
                r={breathRadius}
                fill={isHolding ? 'url(#holdHalo)' : 'url(#calmHalo)'}
              />
            )}

            {/* Holding subtle aura around head */}
            {isHolding && nodeId !== 'neutral_relax' && (
              <circle cx="180" cy="88" r="56" fill="url(#holdHalo)" />
            )}

            {/* Seated Shoulders & Upper Torso */}
            <g transform={`translate(0, ${shoulderDropY})`}>
              <path
                d="M 110 216
                   L 114 166
                   C 116 146 136 138 164 137
                   L 196 137
                   C 224 138 244 146 246 166
                   L 250 216 Z"
                fill="url(#torsoGrad)"
              />
              {/* Collarbone accent */}
              <path
                d="M 156 144 Q 180 155 204 144"
                fill="none"
                stroke="#E8F3EE"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.7"
              />
              {/* Stability markers on shoulders */}
              <circle cx="128" cy="156" r="3.5" fill="#E8F3EE" opacity="0.85" />
              <circle cx="232" cy="156" r="3.5" fill="#E8F3EE" opacity="0.85" />
            </g>

            {/* Neck column */}
            <rect x="166" y="108" width="28" height="36" rx="10" fill="url(#skinGrad)" />

            {/* Animated Head Group (tilts around neck base for lateral flexion, shifts features for rotation) */}
            <g transform={`translate(180, 122) rotate(${lateralAngle}, 0, 4)`}>
              {/* Left ear */}
              <ellipse
                cx={-34}
                cy={-36}
                rx={5.5 * leftEarScale}
                ry="10"
                fill="#EED4BC"
                stroke="#D1B296"
                strokeWidth="1.2"
              />
              {/* Right ear */}
              <ellipse
                cx={34}
                cy={-36}
                rx={5.5 * rightEarScale}
                ry="10"
                fill="#EED4BC"
                stroke="#D1B296"
                strokeWidth="1.2"
              />

              {/* Head oval */}
              <rect
                x="-33"
                y="-76"
                width="66"
                height="78"
                rx="32"
                fill="url(#skinGrad)"
                stroke="#D4B59A"
                strokeWidth="1.3"
              />

              {/* Hair silhouette */}
              <path
                d="M -34 -42
                   C -35 -68 -18 -80 0 -80
                   C 18 -80 35 -68 34 -42
                   C 26 -54 12 -58 0 -58
                   C -12 -58 -26 -54 -34 -42 Z"
                fill="#354640"
              />

              {/* Facial features shifting smoothly during horizontal rotation */}
              <g transform={`translate(${faceShiftX}, 0)`}>
                {/* Eyes */}
                <path
                  d="M -16 -38 Q -12 -41 -8 -38"
                  stroke="#354640"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 8 -38 Q 12 -41 16 -38"
                  stroke="#354640"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Soft nose line */}
                <path
                  d="M 0 -33 L 0 -24"
                  stroke="#C9A587"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                {/* Calm mouth */}
                <path
                  d="M -7 -16 Q 0 -12 7 -16"
                  stroke="#B5896B"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            </g>

            {/* Cues per Front-View Node */}
            {nodeId === 'neutral_relax' && (
              <g>
                {/* Downward relax arrows on both shoulders */}
                <line x1="100" y1="138" x2="100" y2="168" stroke="#2C6E58" strokeWidth="2.4" strokeLinecap="round" />
                <polyline points="94,161 100,169 106,161" fill="none" stroke="#2C6E58" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

                <line x1="260" y1="138" x2="260" y2="168" stroke="#2C6E58" strokeWidth="2.4" strokeLinecap="round" />
                <polyline points="254,161 260,169 266,161" fill="none" stroke="#2C6E58" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

                <text x="58" y="185" fontSize="11" fill="#215A46" fontWeight="600">
                  双肩下沉
                </text>
                <text x="242" y="185" fontSize="11" fill="#215A46" fontWeight="600">
                  不耸肩
                </text>
              </g>
            )}

            {nodeId === 'rotation' && Math.abs(clampedBi) > 0.08 && (
              <g>
                {clampedBi < 0 ? (
                  <>
                    <path
                      d="M 192 34 Q 160 24 134 38"
                      fill="none"
                      stroke="#2C6E58"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="142,39 133,38 138,31"
                      fill="none"
                      stroke="#2C6E58"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </>
                ) : (
                  <>
                    <path
                      d="M 168 34 Q 200 24 226 38"
                      fill="none"
                      stroke="#2C6E58"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="218,39 227,38 222,31"
                      fill="none"
                      stroke="#2C6E58"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </>
                )}
              </g>
            )}

            {nodeId === 'lateral_flexion' && (
              <g>
                {/* Opposite shoulder downward anchor reminder */}
                {clampedBi <= 0 ? (
                  <g opacity={0.45 + 0.55 * Math.abs(clampedBi)}>
                    <line x1="262" y1="138" x2="262" y2="168" stroke="#C98643" strokeWidth="2.4" strokeLinecap="round" />
                    <polyline points="256,161 262,169 268,161" fill="none" stroke="#C98643" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    <text x="242" y="184" fontSize="10.5" fill="#9A5B1A" fontWeight="600">
                      右肩下沉
                    </text>
                  </g>
                ) : (
                  <g opacity={0.45 + 0.55 * Math.abs(clampedBi)}>
                    <line x1="98" y1="138" x2="98" y2="168" stroke="#C98643" strokeWidth="2.4" strokeLinecap="round" />
                    <polyline points="92,161 98,169 104,161" fill="none" stroke="#C98643" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    <text x="58" y="184" fontSize="10.5" fill="#9A5B1A" fontWeight="600">
                      左肩下沉
                    </text>
                  </g>
                )}
              </g>
            )}
          </g>
        )}
      </svg>
    </div>
  );
};
