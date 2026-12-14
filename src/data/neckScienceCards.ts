import { NDIDisabilityLevel } from '../types/clinical';

export interface NeckScienceCard {
  id: string;
  tag: string;
  title: string;
  readMinutes: string;
  summary: string;
  keyPoints: string[];
  evidenceNote: string;
  targetTiers: ('all' | NDIDisabilityLevel)[];
  hasLoadVisual?: boolean;
}

/**
 * 专门聚焦颈椎解剖与循证护颈研究的精简站内微科普卡片
 * （自我管理健康宣教口径，不做临床诊断、不承诺疗效）
 */
export const NECK_SCIENCE_CARDS: NeckScienceCard[] = [
  {
    id: 'sci-cervical-load',
    tag: '颈椎解剖 · 生物力学',
    title: '低头 60° = 脖子挂 27 公斤？30 秒看懂颈部受力',
    readMinutes: '1 分钟',
    summary: '头部平视时颈椎约承重 4.5—5 kg；每多低头 15°，颈后肌群与椎间盘负荷就会成倍上升。',
    keyPoints: [
      '0° 平视约 5 kg · 15° 约 12 kg · 30° 约 18 kg · 45° 约 22 kg · 60° 约 27 kg。',
      '长期低头时，枕下肌群、后颈伸肌与上斜方肌持续被拉长紧绷，容易出现酸胀、发僵与肩胛内侧牵涉痛。',
      '护颈第一步不是猛拉伸，而是把屏幕垫高到平视、每 40—50 分钟轻活动 1—2 分钟。',
    ],
    evidenceNote: '力学参考：Hansraj KK. Assessment of stresses in the cervical spine caused by posture and position of the head. Surg Technol Int.',
    targetTiers: ['all'],
    hasLoadVisual: true,
  },
  {
    id: 'sci-anti-flexion',
    tag: '临床循证 · 动作避坑',
    title: '为什么康复科少推「猛低头」和「快画米字操」？',
    readMinutes: '1 分钟',
    summary: '长期伏案人群颈椎多已处于过度屈曲劳损状态，再反复做极限低头或快速绕环容易诱发不适。',
    keyPoints: [
      '久坐低头已使椎间盘后缘长期受压，主动加做低头屈曲可能诱发颈痛加重或上肢放射不适。',
      '快速“米字操”叠加旋转与后伸剪切力，对中老年或关节退变人群不够友好。',
      '本应用已按康复临床建议移除游戏中的低头屈曲关卡，优先保留温和仰头、慢速侧屈/旋转与等长抗阻。',
    ],
    evidenceNote: '依据：颈痛物理治疗临床实践指南（JOSPT Neck Pain CPG）与广医五院康复宣教原则。',
    targetTiers: ['all'],
  },
  {
    id: 'sci-mckenzie-dcf',
    tag: '最新研究 · 护颈操原理',
    title: '为什么常练「微收下巴（麦肯基）」+ 颈深屈肌稳定？',
    readMinutes: '1 分钟',
    summary: '多项随机对照研究与系统综述显示，颈深屈肌激活结合低负荷轴线回缩，有助于改善日常头前倾与功能评分。',
    keyPoints: [
      '坐位头部回缩（微收下巴）能温和激活颈深屈肌，让耳朵逐步回到肩膀正上方。',
      '关键不在幅度大，而在「慢节拍、无痛小幅、动作间留停顿、全程不憋气」。',
      '如出现手臂麻木无力、行走踩棉花感或外伤后疼痛，请勿自行练操，应先到康复科/骨科线下评估。',
    ],
    evidenceNote: '参考：Blanpied PR et al., Neck Pain Clinical Practice Guidelines (JOSPT); McKenzie MDT 自我管理原则。',
    targetTiers: ['none_prevent', 'mild', 'moderate'],
  },
];
