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
  /** file: 本地直传文件 | link: 公众号/外部链接 | wechat_channel: 微信视频号免链接引导卡 */
  sourceType: 'file' | 'link' | 'wechat_channel';
  url: string;
  repoPath?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  localOnly?: boolean;
  /** 微信视频号专属扩展字段（解决视频号无法复制链接/无法下载的痛点） */
  coverUrl?: string;
  coverRepoPath?: string;
  qrCodeUrl?: string;
  qrCodeRepoPath?: string;
  channelName?: string;
  searchKeyword?: string;
  articleUrl?: string;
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
    badgeClass: 'bg-[#E8F1F5] text-[#23495E] border-[#CEE0EA]',
    group: 'promo',
  },
  wechat_video: {
    label: '广医五院视频号宣教',
    shortLabel: '视频号视频',
    badgeClass: 'bg-[#FBECE3] text-[#8E4722] border-[#EED2C2]',
    group: 'promo',
  },
  neck_education: {
    label: '颈痛科普教育',
    shortLabel: '颈痛教育',
    badgeClass: 'bg-[#E8F1F5] text-[#2B5973] border-[#CEE0EA]',
    group: 'promo',
  },
  mckenzie_tips: {
    label: '麦肯基误区与指导',
    shortLabel: '麦肯基指导',
    badgeClass: 'bg-[#EAF3E7] text-[#315434] border-[#D0E3CB]',
    group: 'promo',
  },
  office_relax: {
    label: '办公位久坐放松',
    shortLabel: '办公位放松',
    badgeClass: 'bg-[#FDF5DE] text-[#6B501B] border-[#F0DC9F]',
    group: 'promo',
  },
  ppt: {
    label: '课题答辩与宣讲 PPT',
    shortLabel: '课题 PPT',
    badgeClass: 'bg-[#FBECE3] text-[#8E4722] border-[#EBCBB8]',
    group: 'project',
  },
  clinical: {
    label: '临床方案与文献量表',
    shortLabel: '临床文档',
    badgeClass: 'bg-[#EFECE4] text-[#4E4B45] border-[#DFDAD0]',
    group: 'project',
  },
  other: {
    label: '其他宣教与资料',
    shortLabel: '其他资料',
    badgeClass: 'bg-[#F2EFE5] text-[#625F58] border-[#E2DDD0]',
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
