export interface AchievementDef {
  id: string;
  name: string;
  description: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first_blood", name: "初战告捷", description: "击杀 1 只怪物" },
  { id: "hunter_10", name: "猎手", description: "击杀 10 只怪物" },
  { id: "hunter_100", name: "百人斩", description: "击杀 100 只怪物" },
  { id: "collector", name: "收集者", description: "拾取 20 片花瓣" },
  { id: "crafter", name: "合成师", description: "成功合成 1 次" },
  { id: "lucky", name: "幸运儿", description: "成功合成 5 次" },
  { id: "level_5", name: "崭露头角", description: "达到 5 级" },
  { id: "level_15", name: "小有成就", description: "达到 15 级" },
  { id: "explorer", name: "探索者", description: "访问全部 4 个区域" },
  { id: "talented", name: "天赋异禀", description: "投入 5 点天赋" },
  { id: "shopper", name: "顾客", description: "在商店购买 1 次" },
  { id: "challenger", name: "挑战者", description: "完成 1 个每日挑战" },
];

export type AchievementState = Record<string, boolean>;

export function emptyAchievements(): AchievementState {
  const o: AchievementState = {};
  for (const a of ACHIEVEMENTS) o[a.id] = false;
  return o;
}
