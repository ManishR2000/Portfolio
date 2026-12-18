import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { cn } from "../lib/utils";

const DefaultCursorSVG = ({ size = 25, color = "currentColor", className }: { size?: number; color?: string; className?: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size * 2}
      height={size * 2.16}
      viewBox="0 0 50 54"
      fill="none"
      className={cn("pointer-events-none drop-shadow-md", className)}
    >
      <g filter="url(#filter0_d_91_7928)">
        <path
          d="M42.6817 41.1495L27.5103 6.79925C26.7269 5.02557 24.2082 5.02558 23.3927 6.79925L7.59814 41.1495C6.75833 42.9759 8.52712 44.8902 10.4125 44.1954L24.3757 39.0496C24.8829 38.8627 25.4385 38.8627 25.9422 39.0496L39.8121 44.1954C41.6849 44.8902 43.4884 42.9759 42.6817 41.1495Z"
          fill={color}
        />
        <path
          d="M43.7146 40.6933L28.5431 6.34306C27.3556 3.65428 23.5772 3.69516 22.3668 6.32755L6.57226 40.6778C5.3134 43.4156 7.97238 46.298 10.803 45.2549L24.7662 40.109C25.0221 40.0147 25.2999 40.0156 25.5494 40.1082L39.4193 45.254C42.2261 46.2953 44.9254 43.4347 43.7146 40.6933Z"
          stroke="currentColor"
          strokeWidth={1.5}
        />
      </g>
    </svg>
  );
};

export interface SmoothCursorProps {
  cursor?: React.ReactNode;
  springConfig?: {
    damping?: number;
    stiffness?: number;
    mass?: number;
    restDelta?: number;
  };
  className?: string;
  size?: number;
  color?: string;
  hideOnLeave?: boolean;
  /** No longer used: the trailing dots were removed so the cursor has no lag. */
  trailLength?: number;
  /** No longer used: the trailing dots were removed so the cursor has no lag. */
  showTrail?: boolean;
  rotateOnMove?: boolean;
  scaleOnClick?: boolean;
  glowEffect?: boolean;
  /** No longer used: the cursor always sits exactly on the pointer. */
  magneticDistance?: number;
  magneticElements?: string;
  onCursorMove?: (pos: { x: number; y: number }) => void;
  onCursorEnter?: () => void;
  onCursorLeave?: () => void;
  disabled?: boolean;
}

export function SmoothCursor({
  cursor,
  springConfig = {
    damping: 35,
    stiffness: 350,
    mass: 0.8,
    restDelta: 0.001,
  },
  className,
  size = 22,
  color = "currentColor",
  hideOnLeave = true,
  rotateOnMove = true,
  scaleOnClick = true,
  glowEffect = false,
  magneticElements = "a, button, [role='button'], input, textarea, select, .cursor-pointer, [data-magnetic]",
  onCursorMove,
  onCursorEnter,
  onCursorLeave,
  disabled = false,
}: SmoothCursorProps) {
  // PORTFOLIO FIX: hidden until the mouse first moves. It used to sit at the top-left corner (0, 0)
  // before any movement, and forever on screens that report touch, where it never activates.
  const [isVisible, setIsVisible] = useState(false);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const velocity = useRef({ x: 0, y: 0 });
  const lastUpdateTime = useRef(Date.now());
  const previousAngle = useRef(0);
  const accumulatedRotation = useRef(0);

  // Position follows the pointer instantly (no spring), so there is no lag or trailing.
  // Only the rotation and click-scale stay animated.
  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const rotation = useSpring(0, {
    ...springConfig,
    damping: 50,
    stiffness: 250,
  });
  const scale = useSpring(1, {
    ...springConfig,
    stiffness: 450,
    damping: 30,
  });

  const defaultCursor = <DefaultCursorSVG size={size} color={color} />;
  const cursorElement = cursor || defaultCursor;

  useEffect(() => {
    if (disabled) return;

    // Only activate custom cursor on fine pointer devices (desktops)
    const hasPointer = window.matchMedia("(pointer: fine)").matches;
    if (!hasPointer) return;

    const updateVelocity = (currentPos: { x: number; y: number }) => {
      const currentTime = Date.now();
      const deltaTime = currentTime - lastUpdateTime.current;
      if (deltaTime > 0) {
        velocity.current = {
          x: (currentPos.x - lastMousePos.current.x) / deltaTime,
          y: (currentPos.y - lastMousePos.current.y) / deltaTime,
        };
      }
      lastUpdateTime.current = currentTime;
      lastMousePos.current = currentPos;
    };

    const smoothMouseMove = (e: MouseEvent) => {
      setIsVisible(true);
      const currentPos = { x: e.clientX, y: e.clientY };

      // Detect if hovering over clickable/pointer element
      const target = e.target as HTMLElement | null;
      const interactiveTarget = target?.closest(magneticElements);
      const isInteractive = Boolean(interactiveTarget);

      setIsHoveringInteractive(isInteractive);

      if (isInteractive) {
        document.body.style.cursor = "pointer";
      } else {
        document.body.style.cursor = "none";
      }

      updateVelocity(currentPos);

      const speed = Math.sqrt(Math.pow(velocity.current.x, 2) + Math.pow(velocity.current.y, 2));
      cursorX.set(currentPos.x);
      cursorY.set(currentPos.y);
      onCursorMove?.(currentPos);

      if (speed > 0.1 && rotateOnMove) {
        const currentAngle = Math.atan2(velocity.current.y, velocity.current.x) * (180 / Math.PI) + 90;
        let angleDiff = currentAngle - previousAngle.current;
        if (angleDiff > 180) angleDiff -= 360;
        if (angleDiff < -180) angleDiff += 360;
        accumulatedRotation.current += angleDiff;
        rotation.set(accumulatedRotation.current);
        previousAngle.current = currentAngle;
      }
    };

    const handleMouseEnter = () => {
      setIsVisible(true);
      onCursorEnter?.();
    };

    const handleMouseLeave = () => {
      if (hideOnLeave) {
        setIsVisible(false);
      }
      document.body.style.cursor = "auto";
      onCursorLeave?.();
    };

    const handleMouseDown = () => {
      if (scaleOnClick) {
        scale.set(0.75);
      }
    };

    const handleMouseUp = () => {
      if (scaleOnClick) {
        scale.set(1);
      }
    };

    document.body.style.cursor = "none";

    // Hide the normal system arrow everywhere the custom cursor is shown, even on
    // elements that set their own cursor (e.g. cards with "cursor-default").
    // Without this, those spots showed two cursors at once.
    // Links, buttons and other clickable things are left alone, so they keep the hand.
    const clickable = magneticElements
      .split(",")
      .map((sel) => sel.trim())
      .filter(Boolean)
      .flatMap((sel) => [sel, `${sel} *`])
      .join(", ");
    const hideNativeCursor = document.createElement("style");
    hideNativeCursor.setAttribute("data-smooth-cursor", "");
    hideNativeCursor.textContent = [
      `*:not(${clickable}) { cursor: none !important; }`,
      `:is(${clickable}) { cursor: pointer; }`,
      `textarea, input:not([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"]) { cursor: text; }`,
    ].join("\n");
    document.head.appendChild(hideNativeCursor);

    window.addEventListener("mousemove", smoothMouseMove);
    document.addEventListener("mouseenter", handleMouseEnter);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", smoothMouseMove);
      document.removeEventListener("mouseenter", handleMouseEnter);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "auto";
      hideNativeCursor.remove();
    };
  }, [
    cursorX,
    cursorY,
    rotation,
    scale,
    disabled,
    rotateOnMove,
    scaleOnClick,
    hideOnLeave,
    magneticElements,
    onCursorMove,
    onCursorEnter,
    onCursorLeave,
    isHoveringInteractive,
  ]);

  if (disabled || !isVisible || isHoveringInteractive) return null;

  return (
    <>
      <motion.div
        style={{
          position: "fixed",
          left: cursorX,
          top: cursorY,
          translateX: "-50%",
          translateY: "-50%",
          rotate: rotateOnMove ? rotation : 0,
          scale: scale,
          zIndex: 9999,
          pointerEvents: "none",
          willChange: "transform",
          filter: glowEffect ? "drop-shadow(0 0 8px rgba(37, 111, 130, 0.45))" : "none", // teal, if ever switched on
        }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 30,
        }}
        className={cn("select-none text-primary pointer-events-none hidden md:block", className)}
      >
        {cursorElement}
      </motion.div>
    </>
  );
}

export default SmoothCursor;
