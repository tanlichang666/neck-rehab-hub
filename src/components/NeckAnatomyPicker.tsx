import React, { useState } from 'react';

interface NeckAnatomyPickerProps {
  selectedAreas: string[];
  onToggleArea: (area: string) => void;
}

interface AnatomyZone {
  id: string;
  areaOption: string;
  shortName: string;
  anatomyTag: string;
  explain: string;
}

const ANATOMY_ZONES: AnatomyZone[] = [
  {
    id: 'suboccipital',
    areaOption: '枕下牵拉或伴头痛',
    shortName: '枕下肌群',
    anatomyTag: '后脑勺下缘 · C1—C2',
    explain: '位于后脑勺与上颈椎交界处，长期低头或头前倾易牵拉紧张，常伴后脑发紧或牵涉性头痛。',
  },
  {
    id: 'cervical_mid',
    areaOption: '后颈部酸胀僵硬',
    shortName: '颈椎正中',
    anatomyTag: '后颈棘突 · C3—C7',
    explain: '颈椎后正中肌群与韧带区域，低头看手机时承受头部数倍杠杆负荷，最易出现酸胀僵硬。',
  },
  {
    id: 'upper_trap',
    areaOption: '双侧肩颈/上斜方肌发紧',
    shortName: '上斜方肌',
    anatomyTag: '颈肩交界 · 两侧',
    explain: '连接颈侧与肩部的表层大肌群，久坐耸肩、桌椅高度不合适时最容易出现酸沉紧绷。',
  },
  {
    id: 'scapular',
    areaOption: '肩胛骨内侧酸痛',
    shortName: '肩胛内侧',
    anatomyTag: '上背菱形肌区',
    explain: '位于两块肩胛骨之间，含胸圆肩或下颈椎神经牵涉时常感到膏肓/上背隐痛发僵。',
  },
];

export const NeckAnatomyPicker: React.FC<NeckAnatomyPickerProps> = ({
  selectedAreas,
  onToggleArea,
}) => {
  const [focusedId, setFocusedId] = useState<string>('cervical_mid');

  const activeZone =
    ANATOMY_ZONES.find((z) => z.id === focusedId) || ANATOMY_ZONES[1];

  const handleZoneClick = (zone: AnatomyZone) => {
    setFocusedId(zone.id);
    onToggleArea(zone.areaOption);
  };

  const isSelected = (area: string) => selectedAreas.includes(area);

  return (
    <div className="rounded-2xl bg-[#FAF9F4] border border-[#E6E1D5] p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#3C6E8A]">
          点击图示部位，快速定位哪里不舒服
        </span>
        <span className="text-[11px] text-[#989389]">颈肩背部简明解剖图</span>
      </div>

      {/* Interactive Watercolor-Style Posterior Cervical & Upper-Back Schematic */}
      <div className="relative mx-auto max-w-[300px]">
        <svg
          viewBox="0 0 320 225"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto select-none"
          role="img"
          aria-label="颈肩背部简明解剖交互图"
        >
          {/* Soft Warm Paper Halo */}
          <ellipse cx="160" cy="118" rx="136" ry="96" fill="#F2EFE5" opacity="0.65" />

          {/* Back-of-Head, Neck & Shoulders Silhouette */}
          <path
            d="M 118 52 C 118 22 136 10 160 10 C 184 10 202 22 202 52 C 202 74 191 88 184 95 L 185 126 C 218 134 256 144 274 164 C 282 174 285 196 285 215 L 35 215 C 35 196 38 174 46 164 C 64 144 102 134 135 126 L 136 95 C 129 88 118 74 118 52 Z"
            fill="#FFFDF8"
            stroke="#BEB7A9"
            strokeWidth="1.6"
          />

          {/* Subtle Hairline Back of Head Hint */}
          <path
            d="M 122 54 C 122 26 138 14 160 14 C 182 14 198 26 198 54 C 186 48 134 48 122 54 Z"
            fill="#E7E0D3"
            opacity="0.6"
          />

          {/* Subtle Scapula (Shoulder Blade) Bone Outlines */}
          <path
            d="M 88 162 C 102 158 122 162 128 172 L 116 206 C 102 202 88 188 88 162 Z"
            fill="#F4F0E6"
            stroke="#D6CFC2"
            strokeWidth="1.1"
            strokeDasharray="3 2"
          />
          <path
            d="M 232 162 C 218 158 198 162 192 172 L 204 206 C 218 202 232 188 232 162 Z"
            fill="#F4F0E6"
            stroke="#D6CFC2"
            strokeWidth="1.1"
            strokeDasharray="3 2"
          />

          {/* ===== ZONE 3: Upper Trapezius (Left & Right Shoulder-Neck Slopes) ===== */}
          <g
            onClick={() => handleZoneClick(ANATOMY_ZONES[2])}
            className="cursor-pointer transition-opacity hover:opacity-95"
          >
            <path
              d="M 135 110 C 124 126 96 138 66 150 C 58 155 56 168 68 172 C 94 166 122 156 139 144 Z"
              fill={isSelected(ANATOMY_ZONES[2].areaOption) ? '#F4D57A' : '#DCEAF1'}
              stroke={isSelected(ANATOMY_ZONES[2].areaOption) ? '#D47847' : '#7BA2B8'}
              strokeWidth={isSelected(ANATOMY_ZONES[2].areaOption) ? '2' : '1.2'}
              opacity="0.86"
            />
            <path
              d="M 185 110 C 196 126 224 138 254 150 C 262 155 264 168 252 172 C 226 166 198 156 181 144 Z"
              fill={isSelected(ANATOMY_ZONES[2].areaOption) ? '#F4D57A' : '#DCEAF1'}
              stroke={isSelected(ANATOMY_ZONES[2].areaOption) ? '#D47847' : '#7BA2B8'}
              strokeWidth={isSelected(ANATOMY_ZONES[2].areaOption) ? '2' : '1.2'}
              opacity="0.86"
            />
          </g>

          {/* ===== ZONE 1: Suboccipital (枕下肌群区) ===== */}
          <g
            onClick={() => handleZoneClick(ANATOMY_ZONES[0])}
            className="cursor-pointer"
          >
            <ellipse
              cx="160"
              cy="81"
              rx="25"
              ry="12"
              fill={isSelected(ANATOMY_ZONES[0].areaOption) ? '#F4D57A' : '#DCEAF1'}
              stroke={isSelected(ANATOMY_ZONES[0].areaOption) ? '#D47847' : '#7BA2B8'}
              strokeWidth={isSelected(ANATOMY_ZONES[0].areaOption) ? '2' : '1.2'}
              opacity="0.92"
            />
          </g>

          {/* ===== ZONE 2: Cervical Midline C1-C7 (后颈部正中) ===== */}
          <g
            onClick={() => handleZoneClick(ANATOMY_ZONES[1])}
            className="cursor-pointer"
          >
            <rect
              x="146"
              y="95"
              width="28"
              height="52"
              rx="12"
              fill={isSelected(ANATOMY_ZONES[1].areaOption) ? '#F4D57A' : '#DCEAF1'}
              stroke={isSelected(ANATOMY_ZONES[1].areaOption) ? '#D47847' : '#7BA2B8'}
              strokeWidth={isSelected(ANATOMY_ZONES[1].areaOption) ? '2' : '1.2'}
              opacity="0.92"
            />
            {/* Vertebrae C2-C7 gentle beads */}
            {[102, 110, 118, 126, 134, 141].map((y, i) => (
              <circle
                key={i}
                cx="160"
                cy={y}
                r="2.4"
                fill={isSelected(ANATOMY_ZONES[1].areaOption) ? '#8E4722' : '#3C6E8A'}
                opacity="0.72"
              />
            ))}
          </g>

          {/* ===== ZONE 4: Medial Scapular / Rhomboid (肩胛骨内侧) ===== */}
          <g
            onClick={() => handleZoneClick(ANATOMY_ZONES[3])}
            className="cursor-pointer"
          >
            <rect
              x="130"
              y="156"
              width="60"
              height="44"
              rx="14"
              fill={isSelected(ANATOMY_ZONES[3].areaOption) ? '#F4D57A' : '#E3EFE0'}
              stroke={isSelected(ANATOMY_ZONES[3].areaOption) ? '#D47847' : '#7FA876'}
              strokeWidth={isSelected(ANATOMY_ZONES[3].areaOption) ? '2' : '1.2'}
              opacity="0.88"
            />
            <line x1="160" y1="162" x2="160" y2="194" stroke="#7FA876" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.65" />
          </g>

          {/* Clean Leader Callouts */}
          {/* Suboccipital callout (left-top) */}
          <g onClick={() => handleZoneClick(ANATOMY_ZONES[0])} className="cursor-pointer">
            <line x1="88" y1="74" x2="134" y2="80" stroke="#9A9386" strokeWidth="1" strokeDasharray="2 2" />
            <rect x="10" y="61" width="76" height="24" rx="8" fill={isSelected(ANATOMY_ZONES[0].areaOption) ? '#F4D57A' : '#FFFFFF'} stroke={isSelected(ANATOMY_ZONES[0].areaOption) ? '#D47847' : '#E6E1D5'} strokeWidth="1" />
            <text x="48" y="77" textAnchor="middle" fontSize="11" fontWeight="600" fill="#2B2A27">枕下肌群</text>
          </g>

          {/* Cervical midline callout (right-top) */}
          <g onClick={() => handleZoneClick(ANATOMY_ZONES[1])} className="cursor-pointer">
            <line x1="175" y1="116" x2="230" y2="102" stroke="#9A9386" strokeWidth="1" strokeDasharray="2 2" />
            <rect x="230" y="88" width="80" height="24" rx="8" fill={isSelected(ANATOMY_ZONES[1].areaOption) ? '#F4D57A' : '#FFFFFF'} stroke={isSelected(ANATOMY_ZONES[1].areaOption) ? '#D47847' : '#E6E1D5'} strokeWidth="1" />
            <text x="270" y="104" textAnchor="middle" fontSize="11" fontWeight="600" fill="#2B2A27">颈椎 C1–C7</text>
          </g>

          {/* Upper trapezius callout (left-mid) */}
          <g onClick={() => handleZoneClick(ANATOMY_ZONES[2])} className="cursor-pointer">
            <line x1="62" y1="138" x2="88" y2="146" stroke="#9A9386" strokeWidth="1" strokeDasharray="2 2" />
            <rect x="6" y="120" width="76" height="24" rx="8" fill={isSelected(ANATOMY_ZONES[2].areaOption) ? '#F4D57A' : '#FFFFFF'} stroke={isSelected(ANATOMY_ZONES[2].areaOption) ? '#D47847' : '#E6E1D5'} strokeWidth="1" />
            <text x="44" y="136" textAnchor="middle" fontSize="11" fontWeight="600" fill="#2B2A27">上斜方肌</text>
          </g>

          {/* Medial scapula callout (right-bottom) */}
          <g onClick={() => handleZoneClick(ANATOMY_ZONES[3])} className="cursor-pointer">
            <line x1="191" y1="184" x2="230" y2="190" stroke="#9A9386" strokeWidth="1" strokeDasharray="2 2" />
            <rect x="230" y="178" width="80" height="24" rx="8" fill={isSelected(ANATOMY_ZONES[3].areaOption) ? '#F4D57A' : '#FFFFFF'} stroke={isSelected(ANATOMY_ZONES[3].areaOption) ? '#D47847' : '#E6E1D5'} strokeWidth="1" />
            <text x="270" y="194" textAnchor="middle" fontSize="11" fontWeight="600" fill="#2B2A27">肩胛内侧</text>
          </g>
        </svg>
      </div>

      {/* Active Anatomy Micro-Explanation */}
      <div className="rounded-xl bg-white border border-[#ECE7DC] px-3.5 py-2.5 text-xs leading-relaxed text-[#4C4943]">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-[#23495E]">
            {activeZone.shortName} · <span className="font-medium text-[#625F58]">{activeZone.anatomyTag}</span>
          </span>
          <span
            className={`shrink-0 whitespace-nowrap rounded-md px-2 py-0.5 text-[10px] font-semibold ${
              isSelected(activeZone.areaOption)
                ? 'bg-[#FDF5DE] text-[#8E4722]'
                : 'bg-[#F2EFE5] text-[#7D786F]'
            }`}
          >
            {isSelected(activeZone.areaOption) ? '已标记不适' : '点图可勾选'}
          </span>
        </div>
        <p className="mt-1 text-[#625F58]">{activeZone.explain}</p>
      </div>
    </div>
  );
};
