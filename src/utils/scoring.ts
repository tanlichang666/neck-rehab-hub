import {
  CheckInRecord,
  FollowUpStage,
  NDIAnswerValue,
  NDIAssessmentResult,
  NDIDisabilityLevel,
  TrainingSessionRecord,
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
    tags.push(`久坐${profile.sedentaryTime} · 高危办公久坐人群`);
  }
  if (profile.screenTime === '≥6小时' || profile.screenTime === '4—6小时') {
    tags.push(`日均用屏${profile.screenTime} · 建议屏幕抬高平视`);
  }
  if (profile.discomfortAreas && profile.discomfortAreas.length > 0) {
    tags.push(`主诉关注：${profile.discomfortAreas.slice(0, 2).join('、')}`);
  }
  if (profile.neckPainHistory === '经常' || profile.neckPainHistory === '持续') {
    tags.push(`既往${profile.neckPainHistory}颈痛 · 建议定期随访`);
  }
  if (profile.diagnosedCervical === '是') {
    tags.push('既往颈椎相关病史 · 遵医嘱温和自我管理');
  }
  if (tags.length === 0) {
    tags.push('日常颈椎预防保健与姿态觉察');
  }
  return tags;
}

export interface NDILevelGuidance {
  level: NDIDisabilityLevel;
  label: string;
  scoreRangeLabel: string;
  pctRangeLabel: string;
  badgeColor: string;
  accentHex: string;
  oneLineExplanation: string;
  canStartDailyGame: boolean;
  canStartMcKenzie: boolean;
  recommendedPrimary: 'starfighter' | 'mckenzie' | 'clinic';
  primaryDirection: string;
  mckenzieAdvice: string;
  starfighterAdvice: string;
  doNotList: string[];
  reassessmentPlan: string;
  reassessDays: number;
  recommendedPromoSummary: string;
}

/**
 * 统一使用“自我管理分层建议”口径，不做临床诊断、不承诺疗效（紧扣项目陈述稿）
 */
export const NDI_LEVEL_GUIDANCE: Record<NDIDisabilityLevel, NDILevelGuidance> = {
  none_prevent: {
    level: 'none_prevent',
    label: '无残疾 · 预防为主',
    scoreRangeLabel: '0—4 分',
    pctRangeLabel: '0%—8%',
    badgeColor: 'bg-[#EAF3E7] text-[#315434] border-[#D0E3CB]',
    accentHex: '#6F9E68',
    oneLineExplanation:
      '【自我管理分层建议】您目前的颈部功能状态保持良好，建议以“低门槛打断久坐、日常温和预防”为主，防止长期低头诱发慢性劳损。',
    canStartDailyGame: true,
    canStartMcKenzie: true,
    recommendedPrimary: 'starfighter',
    primaryDirection:
      '首选「星际护颈战机」日常颈椎活动游戏，建议每天久坐间隙 1—2 次、每次 1—3 分钟，轻松打断长时间屏幕凝视。',
    starfighterAdvice: '核心推荐 · 60 秒内即可获得即时活动反馈，轻松养成护颈微习惯。',
    mckenzieAdvice: '预防可选 · 每周 1—2 次坐位麦肯基基础序列，强化正确坐姿轴线觉察。',
    doNotList: [
      '不要长时间连续低头超过 1 小时不间断',
      '不要进行大幅度快速甩头或剧烈转圈“米字操”',
    ],
    reassessmentPlan: '建议 1 个月、3 个月、6 个月定期复评 NDI，追踪长期预防效果。',
    reassessDays: 30,
    recommendedPromoSummary: '为您优先匹配广医五院「办公位放松」与「颈痛预防教育」科普内容。',
  },
  mild: {
    level: 'mild',
    label: '轻度功能障碍',
    scoreRangeLabel: '5—14 分',
    pctRangeLabel: '10%—28%',
    badgeColor: 'bg-[#E8F1F5] text-[#23495E] border-[#CEE0EA]',
    accentHex: '#3C6E8A',
    oneLineExplanation:
      '【自我管理分层建议】您已出现轻度颈部不适困扰，非常适合通过“日常活动游戏打断久坐 + 规律麦肯基预防序列”进行自我管理。',
    canStartDailyGame: true,
    canStartMcKenzie: true,
    recommendedPrimary: 'starfighter',
    primaryDirection:
      '主推「星际护颈战机」日常颈椎活动游戏（每天 2—3 次，每次 1—3 分钟），配合「麦肯基坐位序列训练」（每周 2—3 次）巩固颈椎深层稳定。',
    starfighterAdvice: '主要推荐 · 建议放在上午与下午久坐间隙使用，缓解颈后发紧。',
    mckenzieAdvice: '推荐搭配 · 每周 2—3 次按顺序完成头部回缩与温和伸展，保持无痛小幅度。',
    doNotList: [
      '不要在久坐低头后突然猛力甩头或追求极限后仰角度',
      '若活动中出现头晕或疼痛加剧，请立即停止并休息',
    ],
    reassessmentPlan: '建议第 1 个月（4 周）、第 3 个月及第 6 个月进行 NDI 长期随访复评，根据评分动态调整方案。',
    reassessDays: 30,
    recommendedPromoSummary: '为您优先匹配广医五院「办公位放松」与「颈痛教育」宣教推文及视频。',
  },
  moderate: {
    level: 'moderate',
    label: '中度功能障碍',
    scoreRangeLabel: '15—24 分',
    pctRangeLabel: '30%—48%',
    badgeColor: 'bg-[#FDF5DE] text-[#6B501B] border-[#EED99C]',
    accentHex: '#D47847',
    oneLineExplanation:
      '【自我管理分层建议】颈部不适已对您的部分日常工作或睡眠造成影响，建议以“结构化麦肯基坐位序列训练”为核心，严格按临床顺序慢速无痛打卡。',
    canStartDailyGame: true,
    canStartMcKenzie: true,
    recommendedPrimary: 'mckenzie',
    primaryDirection:
      '核心推荐「麦肯基坐位临床序列」（每周至少 3 天、每日约 10 分钟，严格遵循回缩→伸展→中立放松→旋转顺序）；「星际护颈战机」调至温和档作为工位间断辅助。',
    mckenzieAdvice: '核心主推方案 · 坚持“慢、小幅度、无痛、不屏气”，每次记录 VAS 疼痛自评。',
    starfighterAdvice: '温和辅助 · 请在游戏设置中选择“温和幅度”，避免幅度过大或节奏过快。',
    doNotList: [
      '切勿为了打卡加快麦肯基节拍或自行加大颈部拉伸幅度',
      '若疼痛持续加重、出现手臂发麻或头晕，立即停止训练并转线下评估',
    ],
    reassessmentPlan: '建议 1 个月（4 周）复评 NDI，并在第 2/3/6 个月持续随访；若 4 周无改善或评分上升，请前往广医五院康复科评估。',
    reassessDays: 28,
    recommendedPromoSummary: '为您优先匹配广医五院「麦肯基误区纠正」与「康复训练规范」宣教视频。',
  },
  moderate_severe: {
    level: 'moderate_severe',
    label: '中重度功能障碍',
    scoreRangeLabel: '25 分及以上',
    pctRangeLabel: '≥50%',
    badgeColor: 'bg-[#FBF0EE] text-[#963B35] border-[#EACBC6]',
    accentHex: '#C85C54',
    oneLineExplanation:
      '【自我管理分层建议】您的评估结果提示颈部不适对日常生活影响较明显，线上游戏干预不能替代线下临床诊疗，系统已为您暂停自主游戏训练，建议优先线下就诊。',
    canStartDailyGame: false,
    canStartMcKenzie: false,
    recommendedPrimary: 'clinic',
    primaryDirection:
      '不启动游戏干预。请优先前往广州医科大学附属第五医院康复医学科 / 骨科（或当地正规医院专科）接受面对面评估与治疗方案制定。',
    mckenzieAdvice: '当前分级已触发安全边界锁定，待线下康复治疗师评估确认后再行决定是否居家练习。',
    starfighterAdvice: '当前分级已安全锁定，请勿自行开展大幅度颈部体感或拉伸活动。',
    doNotList: [
      '严禁自行暴力牵拉、大力按摩扳颈或尝试高强度颈椎操',
      '如伴随上肢麻木无力加重、行走不稳或剧烈疼痛，请尽快线下就医',
    ],
    reassessmentPlan: '请优先尽快线下就诊；经专科治疗症状稳定后，可按医嘱在第 1/3/6 个月随访复评 NDI。',
    reassessDays: 14,
    recommendedPromoSummary: '为您优先呈现广医五院康复医学科/骨科线下就诊指引与安全科普推文。',
  },
};

export function classifyNDILevelByEquiv50(equivScore50: number): NDIDisabilityLevel {
  if (equivScore50 <= 4) return 'none_prevent';
  if (equivScore50 <= 14) return 'mild';
  if (equivScore50 <= 24) return 'moderate';
  return 'moderate_severe';
}

export function evaluateNDI(
  answers: Record<number, NDIAnswerValue>,
  profile: UserProfile,
  followUpStage: FollowUpStage = 'baseline'
):
  | { valid: true; result: NDIAssessmentResult }
  | { valid: false; answeredCount: number; message: string } {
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
  const equivalentScore50 = Math.round((rawScore / maxPossibleScore) * 500) / 10;
  const level = classifyNDILevelByEquiv50(equivalentScore50);
  const guidance = NDI_LEVEL_GUIDANCE[level];

  return {
    valid: true,
    result: {
      id: `ndi_${Date.now()}`,
      timestamp: new Date().toISOString(),
      followUpStage,
      answers: { ...answers },
      rawScore,
      answeredCount,
      maxPossibleScore,
      equivalentScore50,
      percentage,
      level,
      levelLabel: guidance.label,
      rangeLabel: `${guidance.scoreRangeLabel} (${guidance.pctRangeLabel})`,
      skippedItems,
      userTags: deriveUserTags(profile),
      discomfortAreas: [...(profile.discomfortAreas || [])],
    },
  };
}

export interface LongitudinalComparison {
  status: 'improved' | 'stable' | 'worsened' | 'first';
  deltaScore50: number;
  deltaPct: number;
  headline: string;
  adjustmentAdvice: string;
}

/**
 * 对比本次随访与基线/上一次 NDI，给出“是否需要重新调整康复训练方案”的临床提示
 */
export function analyzeLongitudinalProgress(
  historyNewestFirst: NDIAssessmentResult[]
): LongitudinalComparison {
  if (historyNewestFirst.length < 2) {
    return {
      status: 'first',
      deltaScore50: 0,
      deltaPct: 0,
      headline: '已建立个人基线档案',
      adjustmentAdvice:
        '请按当前自我管理分层方案规律执行，建议在 1 个月、3 个月、6 个月定期复评，系统将自动绘制改善曲线并提示是否需要调整方案。',
    };
  }

  const latest = historyNewestFirst[0];
  const baseline = historyNewestFirst[historyNewestFirst.length - 1];
  const deltaScore50 = Math.round((latest.equivalentScore50 - baseline.equivalentScore50) * 10) / 10;
  const deltaPct = Math.round((latest.percentage - baseline.percentage) * 10) / 10;

  if (latest.level === 'moderate_severe' || deltaScore50 >= 5) {
    return {
      status: 'worsened',
      deltaScore50,
      deltaPct,
      headline: `复评提示症状波动/加重（较基线 +${deltaScore50} 分）`,
      adjustmentAdvice:
        '建议暂停当前高负荷练习，重新审视久坐习惯与动作规范，并尽快预约广医五院康复医学科/骨科线下评估以调整个体化康复方案。',
    };
  }

  if (deltaScore50 <= -4) {
    return {
      status: 'improved',
      deltaScore50,
      deltaPct,
      headline: `颈部功能明显改善（较基线下降 ${Math.abs(deltaScore50)} 分）`,
      adjustmentAdvice:
        '当前自我管理方案效果积极！若已从“中度”降为“轻度/预防”，可逐步过渡为日常星际战机微活动 + 每周 2 次麦肯基巩固预防。',
    };
  }

  return {
    status: 'stable',
    deltaScore50,
    deltaPct,
    headline: `颈部功能状态总体稳定（较基线变化 ${deltaScore50 > 0 ? `+${deltaScore50}` : deltaScore50} 分）`,
    adjustmentAdvice:
      '建议继续保持每周规律打卡与工位久坐间断；若连续 4—8 周评分无进一步下降，可结合广医五院宣教视频复核麦肯基动作细节或咨询康复治疗师微调方案。',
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
      colorClass: 'text-[#315434] bg-[#EAF3E7] border-[#D0E3CB]',
    };
  }
  if (score <= 3) {
    return {
      label: `轻度疼痛 (${score}分)`,
      vrsText: 'VRS参考：有疼痛但可忍受，生活正常，睡眠无干扰。',
      colorClass: 'text-[#23495E] bg-[#E8F1F5] border-[#CEE0EA]',
    };
  }
  if (score <= 6) {
    return {
      label: `中度疼痛 (${score}分)`,
      vrsText: 'VRS参考：疼痛较明显，可能干扰专注或睡眠，请留意休息与评估。',
      colorClass: 'text-[#8E4722] bg-[#FBECE3] border-[#EED2C2]',
    };
  }
  return {
    label: `重度疼痛 (${score}分)`,
    vrsText: 'VRS参考：疼痛剧烈难以忍受或明显影响睡眠，建议停止训练并线下就诊。',
    colorClass: 'text-[#963B35] bg-[#FBF0EE] border-[#EACBC6]',
  };
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  if (mins === 0) return `${secs}秒`;
  return `${mins}分${secs.toString().padStart(2, '0')}秒`;
}

export function formatDurationCompact(seconds: number): { value: string; unit: string } {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return { value: String(s), unit: '秒' };
  const mins = Math.round(s / 60);
  if (mins < 60) return { value: String(mins), unit: '分钟' };
  const hrs = (s / 3600).toFixed(1);
  return { value: hrs, unit: '小时' };
}

export function computeTotalTrainingSec(history: TrainingSessionRecord[]): number {
  return history.reduce((acc, rec) => acc + Math.max(0, rec.durationSec || 0), 0);
}

export function computeStreakDays(checkIns: CheckInRecord[]): number {
  if (checkIns.length === 0) return 0;
  const dateSet = new Set(checkIns.map((c) => c.date));
  const d = new Date();
  const fmt = (dt: Date) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
      dt.getDate()
    ).padStart(2, '0')}`;
  // Start counting from today if checked in today, else yesterday
  if (!dateSet.has(fmt(d))) {
    d.setDate(d.getDate() - 1);
    if (!dateSet.has(fmt(d))) return 0;
  }
  let streak = 0;
  while (dateSet.has(fmt(d))) {
    streak += 1;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

/**
 * 满月（30天）NDI 问卷复评提醒状态计算
 */
export function getMonthlyRetestStatus(
  latestNDI: NDIAssessmentResult | null,
  checkIns: CheckInRecord[]
): {
  daysSinceLast: number;
  isDue: boolean;
  daysRemaining: number;
  triggerReason: 'ndi_30d' | 'usage_30d' | 'none';
} {
  const now = Date.now();
  if (latestNDI?.timestamp) {
    const days = Math.max(0, Math.floor((now - new Date(latestNDI.timestamp).getTime()) / 86400000));
    return {
      daysSinceLast: days,
      isDue: days >= 30,
      daysRemaining: Math.max(0, 30 - days),
      triggerReason: days >= 30 ? 'ndi_30d' : 'none',
    };
  }
  if (checkIns.length > 0) {
    const oldest = checkIns[checkIns.length - 1];
    const days = Math.max(0, Math.floor((now - new Date(oldest.date).getTime()) / 86400000));
    return {
      daysSinceLast: days,
      isDue: days >= 30,
      daysRemaining: Math.max(0, 30 - days),
      triggerReason: days >= 30 ? 'usage_30d' : 'none',
    };
  }
  return { daysSinceLast: 0, isDue: false, daysRemaining: 30, triggerReason: 'none' };
}
