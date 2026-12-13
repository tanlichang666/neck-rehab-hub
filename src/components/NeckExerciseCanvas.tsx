import React from 'react';
import { McKenzieNodeId } from '../types/clinical';

interface NeckExerciseCanvasProps {
  nodeId: McKenzieNodeId;
  intensity: number;
  phaseLabel: string;
  isHolding?: boolean;
  isDemo?: boolean;
}

/**
 * Editorial Biomechanical Vector Demonstration Component
 * Harmonized to Warm Alabaster Paper + Porcelain Mineral Blue + Sunlit Apricot/Terracotta
 */
export const NeckExerciseCanvas: React.FC<NeckExerciseCanvasProps> = ({
  nodeId,
  intensity,
  phaseLabel,
  isHolding = false,
  isDemo = false,
}) => {
  const isSideView = nodeId === 'retraction' || nodeId === 'extension';

  const clampedUni = Math.max(0, Math.min(1, intensity));
  const clampedBi = Math.max(-1, Math.min(1, intensity));

  const retractShiftX = nodeId === 'retraction' ? -18 * clampedUni : -7 * Math.min(1, clampedUni * 1.4);
  const extensionAngle = nodeId === 'extension' ? -22 * clampedUni : 0;

  const shoulderDropY = nodeId === 'neutral_relax' ? 6.5 * clampedUni : 0;
  const breathRadius = nodeId === 'neutral_relax' ? 42 + 14 * clampedUni : 42;

  const faceShiftX = nodeId === 'rotation' ? 16 * clampedBi : 0;
  const leftEarScale = nodeId === 'rotation' ? Math.max(0.35, 1 + 0.45 * clampedBi) : 1;
  const rightEarScale = nodeId === 'rotation' ? Math.max(0.35, 1 - 0.45 * clampedBi) : 1;

  const lateralAngle = nodeId === 'lateral_flexion' ? 20 * clampedBi : 0;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#E6E1D5] bg-[#FAF9F4] p-3 sm:p-4">
      {/* Top Status Badges */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E6E1D5] px-2.5 py-0.5 text-[11px] font-semibold text-[#3F3D38]">
          <span
            className={`h-2 w-2 rounded-full ${
              isHolding ? 'bg-[#D47847] animate-pulse' : 'bg-[#3C6E8A]'
            }`}
          />
          {isDemo ? '动作动画示范' : isSideView ? '侧面坐姿视角' : '正面镜面视角'}
        </span>
        <span className="rounded-full bg-[#E8F1F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#23495E]">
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
            <stop offset="0%" stopColor="#3C6E8A" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#3C6E8A" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="holdHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F4D57A" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#F4D57A" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="torsoGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#86A7B9" />
            <stop offset="100%" stopColor="#5D8296" />
          </linearGradient>
          <linearGradient id="skinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F6DAC0" />
            <stop offset="100%" stopColor="#EAC6A5" />
          </linearGradient>
        </defs>

        {/* Ground Reference Line */}
        <line
          x1="40"
          y1="216"
          x2="320"
          y2="216"
          stroke="#DFDAD0"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {isSideView ? (
          <g>
            {/* Vertical Ideal Plumb Line */}
            <line
              x1="158"
              y1="28"
              x2="158"
              y2="212"
              stroke={isHolding ? '#D47847' : '#8BAABB'}
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />
            <text x="164" y="38" fontSize="10" fill="#625F58" fontWeight="600">
              中立垂线
            </text>

            {/* Minimalist Chair Backrest */}
            <path
              d="M 112 128 L 112 214"
              stroke="#C9C3B6"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M 108 148 Q 112 148 116 152"
              stroke="#C9C3B6"
              strokeWidth="1.8"
              fill="none"
            />

            {isHolding && <circle cx="164" cy="96" r="56" fill="url(#holdHalo)" />}

            {/* Seated Upper Torso */}
            <path
              d="M 128 215 L 130 164 C 132 146 146 138 164 138 C 184 138 197 148 201 168 L 207 215 Z"
              fill="url(#torsoGrad)"
            />
            <ellipse cx="158" cy="158" rx="18" ry="22" fill="#4C7084" opacity="0.38" />

            {/* Cervical Spine & Neck Segment */}
            <path
              d={`M ${153 + retractShiftX * 0.45} 142
                  Q ${155 + retractShiftX * 0.65} 124 ${158 + retractShiftX} 108
                  L ${176 + retractShiftX} 112
                  Q ${175 + retractShiftX * 0.5} 128 175 144 Z`}
              fill="url(#skinGrad)"
            />

            {/* Animated Head Group */}
            <g transform={`translate(${172 + retractShiftX}, 102) rotate(${extensionAngle}, -8, 12)`}>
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
                strokeWidth="1.1"
              />
              <path
                d="M -26 -22
                   C -29 -47 -8 -60 15 -56
                   C 29 -53 38 -43 39 -31
                   C 29 -36 16 -38 4 -35
                   C -6 -32 -11 -22 -14 -12
                   C -20 -13 -24 -16 -26 -22 Z"
                fill="#2B2A27"
              />
              <path
                d="M -9 -14 C -14 -14 -15 -4 -9 -2 C -6 -1 -4 -4 -5 -8"
                fill="#F4D8BE"
                stroke="#CFAF93"
                strokeWidth="1.2"
              />
              <path
                d="M 24 -22 Q 29 -24 33 -21"
                stroke="#2B2A27"
                strokeWidth="1.7"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 32 2 Q 35 4 38 2"
                stroke="#B5896B"
                strokeWidth="1.4"
                strokeLinecap="round"
                fill="none"
              />

              <line
                x1="44"
                y1="-21"
                x2="82"
                y2="-21"
                stroke={nodeId === 'retraction' ? '#3C6E8A' : '#D47847'}
                strokeWidth="1.4"
                strokeDasharray="3 3"
                opacity="0.7"
              />
            </g>

            {nodeId === 'retraction' && (
              <g opacity={0.35 + 0.65 * clampedUni}>
                <line
                  x1="252"
                  y1="112"
                  x2={228 + retractShiftX * 0.6}
                  y2="112"
                  stroke="#3C6E8A"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <polyline
                  points={`${235 + retractShiftX * 0.6},106 ${227 + retractShiftX * 0.6},112 ${235 + retractShiftX * 0.6},118`}
                  fill="none"
                  stroke="#3C6E8A"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text x="236" y="132" fontSize="11" fill="#23495E" fontWeight="600">
                  下巴水平微收
                </text>

                <line
                  x1="128"
                  y1="78"
                  x2="104"
                  y2="78"
                  stroke="#3C6E8A"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
                <polyline
                  points="111,73 103,78 111,83"
                  fill="none"
                  stroke="#3C6E8A"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text x="58" y="68" fontSize="11" fill="#23495E" fontWeight="600">
                  后脑勺轻顶
                </text>
              </g>
            )}

            {nodeId === 'extension' && (
              <g>
                <path
                  d="M 244 82 A 76 76 0 0 0 226 42"
                  fill="none"
                  stroke="#D47847"
                  strokeWidth="2.2"
                  strokeDasharray="4 3"
                  strokeLinecap="round"
                />
                <polyline
                  points="224,50 226,41 234,46"
                  fill="none"
                  stroke="#D47847"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text x="242" y="54" fontSize="11" fill="#8E4722" fontWeight="600">
                  小幅无痛后仰
                </text>
                <text x="242" y="68" fontSize="10" fill="#7D786F">
                  （不甩头、不仰到极限）
                </text>
              </g>
            )}
          </g>
        ) : (
          <g>
            <line
              x1="180"
              y1="24"
              x2="180"
              y2="212"
              stroke={isHolding ? '#D47847' : '#8BAABB'}
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />

            {(nodeId === 'rotation' || nodeId === 'lateral_flexion') && (
              <>
                <text x="46" y="42" fontSize="11" fill="#625F58" fontWeight="600">
                  ← 左侧（镜面）
                </text>
                <text x="246" y="42" fontSize="11" fill="#625F58" fontWeight="600">
                  右侧（镜面） →
                </text>
              </>
            )}

            {nodeId === 'neutral_relax' && (
              <circle
                cx="180"
                cy="158"
                r={breathRadius}
                fill={isHolding ? 'url(#holdHalo)' : 'url(#calmHalo)'}
              />
            )}

            {isHolding && nodeId !== 'neutral_relax' && (
              <circle cx="180" cy="88" r="56" fill="url(#holdHalo)" />
            )}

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
              <path
                d="M 156 144 Q 180 155 204 144"
                fill="none"
                stroke="#FAF9F4"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.7"
              />
              <circle cx="128" cy="156" r="3.2" fill="#FAF9F4" opacity="0.8" />
              <circle cx="232" cy="156" r="3.2" fill="#FAF9F4" opacity="0.8" />
            </g>

            <rect x="166" y="108" width="28" height="36" rx="10" fill="url(#skinGrad)" />

            <g transform={`translate(180, 122) rotate(${lateralAngle}, 0, 4)`}>
              <ellipse
                cx={-34}
                cy={-36}
                rx={5.5 * leftEarScale}
                ry="10"
                fill="#EAC6A5"
                stroke="#D1B296"
                strokeWidth="1.1"
              />
              <ellipse
                cx={34}
                cy={-36}
                rx={5.5 * rightEarScale}
                ry="10"
                fill="#EAC6A5"
                stroke="#D1B296"
                strokeWidth="1.1"
              />

              <rect
                x="-33"
                y="-76"
                width="66"
                height="78"
                rx="32"
                fill="url(#skinGrad)"
                stroke="#D4B59A"
                strokeWidth="1.2"
              />

              <path
                d="M -34 -42
                   C -35 -68 -18 -80 0 -80
                   C 18 -80 35 -68 34 -42
                   C 26 -54 12 -58 0 -58
                   C -12 -58 -26 -54 -34 -42 Z"
                fill="#2B2A27"
              />

              <g transform={`translate(${faceShiftX}, 0)`}>
                <path
                  d="M -16 -38 Q -12 -41 -8 -38"
                  stroke="#2B2A27"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 8 -38 Q 12 -41 16 -38"
                  stroke="#2B2A27"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 0 -33 L 0 -24"
                  stroke="#C9A587"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M -7 -16 Q 0 -12 7 -16"
                  stroke="#B5896B"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            </g>

            {nodeId === 'neutral_relax' && (
              <g>
                <line x1="100" y1="138" x2="100" y2="168" stroke="#3C6E8A" strokeWidth="2.2" strokeLinecap="round" />
                <polyline points="94,161 100,169 106,161" fill="none" stroke="#3C6E8A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

                <line x1="260" y1="138" x2="260" y2="168" stroke="#3C6E8A" strokeWidth="2.2" strokeLinecap="round" />
                <polyline points="254,161 260,169 266,161" fill="none" stroke="#3C6E8A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

                <text x="58" y="185" fontSize="11" fill="#23495E" fontWeight="600">
                  双肩下沉
                </text>
                <text x="242" y="185" fontSize="11" fill="#23495E" fontWeight="600">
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
                      stroke="#3C6E8A"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="142,39 133,38 138,31"
                      fill="none"
                      stroke="#3C6E8A"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </>
                ) : (
                  <>
                    <path
                      d="M 168 34 Q 200 24 226 38"
                      fill="none"
                      stroke="#3C6E8A"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="218,39 227,38 222,31"
                      fill="none"
                      stroke="#3C6E8A"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </>
                )}
              </g>
            )}

            {nodeId === 'lateral_flexion' && (
              <g>
                {clampedBi <= 0 ? (
                  <g opacity={0.45 + 0.55 * Math.abs(clampedBi)}>
                    <line x1="262" y1="138" x2="262" y2="168" stroke="#D47847" strokeWidth="2.2" strokeLinecap="round" />
                    <polyline points="256,161 262,169 268,161" fill="none" stroke="#D47847" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    <text x="242" y="184" fontSize="10.5" fill="#8E4722" fontWeight="600">
                      右肩下沉
                    </text>
                  </g>
                ) : (
                  <g opacity={0.45 + 0.55 * Math.abs(clampedBi)}>
                    <line x1="98" y1="138" x2="98" y2="168" stroke="#D47847" strokeWidth="2.2" strokeLinecap="round" />
                    <polyline points="92,161 98,169 104,161" fill="none" stroke="#D47847" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    <text x="58" y="184" fontSize="10.5" fill="#8E4722" fontWeight="600">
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
