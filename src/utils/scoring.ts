import {
  NDIAnswerValue,
  NDIAssessmentResult,
  NDIDisabilityLevel,
  UserProfile,
} from '../types/clinical';
import { NDI_MIN_REQUIRED_QUESTIONS, NDI_QUESTIONS } from '../data/ndiScale';

export function hasAnyRedFlag(profile: UserProfile): boolean {
  return (
    profile.redFlags.progressiveArmNumbness === true ||
    profile.redFlags.unsteadyGait === true ||
    profile.redFlags.postTraumaPain === true
  );
}

export function deriveUserTags(profile: UserProfile): string[] {
  const tags: string[] = [];
  if (profile.sedentaryTime === '≥6小时' || profile.sedentaryTime === '4—6小时') {
    tags.push(`久坐${profile.sedentaryTime} · 建议定时工位间断`);
  }
  if (profile.screenTime === '≥6小时' || profile.screenTime === '4—6小时') {
    tags.push(`用屏${profile.screenTime} · 建议屏幕抬高平视`);
  }
  if (profile.neckPainHistory === '经常' || profile.neckPainHistory === '持续') {
    tags.push(`既往${profile.neckPainHistory}颈痛 · 关注规律记录`);
  } else if (profile.neckPainHistory === '偶尔') {
    tags.push('偶尔颈部不适 · 适合预防养护');
  }
  if (profile.diagnosedCervical === '是') {
    tags.push('既往颈椎相关诊断 · 请遵医嘱温和训练');
  }
  if (tags.length === 0) {
    tags.push('日常颈椎养护与姿势觉察');
  }
  return tags;
}

export interface NDILevelGuidance {
  level: NDIDisabilityLevel;
  label: string;
  rangeLabel: string;
  badgeColor: string;
  accentHex: string;
  oneLineExplanation: string;
  canStartDailyGame: boolean;
  canStartMcKenzie: boolean;
  recommendedPrimary: 'daily' | 'mckenzie' | 'clinic';
  primaryDirection: string;
  mckenzieAdvice: string;
  doNotList: string[];
  reassessmentPlan: string;
  reassessDays: number;
}

export const NDI_LEVEL_GUIDANCE: Record<NDIDisabilityLevel, NDILevelGuidance> = {
  mild: {
    level: 'mild',
    label: '轻度功能障碍',
    rangeLabel: '0%—20%',
    badgeColor: 'bg-[#E5F2EC] text-[#1E5B45] border-[#BBDAC9]',
    accentHex: '#2C6E58',
    oneLineExplanation:
      '您的颈部功能总体保持得不错，但已经有一些颈痛相关的困扰，适合通过日常小游戏和习惯调整来预防加重。',
    canStartDailyGame: true,
    canStartMcKenzie: true,
    recommendedPrimary: 'daily',
    primaryDirection:
      '以「日常颈椎活动游戏」为主，每天 2—3 次，每次 1—3 分钟，重点在久坐间隙打断低头状态与各方向温和活动。',
    mckenzieAdvice: '麦肯基训练模块为可选，每周 2—3 次，作为预防性临床序列练习。',
    doNotList: [
      '不要在长时间低头后突然快速甩头',
      '不要追求大幅度、快速转圈的“米字操”',
    ],
    reassessmentPlan: '建议 4 周后复评 NDI，观察日常困扰变化。',
    reassessDays: 28,
  },
  moderate: {
    level: 'moderate',
    label: '中度功能障碍',
    rangeLabel: '21%—40%',
    badgeColor: 'bg-[#FDF3E5] text-[#9A5B1A] border-[#F0D3AE]',
    accentHex: '#C98643',
    oneLineExplanation:
      '颈痛已经对您的部分日常活动产生了影响，建议在日常活动之外，规律进行麦肯基训练，并关注姿势和久坐间断。',
    canStartDailyGame: true,
    canStartMcKenzie: true,
    recommendedPrimary: 'mckenzie',
    primaryDirection:
      '「日常活动游戏 + 麦肯基训练游戏」双轨配合：麦肯基建议每周至少 3 天、每天 10 分钟左右按序列完成；日常活动游戏用于久坐间隙，每天 2—3 次。',
    mckenzieAdvice: '麦肯基模块为核心推荐，请严格遵循“回缩→伸展→中立放松→旋转”顺序，慢速无痛完成。',
    doNotList: [
      '切勿自行加大麦肯基动作幅度或加快节拍速度',
      '若训练中疼痛明显加重、出现头晕或手麻，立即停止并勿强行继续',
    ],
    reassessmentPlan: '建议 2—4 周复评 NDI；若连续 4 周无明显改善，建议前往线下康复科进一步评估。',
    reassessDays: 21,
  },
  severe: {
    level: 'severe',
    label: '重度功能障碍',
    rangeLabel: '41%—60%',
    badgeColor: 'bg-[#FCEEEC] text-[#9E322D] border-[#F0C6C1]',
    accentHex: '#B83B3B',
    oneLineExplanation:
      '颈痛对您的日常生活影响较明显，小程序训练不能替代临床评估，建议优先线下就诊，再决定是否适合自我训练。',
    canStartDailyGame: false,
    canStartMcKenzie: false,
    recommendedPrimary: 'clinic',
    primaryDirection:
      '暂不启动自主训练游戏。请优先预约康复医学科或骨科门诊，由医生或物理治疗师面对面明确颈痛原因与安全运动处方。',
    mckenzieAdvice: '当前阶段暂不开放自主麦肯基训练，待线下评估确认适用后再开展。',
    doNotList: [
      '不要自行尝试高强度颈部牵拉、按摩扳颈或大幅度颈椎操',
      '不要在明显疼痛状态下勉强打卡训练',
    ],
    reassessmentPlan: '建议尽快线下就诊，在医生指导下治疗后可按医嘱定期复评 NDI。',
    reassessDays: 14,
  },
  crippling: {
    level: 'crippling',
    label: '极重度功能障碍',
    rangeLabel: '61%—80%',
    badgeColor: 'bg-[#FAE6E6] text-[#8E2323] border-[#EAB5B5]',
    accentHex: '#A12727',
    oneLineExplanation:
      '颈痛对您的日常生活影响非常显著，小程序训练不能替代临床评估，请尽快前往线下康复科或骨科就诊。',
    canStartDailyGame: false,
    canStartMcKenzie: false,
    recommendedPrimary: 'clinic',
    primaryDirection:
      '不启动游戏训练。请优先线下就医进行体格检查与必要的影像学评估，避免居家自行试探性活动造成症状加重。',
    mckenzieAdvice: '当前分级为极重度功能障碍，系统已自动锁定训练模块以保护颈椎安全。',
    doNotList: [
      '切勿自行拉伸、快速转颈或进行未获治疗师许可的居家训练',
      '若伴随上肢麻木、无力或走路不稳，请及时前往急诊或专科门诊',
    ],
    reassessmentPlan: '请优先尽快线下就诊，经临床干预稳定后再由医生评估复测时间。',
    reassessDays: 14,
  },
  complete: {
    level: 'complete',
    label: '完全功能障碍',
    rangeLabel: '81%—100%',
    badgeColor: 'bg-[#F8E1E4] text-[#7D1D2B] border-[#E4ABB3]',
    accentHex: '#8C1D2C',
    oneLineExplanation:
      '您的评分提示颈部功能受影响非常明显，建议尽快到康复科或骨科进行详细评估，以排除其他情况。',
    canStartDailyGame: false,
    canStartMcKenzie: false,
    recommendedPrimary: 'clinic',
    primaryDirection:
      '不启动游戏训练。请尽快前往医院康复医学科或骨科接受全面评估，以明确症状来源并制定规范医疗方案。',
    mckenzieAdvice: '系统已暂停自主训练入口，优先保障您的临床安全与规范诊疗。',
    doNotList: [
      '严禁自行进行颈部扳动、大幅旋转或任何可能加重症状的动作',
      '如存在持续剧痛、夜间痛醒或神经症状，请立即线下就医',
    ],
    reassessmentPlan: '请尽快到康复科或骨科详细评估，遵医嘱安排后续随访。',
    reassessDays: 7,
  },
};

export function classifyNDILevel(percentage: number): NDIDisabilityLevel {
  if (percentage <= 20) return 'mild';
  if (percentage <= 40) return 'moderate';
  if (percentage <= 60) return 'severe';
  if (percentage <= 80) return 'crippling';
  return 'complete';
}

export function evaluateNDI(
  answers: Record<number, NDIAnswerValue>,
  profile: UserProfile
): { valid: true; result: NDIAssessmentResult } | { valid: false; answeredCount: number; message: string } {
  let rawScore = 0;
  let answeredCount = 0;
  const skippedItems: { id: number; shortTitle: string; reason: 'na' | 'skipped' }[] = [];

  for (const q of NDI_QUESTIONS) {
    const val = answers[q.id];
    if (typeof val === 'number' && val >= 0 && val <= 5) {
      rawScore += val;
      answeredCount += 1;
    } else if (val === 'na') {
      skippedItems.push({ id: q.id, shortTitle: q.shortTitle, reason: 'na' });
    } else {
      skippedItems.push({ id: q.id, shortTitle: q.shortTitle, reason: 'skipped' });
    }
  }

  if (answeredCount < NDI_MIN_REQUIRED_QUESTIONS) {
    return {
      valid: false,
      answeredCount,
      message: `当前仅完成 ${answeredCount}/10 题，请完成至少 ${NDI_MIN_REQUIRED_QUESTIONS} 题以获得更准确的评估。`,
    };
  }

  const maxPossibleScore = answeredCount * 5;
  const percentage = Math.round((rawScore / maxPossibleScore) * 1000) / 10;
  const level = classifyNDILevel(percentage);
  const guidance = NDI_LEVEL_GUIDANCE[level];

  return {
    valid: true,
    result: {
      id: `ndi_${Date.now()}`,
      timestamp: new Date().toISOString(),
      answers: { ...answers },
      rawScore,
      answeredCount,
      maxPossibleScore,
      percentage,
      level,
      levelLabel: guidance.label,
      rangeLabel: guidance.rangeLabel,
      skippedItems,
      userTags: deriveUserTags(profile),
    },
  };
}

export function describeVAS(score: number): {
  label: string;
  vrsText: string;
  colorClass: string;
} {
  if (score === 0) {
    return {
      label: '无痛 (0分)',
      vrsText: '颈部放松舒适，无明显疼痛感。',
      colorClass: 'text-[#2C6E58] bg-[#E8F3EE] border-[#C1DFD0]',
    };
  }
  if (score <= 3) {
    return {
      label: `轻度疼痛 (${score}分)`,
      vrsText: 'VRS参考：有疼痛但可忍受，生活正常，睡眠无干扰。',
      colorClass: 'text-[#3A7249] bg-[#EEF6EC] border-[#C9E2C4]',
    };
  }
  if (score <= 6) {
    return {
      label: `中度疼痛 (${score}分)`,
      vrsText: 'VRS参考：疼痛较明显，可能干扰专注或睡眠，请留意休息与评估。',
      colorClass: 'text-[#9A5B1A] bg-[#FDF3E5] border-[#F0D3AE]',
    };
  }
  return {
    label: `重度疼痛 (${score}分)`,
    vrsText: 'VRS参考：疼痛剧烈难以忍受或明显影响睡眠，建议停止训练并线下就诊。',
    colorClass: 'text-[#A12727] bg-[#FCEEEC] border-[#EEBFC0]',
  };
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  if (mins === 0) return `${secs}秒`;
  return `${mins}分${secs.toString().padStart(2, '0')}秒`;
}
