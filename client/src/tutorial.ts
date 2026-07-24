/** 新手 5 步引导 — 训练场毕业目标 */

export type TutorialStepId =
  | "move"
  | "attack"
  | "kill"
  | "inventory"
  | "portal";

export interface TutorialStep {
  id: TutorialStepId;
  title: string;
  detail: string;
  /** 目标进度文案，如 0/3 */
  target: number;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: "move",
    title: "移动",
    detail: "移动鼠标或按 WASD / 方向键，让花移动一段距离",
    target: 1,
  },
  {
    id: "attack",
    title: "进攻",
    detail: "按住左键或空格，花瓣会外扩攻击",
    target: 1,
  },
  {
    id: "kill",
    title: "击杀",
    detail: "打倒 3 只怪物（瓢虫、蜜蜂等）",
    target: 3,
  },
  {
    id: "inventory",
    title: "背包",
    detail: "按 Z 打开背包，查看掉落的花瓣",
    target: 1,
  },
  {
    id: "portal",
    title: "出发",
    detail: "站到地图右侧蓝色传送门，前往花园",
    target: 1,
  },
];

export interface TutorialState {
  complete: boolean;
  /** 当前步骤下标 0..length；complete 后为 length */
  stepIndex: number;
  progress: Record<TutorialStepId, number>;
}

export function emptyTutorial(): TutorialState {
  return {
    complete: false,
    stepIndex: 0,
    progress: {
      move: 0,
      attack: 0,
      kill: 0,
      inventory: 0,
      portal: 0,
    },
  };
}

export function currentStep(t: TutorialState): TutorialStep | null {
  if (t.complete) return null;
  return TUTORIAL_STEPS[t.stepIndex] ?? null;
}

/** 增加进度；若当前步完成则自动前进。返回是否刚完成某步 */
export function bumpTutorial(
  t: TutorialState,
  id: TutorialStepId,
  amount = 1,
): { advanced: boolean; finished: boolean; stepTitle?: string } {
  if (t.complete) return { advanced: false, finished: false };
  const step = TUTORIAL_STEPS[t.stepIndex];
  if (!step || step.id !== id) return { advanced: false, finished: false };

  t.progress[id] = Math.min(step.target, (t.progress[id] ?? 0) + amount);
  if (t.progress[id]! < step.target) {
    return { advanced: false, finished: false };
  }

  // 完成本步
  const title = step.title;
  t.stepIndex += 1;
  if (t.stepIndex >= TUTORIAL_STEPS.length) {
    t.complete = true;
    return { advanced: true, finished: true, stepTitle: title };
  }
  return { advanced: true, finished: false, stepTitle: title };
}
