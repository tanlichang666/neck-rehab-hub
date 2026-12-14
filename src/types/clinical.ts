export type AgeGroup = '18—25' | '26—35' | '36—45' | '46—60' | '60以上';
export type GenderOption = '男' | '女' | '不便透露';
export type DurationBracket = '<2小时' | '2—4小时' | '4—6小时' | '≥6小时';
export type PainHistory = '无' | '偶尔' | '经常' | '持续';
export type DiagnosedStatus = '是' | '否' | '不清楚';

export interface PatientAccount {
  participantId: string; // 去标识化受试者编号，如 GY5Y-2026-4821
  accountKey: string; // 登录账号（手机号后4位/学号/自定义代号）
  displayName: string;
  consentAccepted: boolean;
  consentTimestamp: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface RedFlags {
  progressiveArmNumbness: boolean | null;
  unsteadyGait: boolean | null;
  postTraumaPain: boolean | null;
}

export interface UserProfile {
  nickname: string;
  ageGroup: AgeGroup | '';
  gender: GenderOption | '';
  screenTime: DurationBracket | '';
  sedentaryTime: DurationBracket | '';
  neckPainHistory: PainHistory | '';
  diagnosedCervical: DiagnosedStatus | '';
  /** 患者主诉不适部位多选（用于匹配康复训练重点与宣教建议） */
  discomfortAreas: string[];
  redFlags: RedFlags;
  updatedAt: string;
}

/** 0-5 numeric answer, 'na' for explicitly not applicable (e.g. Q9 driving), or null for skipped */
export type NDIAnswerValue = 0 | 1 | 2 | 3 | 4 | 5 | 'na' | null;

export interface NDIQuestion {
  id: number;
  title: string;
  shortTitle: string;
  hint?: string;
  options: [string, string, string, string, string, string];
  allowNotApplicable?: boolean;
  notApplicableLabel?: string;
}

/**
 * 严格遵循《“颈享安康”项目陈述文稿》自我管理四档分层：
 * - none_prevent: 0—4 分（无残疾或以预防为主，≤8%）
 * - mild: 5—14 分（轻度，10%—28%）
 * - moderate: 15—24 分（中度，30%—48%）
 * - moderate_severe: 25 分及以上（中重度，≥50%）或存在红旗征象时转线下
 */
export type NDIDisabilityLevel =
  | 'none_prevent'
  | 'mild'
  | 'moderate'
  | 'moderate_severe';

export type FollowUpStage =
  | 'baseline'
  | 'month_1'
  | 'month_2'
  | 'month_3'
  | 'month_6'
  | 'custom';

export const FOLLOW_UP_STAGE_META: Record<
  FollowUpStage,
  { label: string; shortLabel: string; months: number; desc: string }
> = {
  baseline: {
    label: '基线评估（首次建档）',
    shortLabel: '基线 (0月)',
    months: 0,
    desc: '首次评估建立个人颈部功能基线，自动匹配初始训练方案',
  },
  month_1: {
    label: '第 1 个月随访（4周复评）',
    shortLabel: '第 1 月',
    months: 1,
    desc: '观察首月日常活动游戏与麦肯基练习后的初步改善情况',
  },
  month_2: {
    label: '第 2 个月随访（8周复评）',
    shortLabel: '第 2 月',
    months: 2,
    desc: '对应 8 周临床研究观察节点，评估持续干预依从性与疗效变化',
  },
  month_3: {
    label: '第 3 个月随访（中期评估）',
    shortLabel: '第 3 月',
    months: 3,
    desc: '中期追踪功能恢复幅度，决定维持巩固或升级/调整训练方案',
  },
  month_6: {
    label: '第 6 个月随访（长期巩固）',
    shortLabel: '第 6 月',
    months: 6,
    desc: '长期随访检验习惯养成与颈椎健康稳定度，预防复发',
  },
  custom: {
    label: '临时复评（症状变化追踪）',
    shortLabel: '临时复评',
    months: -1,
    desc: '当感觉明显缓解或出现波动时，随时重新评估并动态调整方案',
  },
};

export interface NDIAssessmentResult {
  id: string;
  timestamp: string;
  followUpStage: FollowUpStage;
  answers: Record<number, NDIAnswerValue>;
  rawScore: number;
  answeredCount: number;
  maxPossibleScore: number;
  /** 按实际完成题数等比换算至 50 分制标准分，用于 0-4 / 5-14 / 15-24 / >=25 分层 */
  equivalentScore50: number;
  percentage: number;
  level: NDIDisabilityLevel;
  levelLabel: string;
  rangeLabel: string;
  skippedItems: { id: number; shortTitle: string; reason: 'na' | 'skipped' }[];
  userTags: string[];
  discomfortAreas?: string[];
}

export type McKenzieNodeId =
  | 'retraction'
  | 'extension'
  | 'neutral_relax'
  | 'rotation'
  | 'lateral_flexion';

export interface McKenzieNodeConfig {
  id: McKenzieNodeId;
  order: number;
  title: string;
  shortTitle: string;
  badge: string;
  optional: boolean;
  keyCue: string;
  summary: string;
  postureSteps: string[];
  avoidCues: string[];
  defaultReps: number;
  minReps: number;
  maxReps: number;
  defaultHoldSec: 2 | 3;
  bilateral: boolean;
  demoDurationSec: number;
  phases: {
    moveLabel: string;
    moveLabelLeft?: string;
    moveLabelRight?: string;
    holdLabel: string;
    returnLabel: string;
    restLabel: string;
    moveSec: number;
    returnSec: number;
    restSec: number;
  };
}

export type PainChangeStatus = 'better_or_same' | 'slightly_worse' | 'markedly_worse';

export interface TrainingSessionRecord {
  id: string;
  timestamp: string;
  type: 'mckenzie' | 'starfighter' | 'daily_mobility';
  completedNodes: string[];
  totalRequiredNodes: number;
  includedOptional: boolean;
  completionRate: number;
  durationSec: number;
  vasScore: number; // 0-10
  painChange: PainChangeStatus;
  stoppedEarlyForDiscomfort?: boolean;
  /** 训练后不适部位/体验快捷勾选反馈 */
  discomfortFeedback?: string[];
  note?: string;
}

export interface ReminderSettings {
  enabled: boolean;
  frequency: 'daily' | 'every_2h' | 'three_per_week' | 'off';
  timeOfDay: string; // e.g. '10:30'
  followUpReminder: boolean; // 1/3/6月随访提醒
}

export interface CheckInRecord {
  date: string; // YYYY-MM-DD
  activities: ('mckenzie' | 'starfighter' | 'manual' | 'ndi')[];
}

export const DISCOMFORT_AREA_OPTIONS = [
  '后颈部酸胀僵硬',
  '枕下牵拉或伴头痛',
  '双侧肩颈/上斜方肌发紧',
  '肩胛骨内侧酸痛',
  '转头或低抬头略受限',
  '久坐看屏后明显加重',
  '目前无明显不适（日常预防）',
];
