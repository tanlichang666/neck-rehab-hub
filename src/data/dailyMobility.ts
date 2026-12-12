export interface DailyMobilityStep {
  id: string;
  title: string;
  subtitle: string;
  durationSec: number;
  targetTaps: number;
  cue: string;
  breathHint: string;
  visualTheme: 'horizon' | 'nod' | 'shoulder' | 'gaze';
  positiveFeedback: string[];
}

export const DAILY_MOBILITY_STEPS: DailyMobilityStep[] = [
  {
    id: 'horizon_gaze',
    title: '远眺眨眼 · 打断屏幕凝视',
    subtitle: '第 1 站 · 约 25 秒',
    durationSec: 25,
    targetTaps: 3,
    cue: '移开屏幕视线，平视远处窗外或墙面，轻柔眨眼并做 3 次平缓深呼吸。',
    breathHint: '每完成一次缓慢呼气，轻点下方收集一片清风',
    visualTheme: 'horizon',
    positiveFeedback: ['视线离开屏幕，眼颈一起松口气', '呼吸慢下来，颈后压力正在下降', '很好，准备进入微活动'],
  },
  {
    id: 'micro_nod',
    title: '微幅颔首 · 唤醒颈深肌',
    subtitle: '第 2 站 · 约 30 秒',
    durationSec: 30,
    targetTaps: 4,
    cue: '像轻轻答应别人一样做极小幅度“微点头—回平视”，幅度只有 1~2 厘米，绝不低头猛压。',
    breathHint: '缓慢微点一次回平视后，点击点亮一枚光晕',
    visualTheme: 'nod',
    positiveFeedback: ['节奏很柔和，枕下肌群正在放松', '幅度恰到好处，保持轻松', '不快不急，稳稳完成', '微幅颔首打卡完成'],
  },
  {
    id: 'shoulder_drop',
    title: '提肩沉落 · 卸下肩颈紧绷',
    subtitle: '第 3 站 · 约 30 秒',
    durationSec: 30,
    targetTaps: 4,
    cue: '吸气时双肩轻轻上提停顿 1 秒，呼气时彻底向下沉落放松，像放下肩上的重包。',
    breathHint: '每次呼气沉肩放松后，点按水面漾开涟漪',
    visualTheme: 'shoulder',
    positiveFeedback: ['呼气沉肩，斜方肌软化了一点', '双肩离耳朵更远了', '感受暖流顺着肩背滑落', '双肩轻盈了不少'],
  },
  {
    id: 'gentle_look',
    title: '左右缓望 · 温和恢复活动度',
    subtitle: '第 4 站 · 约 35 秒',
    durationSec: 35,
    targetTaps: 4,
    cue: '保持双肩不动，像欣赏风景一样缓慢向左望再回中、向右望再回中，无痛小幅度，绝不甩头。',
    breathHint: '左右舒缓望一次（左→中→右→中）计 1 轮，共 4 轮',
    visualTheme: 'gaze',
    positiveFeedback: ['左望右望，动作如微风一样平缓', '不憋气，不抢拍，状态很棒', '已经完成大半啦，保持温和', '全部工位微放松完成！'],
  },
];
