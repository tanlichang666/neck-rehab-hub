import { NDIDisabilityLevel } from './clinical';

export type MaterialCategory =
  | 'wechat_article'
  | 'wechat_video'
  | 'neck_education'
  | 'mckenzie_tips'
  | 'office_relax'
  | 'ppt'
  | 'clinical'
  | 'other';

export type TargetTierTag = 'all' | NDIDisabilityLevel;

export interface MaterialItem {
  id: string;
  title: string;
  category: MaterialCategory;
  /** 来源渠道标注：广医五院公众号 / 广医五院视频号 / 课题组资料 */
  channelSource?: string;
  /** 匹配推荐的自我管理分层标签 */
  targetTiers?: TargetTierTag[];
  description: string;
  uploader: string;
  uploadedAt: string;
  pinned?: boolean;
  sourceType: 'file' | 'link';
  url: string;
  repoPath?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  localOnly?: boolean;
}

export interface MaterialsManifest {
  version: number;
  updatedAt: string;
  projectTitle: string;
  announcement: string;
  items: MaterialItem[];
}

export const MATERIAL_CATEGORIES: Record<
  MaterialCategory,
  { label: string; shortLabel: string; badgeClass: string; group: 'promo' | 'project' }
> = {
  wechat_article: {
    label: '广医五院公众号推文',
    shortLabel: '公众号推文',
    badgeClass: 'bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]',
    group: 'promo',
  },
  wechat_video: {
    label: '广医五院视频号宣教',
    shortLabel: '视频号视频',
    badgeClass: 'bg-[#FFEDD5] text-[#C2410C] border-[#FED7AA]',
    group: 'promo',
  },
  neck_education: {
    label: '颈痛科普教育',
    shortLabel: '颈痛教育',
    badgeClass: 'bg-[#E0F2FE] text-[#0284C7] border-[#BAE6FD]',
    group: 'promo',
  },
  mckenzie_tips: {
    label: '麦肯基误区与指导',
    shortLabel: '麦肯基指导',
    badgeClass: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]',
    group: 'promo',
  },
  office_relax: {
    label: '办公位久坐放松',
    shortLabel: '办公位放松',
    badgeClass: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
    group: 'promo',
  },
  ppt: {
    label: '课题答辩与宣讲 PPT',
    shortLabel: '课题 PPT',
    badgeClass: 'bg-[#FFEDD5] text-[#C2410C] border-[#FDBA74]',
    group: 'project',
  },
  clinical: {
    label: '临床方案与文献量表',
    shortLabel: '临床文档',
    badgeClass: 'bg-[#E0E7FF] text-[#3730A3] border-[#C7D2FE]',
    group: 'project',
  },
  other: {
    label: '其他宣教与资料',
    shortLabel: '其他资料',
    badgeClass: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
    group: 'project',
  },
};

export const TARGET_TIER_LABELS: Record<TargetTierTag, string> = {
  all: '全部分层适用',
  none_prevent: '无残疾/预防为主 (0—4分)',
  mild: '轻度分层 (5—14分)',
  moderate: '中度分层 (15—24分)',
  moderate_severe: '中重度/线下就诊指引 (≥25分)',
};
