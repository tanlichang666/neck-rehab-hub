export type AgeGroup = '18—25' | '26—35' | '36—45' | '46—60' | '60以上';
export type GenderOption = '男' | '女' | '不便透露';
export type DurationBracket = '<2小时' | '2—4小时' | '4—6小时' | '≥6小时';
export type PainHistory = '无' | '偶尔' | '经常' | '持续';
export type DiagnosedStatus = '是' | '否' | '不清楚';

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
  redFlags: RedFlags;
  updatedAt: string;
}

/** 0-5 numeric answer, 'na' for explicitly not applicable (e.g. Q9 driving), or null for skipped/unanswered */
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

export type NDIDisabilityLevel =
  | 'mild'
  | 'moderate'
  | 'severe'
  | 'crippling'
  | 'complete';

export interface NDIAssessmentResult {
  id: string;
  timestamp: string;
  answers: Record<number, NDIAnswerValue>;
  rawScore: number;
  answeredCount: number;
  maxPossibleScore: number;
  percentage: number;
  level: NDIDisabilityLevel;
  levelLabel: string;
  rangeLabel: string;
  skippedItems: { id: number; shortTitle: string; reason: 'na' | 'skipped' }[];
  userTags: string[];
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
  type: 'mckenzie' | 'daily_mobility';
  completedNodes: string[];
  totalRequiredNodes: number;
  includedOptional: boolean;
  completionRate: number;
  durationSec: number;
  vasScore: number; // 0-10
  painChange: PainChangeStatus;
  stoppedEarlyForDiscomfort?: boolean;
  note?: string;
}

export type AppView =
  | 'welcome'
  | 'intake'
  | 'red_flag_block'
  | 'ndi_quiz'
  | 'ndi_result'
  | 'mckenzie_map'
  | 'daily_game'
  | 'history';
