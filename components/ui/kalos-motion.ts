export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** 共享布局滑动：背景、指示器在位置之间移动。 */
export const SPRING_LAYOUT = {
  type: "spring",
  stiffness: 360,
  damping: 32,
  mass: 0.6,
} as const;

/** 内容切换：图标、箭头的旋转与替换。 */
export const SPRING_SWAP = {
  type: "spring",
  stiffness: 460,
  damping: 30,
  mass: 0.55,
} as const;
