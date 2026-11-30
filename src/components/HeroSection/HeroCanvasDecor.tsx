import { useEffect, useState, type RefObject } from "react";

// The Figma canvas around the hero: rulers along the top and left edges (the blue marks follow the avatar),
// a pen-tool curve with an anchor point, a star, a triangle and a swatch of the site colours.
// The curve and shapes only show on larger screens, so phones stay clean.

type Box = { top: number; w: number; h: number; ax: number; aw: number; ay: number; ah: number };

export const HeroCanvasDecor = ({ sectionRef, avatarRef }: { sectionRef: RefObject<HTMLElement | null>; avatarRef: RefObject<HTMLDivElement | null> }) => {
  const [box, setBox] = useState<Box>({ top: 0, w: 0, h: 0, ax: 0, aw: 0, ay: 0, ah: 0 });

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    const measure = () => {
      const s = sec.getBoundingClientRect(), a = avatarRef.current?.getBoundingClientRect();
      // The rulers start just below the floating menu bar, like Figma's rulers sit under its toolbar.
      // The bar is fixed 24px from the top of the screen, so measure its height rather than its position (it animates in).
      const bar = document.querySelector("header");
      const top = Math.max(0, Math.round((bar ? 24 + bar.getBoundingClientRect().height + 12 : 0) - (s.top + window.scrollY)));
      setBox({
        top, w: s.width, h: s.height - top,
        ax: a ? a.left - s.left : 0, aw: a ? a.width : 0,
        ay: a ? a.top - s.top - top : 0, ah: a ? a.height : 0,
      });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(sec);
    if (avatarRef.current) ro.observe(avatarRef.current);
    const t = window.setTimeout(measure, 400), t2 = window.setTimeout(measure, 1200);
    return () => { ro.disconnect(); clearTimeout(t); clearTimeout(t2); };
  }, [sectionRef, avatarRef]);

  const R = 22; // ruler thickness
  const topTicks = [], leftTicks = [];
  for (let x = 0; x <= box.w - R; x += 10) topTicks.push(x);
  for (let y = 0; y <= box.h - R; y += 10) leftTicks.push(y);

  const T = box.top;
  return (
    <>
      {/* Rulers */}
      <div className="hc-ruler hc-ruler-c" style={{ top: T }} aria-hidden="true" />
      <div className="hc-ruler hc-ruler-t" style={{ top: T }} aria-hidden="true">
        {box.aw > 0 && <b style={{ left: box.ax - R, width: box.aw }} />}
        {topTicks.map((x) => <i key={x} className={x % 50 ? "" : "k"} style={{ left: x }} />)}
        {topTicks.filter((x) => x && x % 100 === 0).map((x) => <span key={x} style={{ left: x }}>{x}</span>)}
      </div>
      <div className="hc-ruler hc-ruler-l" style={{ top: T + R }} aria-hidden="true">
        {box.ah > 0 && <b style={{ top: box.ay - R, height: box.ah }} />}
        {leftTicks.map((y) => <i key={y} className={y % 50 ? "" : "k"} style={{ top: y }} />)}
        {leftTicks.filter((y) => y && y % 100 === 0).map((y) => <span key={y} style={{ top: y + 14 }}>{y}</span>)}
      </div>

      {/* Vectors and shapes (larger screens only) */}
      <div className="hc-decor" style={{ top: T + R }} aria-hidden="true">
        <svg className="hc-curve" viewBox="0 0 1000 600" preserveAspectRatio="none">
          <defs>
            <linearGradient id="hc-curve-grad">
              <stop offset="0" stopColor="#6f8bc4" />
              <stop offset="1" stopColor="#c08a5e" />
            </linearGradient>
          </defs>
          <path d="M-10 560 C180 430 330 640 520 470 S820 90 1010 150" fill="none" stroke="url(#hc-curve-grad)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        {/* anchor point of the curve, with its two handles */}
        <svg className="hc-anchor" style={{ left: "52%", top: "78.3%" }} width="160" height="120" viewBox="-80 -60 160 120">
          <line x1="-62" y1="38" x2="62" y2="-38" stroke="#3b82f6" strokeWidth="1" />
          <circle cx="-62" cy="38" r="3.5" fill="#3b82f6" />
          <circle cx="62" cy="-38" r="3.5" fill="#3b82f6" />
          <rect x="-5" y="-5" width="10" height="10" fill="#fff" stroke="#3b82f6" strokeWidth="1.5" />
        </svg>
        <svg className="hc-shape" style={{ left: "30%", top: "4%" }} width="56" height="56" viewBox="0 0 60 60">
          <path d="M30 3l8 18 19 2-14 13 4 19-17-10-17 10 4-19L3 23l19-2z" fill="none" stroke="#a78bfa" strokeWidth="1.5" />
        </svg>
        <svg className="hc-shape" style={{ left: "44%", top: "9%" }} width="52" height="46" viewBox="0 0 56 50">
          <path d="M28 3l25 44H3z" fill="rgba(192,138,94,.12)" stroke="#c08a5e" strokeWidth="1.5" />
        </svg>
        <div className="hc-swatch" style={{ left: "6%", bottom: "17%" }}>
          Fill
          <i style={{ background: "#0b0b0c" }} />
          <i style={{ background: "#6f8bc4" }} />
          <i style={{ background: "#c08a5e" }} />
          <i style={{ background: "#f4f4f5" }} />
        </div>
      </div>
    </>
  );
};
