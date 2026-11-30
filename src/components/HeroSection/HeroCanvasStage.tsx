import { forwardRef, useEffect, useRef } from "react";
import { heroCanvas, profile } from "../../content";
import { toolLogos } from "../TechStackSection/toolLogos";
import { HeroAvatar } from "./HeroAvatar";

// Right side of the hero: the avatar between two Figma-style "auto layout" stacks of tool logos.
// Pink spacing lines measure the gaps, and the stack being measured gets selection handles.
// The tool lists and labels live in content.ts (heroCanvas).

const HANDLES = [[0, 0], [50, 0], [100, 0], [0, 50], [100, 50], [0, 100], [50, 100], [100, 100]];
const shortName = (n: string) => n.replace(/^(Adobe|Microsoft)\s+/, "");
const initials = (n: string) => shortName(n).split(/[\s-]+/).map((w) => w[0]).join("").slice(0, 2);

const Stack = forwardRef<HTMLDivElement, { label: string; tools: string[]; side: "l" | "r" }>(({ label, tools, side }, ref) => (
  <div ref={ref} className={`hc-stack hc-stack-${side}`}>
    {HANDLES.map(([x, y]) => <i key={`${x}-${y}`} className="hc-h" style={{ left: `${x}%`, top: `${y}%` }} />)}
    <span className="hc-hug">Hug × Hug</span>
    <span className="hc-stack-label">{label}</span>
    {tools.map((tool) => {
      const logo = toolLogos[tool];
      return (
        <div key={tool} className="hc-item" title={tool}>
          <div className="hc-box">
            {logo?.src ? (
              <img src={logo.src} alt="" className={logo.invert ? "dark:invert" : ""} />
            ) : (
              <span className="hc-letters">{initials(tool)}</span>
            )}
          </div>
          <span className="hc-name">{shortName(tool)}</span>
        </div>
      );
    })}
  </div>
));
Stack.displayName = "Stack";

export const HeroCanvasStage = forwardRef<HTMLDivElement>((_, avatarRef) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const gapRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const innerAvatar = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const stage = stageRef.current, L = leftRef.current, R = rightRef.current, gap = gapRef.current, line = lineRef.current;
    if (!stage || !L || !R || !gap || !line) return;
    let k = 0, side = 0;
    const place = () => {
      const av = innerAvatar.current;
      if (!av) return;
      const s = stage.getBoundingClientRect(), a = av.getBoundingClientRect();
      // the gap between two tools in the active stack
      const boxes = Array.from((side ? R : L).querySelectorAll<HTMLElement>(".hc-box"));
      if (boxes.length > 1) {
        const i = k % (boxes.length - 1), b1 = boxes[i].getBoundingClientRect(), b2 = boxes[i + 1].getBoundingClientRect();
        gap.style.left = `${b1.left - s.left + b1.width / 2}px`;
        gap.style.top = `${b1.bottom - s.top}px`;
        gap.style.height = `${Math.max(0, b2.top - b1.bottom)}px`;
        gap.firstElementChild!.textContent = String(Math.round(b2.top - b1.bottom));
      }
      // the distance from the active stack to the avatar
      const st = (side ? R : L).getBoundingClientRect();
      const x1 = side ? a.right - a.width * 0.12 : st.right, x2 = side ? st.left : a.left + a.width * 0.12;
      line.style.left = `${x1 - s.left}px`;
      line.style.width = `${Math.max(0, x2 - x1)}px`;
      line.style.top = `${a.top - s.top + a.height * 0.32}px`;
      line.firstElementChild!.textContent = String(Math.max(0, Math.round(x2 - x1)));
      L.classList.toggle("is-picked", !side);
      R.classList.toggle("is-picked", !!side);
    };
    const ro = new ResizeObserver(place);
    ro.observe(stage);
    const t0 = window.setTimeout(place, 300);
    const iv = window.setInterval(() => { k++; if (k % 6 === 0) side = 1 - side; place(); }, 1300);
    return () => { ro.disconnect(); clearTimeout(t0); clearInterval(iv); };
  }, []);

  const setAvatar = (el: HTMLDivElement | null) => {
    innerAvatar.current = el;
    if (typeof avatarRef === "function") avatarRef(el);
    else if (avatarRef) avatarRef.current = el;
  };

  return (
    <div ref={stageRef} className="hc-stage">
      <Stack ref={leftRef} side="l" label={heroCanvas.left.label} tools={heroCanvas.left.tools} />
      <HeroAvatar ref={setAvatar} greeting={heroCanvas.greeting} alt={`${profile.name}, illustrated`} />
      <Stack ref={rightRef} side="r" label={heroCanvas.right.label} tools={heroCanvas.right.tools} />
      <div ref={gapRef} className="hc-gap" aria-hidden="true"><b /></div>
      <div ref={lineRef} className="hc-dist" aria-hidden="true"><b /></div>
    </div>
  );
});
HeroCanvasStage.displayName = "HeroCanvasStage";
