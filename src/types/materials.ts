export type MaterialCategory =
  | 'ppt'
  | 'clinical'
  | 'poster'
  | 'paper'
  | 'video_link'
  | 'other';

export interface MaterialItem {
  id: string;
  title: string;
  category: MaterialCategory;
  description: string;
  uploader: string;
  uploadedAt: string;
  pinned?: boolean;
  /** 'file' = uploaded binary in repo; 'link' = external URL (Tencent Docs / WPS / Bilibili / Netdisk) */
  sourceType: 'file' | 'link';
  /** Relative path in gh-pages (e.g. 'materials/files/1700-deck.pptx') or absolute URL */
  url: string;
  /** Exact repo path for deletion via GitHub API (only when sourceType === 'file') */
  repoPath?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  /** True only for unsynced local browser drafts */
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
  { label: string; shortLabel: string; accent: string }
> = {
  ppt: { label: '答辩与宣讲 PPT', shortLabel: '宣讲 PPT', accent: '#E39B3E' },
  clinical: { label: '临床方案与量表', shortLabel: '临床方案', accent: '#4CA08C' },
  poster: { label: '海报与暗黑美术', shortLabel: '海报素材', accent: '#C678B8' },
  paper: { label: '参考文献与文档', shortLabel: '文献文档', accent: '#79A6D2' },
  video_link: { label: '科普视频与云外链', shortLabel: '视频/外链', accent: '#D96B52' },
  other: { label: '其他课题资料', shortLabel: '其他资料', accent: '#A89B84' },
};
