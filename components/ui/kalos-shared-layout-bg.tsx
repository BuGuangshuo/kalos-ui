"use client";

import { AnimatePresence, motion, type HTMLMotionProps, type Variants } from "motion/react";
import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { SPRING_LAYOUT } from "@/components/ui/kalos-motion";
import { cn } from "@/lib/utils";

export interface KalosSharedLayoutBgProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  children: ReactNode;
  /** 滑动背景的类名。 */
  pillClassName?: string;
  /** 每一行内背景容器的定位类名。 */
  pillContainerClassName?: string;
  /** 背景相对每一行的水平外扩，单位 px。默认 20。每一行可设置 --pill-offset，让背景从左侧缩进。 */
  inset?: number;
  /** 背景圆角，单位 px。写在 style 里，背景宽度变化时圆角不会被拉伸变形。 */
  pillRadius?: number;
}

type ItemProps = {
  className?: string;
  onMouseEnter?: (event: MouseEvent<HTMLElement>) => void;
  onFocus?: (event: FocusEvent<HTMLElement>) => void;
  children?: ReactNode;
};

const variants: Variants = {
  initial: { opacity: 0, filter: "blur(6px)" },
  animate: { opacity: 1, filter: "blur(0px)" },
  exit: (isActive: boolean) => (!isActive ? { opacity: 0, filter: "blur(6px)" } : {}),
};

/** 一个背景在子项之间连续滑动，跟随指针悬停与键盘焦点。 */
export const KalosSharedLayoutBg = forwardRef<HTMLElement, KalosSharedLayoutBgProps>(
  function KalosSharedLayoutBg(
    { children, className, onMouseLeave, onBlur, pillClassName, pillContainerClassName, inset = 20, pillRadius, ...props },
    forwardedRef,
  ) {
    const [activeId, setActiveId] = useState<string | null>(null);
    const uid = useId();
    // 焦点离开列表时，只有指针也不在子项上才清除背景。
    const hovering = useRef(false);

    const items = Children.toArray(children)
      .filter(isValidElement)
      .map((child, index) => {
        const el = child as ReactElement<ItemProps>;
        const childKey = el.key ? String(el.key) : `item-${index}`;
        return cloneElement(
          el,
          {
            key: childKey,
            className: cn("relative", el.props.className),
            onMouseEnter: (event: MouseEvent<HTMLElement>) => {
              el.props.onMouseEnter?.(event);
              hovering.current = true;
              setActiveId(childKey);
            },
            // React 的 focus 会冒泡，子项内任意按钮获得焦点时背景同样移到该项。
            onFocus: (event: FocusEvent<HTMLElement>) => {
              el.props.onFocus?.(event);
              setActiveId(childKey);
            },
          },
          <>
            <AnimatePresence custom={activeId !== null}>
              {activeId !== null ? (
                <motion.div
                  variants={variants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  custom={activeId !== null}
                  className={cn("pointer-events-none absolute inset-y-0", pillContainerClassName)}
                  style={{ left: `calc(${-inset}px + var(--pill-offset, 0px))`, right: -inset }}
                >
                  {activeId === childKey ? (
                    <motion.div
                      layoutId={`shared-bg-${uid}`}
                      transition={SPRING_LAYOUT}
                      className={cn("pointer-events-none h-full w-full rounded-2xl bg-muted/80", pillClassName)}
                      style={pillRadius === undefined ? undefined : { borderRadius: pillRadius }}
                    />
                  ) : null}
                </motion.div>
              ) : null}
            </AnimatePresence>
            <div className="relative z-10">{el.props.children}</div>
          </>,
        );
      });

    const handleMouseLeave = (event: MouseEvent<HTMLElement>) => {
      hovering.current = false;
      // 键盘焦点仍在列表内时保留背景。
      if (!event.currentTarget.contains(document.activeElement)) setActiveId(null);
      onMouseLeave?.(event);
    };

    const handleBlur = (event: FocusEvent<HTMLElement>) => {
      const next = event.relatedTarget;
      if (!hovering.current && !(next instanceof Node && event.currentTarget.contains(next))) setActiveId(null);
      onBlur?.(event);
    };

    // layoutRoot 把背景的布局投影限制在本列表内，避免滚动祖先的偏移混入动画。
    return (
      <motion.div
        {...(props as HTMLMotionProps<"div">)}
        ref={forwardedRef as Ref<HTMLDivElement>}
        layoutRoot
        onMouseLeave={handleMouseLeave}
        onBlur={handleBlur}
        className={cn("flex w-full flex-col", className)}
      >
        {items}
      </motion.div>
    );
  },
);
