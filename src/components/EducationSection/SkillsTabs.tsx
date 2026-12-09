// Skills: top tabs with a sliding pill, hover follower, auto-play progress, direction-aware
// transitions, a per-tab accent glow, and spotlight skill cards.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, MotionConfig, useInView, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import { LayoutTemplate, MessagesSquare, Palette, Sparkles } from "lucide-react";
import { skills } from "../../content";
import { toolLogos } from "../TechStackSection/toolLogos";

type Tab = (typeof skills.tabs)[number];

// Icon and accent colour for each tab (keyed by the tab id in content.ts)
const TAB_STYLE: Record<string, { icon: typeof LayoutTemplate; accent: string; rgb: string }> = {
  ui: { icon: LayoutTemplate, accent: "#818cf8", rgb: "99,102,241" },
  research: { icon: MessagesSquare, accent: "#22d3ee", rgb: "6,182,212" },
  visual: { icon: Palette, accent: "#f472b6", rgb: "236,72,153" },
  ai: { icon: Sparkles, accent: "#fbbf24", rgb: "245,158,11" },
};
const styleFor = (id: string) => TAB_STYLE[id] ?? TAB_STYLE.ui;

const AUTOPLAY_SECONDS = 7;
// Scroll-step mode (large screens): when the block reaches the top it holds in place and each scroll gesture
// moves exactly one tab; after the last tab the page carries on. Scrolling back up is not held: the page passes freely
const PIN_TOP_PX = 112; // preferred spot for the held block, clear of the floating header
const HEADER_CLEARANCE_PX = 100; // the tabs must always sit below the floating header
const SNAP_ZONE_PX = 160; // how close the block must be to that spot before it locks in
const STEP_INTERVAL_MS = 650; // while scrolling continues, move one tab at most this often (each transition can finish)
const STEP_DISTANCE_PX = 40; // scroll at least this much (one mouse-wheel notch is ~100) before the next tab, so tiny trackpad drift doesn't flip tabs
// Scroll-step mode is for large screens. Whether the block fits is measured live (see below), so it works on
// shorter laptop screens too: there the block holds a little higher and the heading tucks under the header.
const SCROLL_MODE_QUERY = "(min-width: 1024px)";

/* ── Backdrop motion: a layer behind the Skills card that moves up a step with each tab, so stepping through the
   tabs feels like scrolling down. It sits behind everything, fades in as Skills settles into place and fades out
   once you scroll on. Large screens only (where the tabs step). ── */
//   "dots"      – a field of fine dots drifts upwards
//   "lines"     – faint graph-paper lines slide upwards
//   "particles" – specks at three depths rise, the nearer ones further (parallax)
//   "orbs"      – soft glows in the tab's colour float upwards at different speeds
//   "none"      – no backdrop motion
type Backdrop = "dots" | "lines" | "particles" | "orbs" | "none";
const BACKDROP: Backdrop = "particles"; // change this word to switch to another style
const BACKDROP_STEP_PX = 120; // how far the backdrop moves per tab
const BACKDROP_FADE_PX = 420; // the backdrop is fully visible at the holding spot and gone this far from it

// Fixed positions for the particles so they never jump between renders: [x %, y %, size px, depth 1-3]
const PARTICLES: [number, number, number, number][] = Array.from({ length: 70 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1 + 1) % 1;
  return [r(1) * 100, r(2) * 100, 1 + Math.round(r(3) * 2), 1 + Math.floor(r(4) * 3)];
});

const SkillsBackdrop = ({ kind, step, rgb, layerRef }: { kind: Backdrop; step: number; rgb: string; layerRef: React.RefObject<HTMLDivElement | null> }) => {
  const shift = -step * BACKDROP_STEP_PX;
  const t = { duration: 0.9, ease: EASE };
  // The moving sheet is taller than the screen so no edge ever shows while it slides
  const sheet = "absolute left-0 right-0 top-0 h-[calc(100%+800px)]";
  const fadeMask = "[mask-image:radial-gradient(ellipse_75%_70%_at_50%_50%,black_30%,transparent_80%)]";
  return createPortal(
    <div ref={layerRef} aria-hidden className={`fixed inset-0 -z-[1] pointer-events-none overflow-hidden ${fadeMask}`} style={{ opacity: 0 }}>
      {kind === "dots" && (
        <motion.div
          className={`${sheet} [background-image:radial-gradient(rgba(160,160,170,0.32)_1.2px,transparent_1.4px)] [background-size:30px_30px]`}
          initial={false} animate={{ y: shift }} transition={t}
        />
      )}
      {kind === "lines" && (
        <motion.div
          className={`${sheet} [background-image:linear-gradient(rgba(160,160,170,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(160,160,170,0.07)_1px,transparent_1px)] [background-size:120px_60px]`}
          initial={false} animate={{ y: shift }} transition={t}
        />
      )}
      {kind === "particles" && [1, 2, 3].map((depth) => (
        <motion.div key={depth} className={sheet} initial={false} animate={{ y: shift * (0.5 + depth * 0.4) }} transition={t}>
          {PARTICLES.filter((pt) => pt[3] === depth).map(([x, y, size], i) => (
            <span key={i} className="absolute rounded-full"
              style={{ left: `${x}%`, top: `${y}%`, width: size + depth - 1, height: size + depth - 1, background: `rgba(200,200,210,${0.15 + depth * 0.12})` }} />
          ))}
        </motion.div>
      ))}
      {kind === "orbs" && [
        { x: "12%", y: "30%", size: 420, speed: 0.6, alpha: 0.16 },
        { x: "70%", y: "55%", size: 520, speed: 1.1, alpha: 0.13 },
        { x: "40%", y: "95%", size: 360, speed: 1.6, alpha: 0.12 },
      ].map((o, i) => (
        <motion.div key={i} className="absolute rounded-full blur-3xl"
          style={{ left: o.x, top: o.y, width: o.size, height: o.size, marginLeft: -o.size / 2, marginTop: -o.size / 2 }}
          initial={false}
          animate={{ y: shift * o.speed, background: `radial-gradient(circle, rgba(${rgb},${o.alpha}), transparent 65%)` }}
          transition={t}
        />
      ))}
    </div>,
    document.body,
  );
};

const useMediaQuery = (query: string) => {
  const [matches, setMatches] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return matches;
};
const EASE = [0.22, 1, 0.36, 1] as const;
const PILL_SPRING = { type: "spring", stiffness: 420, damping: 36 } as const;

/* ── Smart-animate style transitions ──
   The panel is never swapped out. Every element stays where it is and only what changes animates:
   text cross-fades in place, the icon tile shifts colour, cards keep their slots and ease to new heights,
   and tools shared between tabs glide to their new positions. */
const SWAP = { duration: 0.3, ease: EASE };
const MOVE = { duration: 0.4, ease: EASE };

// Text that changes in place: the old words fade out while the new ones fade in, in the same spot
const SwapText = ({ text, className = "" }: { text: string; className?: string }) => (
  <span className={`grid ${className}`}>
    <AnimatePresence initial={false}>
      <motion.span
        key={text}
        className="[grid-area:1/1]"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={SWAP}
      >
        {text}
      </motion.span>
    </AnimatePresence>
  </span>
);

/* ── Skill card: keeps its slot; its text cross-fades; a glow follows the cursor ── */
const SpotlightCard = ({ name, detail, rgb }: { name: string; detail: string; rgb: string }) => {
  const ref = useRef<HTMLLIElement>(null);
  const onMove = (e: React.MouseEvent) => {
    const r = ref.current!.getBoundingClientRect();
    ref.current!.style.setProperty("--x", `${e.clientX - r.left}px`);
    ref.current!.style.setProperty("--y", `${e.clientY - r.top}px`);
  };
  return (
    <motion.li
      ref={ref}
      layout
      onMouseMove={onMove}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ ...SWAP, layout: MOVE }}
      // The spring applies to the hover lift only
      whileHover={{ y: -3, transition: { type: "spring", stiffness: 400, damping: 28 } }}
      className="group relative overflow-hidden rounded-2xl border border-foreground/10 bg-foreground/[0.03] p-5"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `radial-gradient(260px circle at var(--x, 50%) var(--y, 50%), rgba(${rgb},0.18), transparent 70%)` }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ boxShadow: `inset 0 0 0 1px rgba(${rgb},0.45)` }}
      />
      <SwapText text={name} className="relative font-bold text-foreground" />
      <SwapText text={detail} className="relative text-sm text-muted-foreground leading-relaxed mt-1.5" />
    </motion.li>
  );
};

const ToolChip = ({ tool }: { tool: string }) => {
  const logo = toolLogos[tool];
  return (
    <>
      {logo?.src && <img src={logo.src} alt="" className={`w-4 h-4 object-contain ${logo.invert ? "dark:invert" : ""}`} />}
      {tool}
    </>
  );
};
const CHIP_CLASS = "inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-foreground/10 bg-background/60 text-sm font-medium text-foreground";

/* ── The live panel ── */
const PanelContent = ({ tab }: { tab: Tab }) => {
  const { icon: Icon, accent, rgb } = styleFor(tab.id);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(240px,320px)_1fr] gap-8 lg:gap-10">
      <div>
        {/* Icon tile: stays put, shifts colour, and the icon turns into the new one */}
        <motion.div
          className="w-14 h-14 rounded-2xl grid place-items-center mb-5 border"
          animate={{ backgroundColor: `rgba(${rgb},0.14)`, borderColor: `rgba(${rgb},0.35)`, color: accent }}
          transition={SWAP}
        >
          <AnimatePresence initial={false}>
            <motion.span
              key={tab.id}
              className="[grid-area:1/1]"
              initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.5, rotate: 45 }}
              transition={SWAP}
            >
              <Icon className="w-7 h-7" />
            </motion.span>
          </AnimatePresence>
        </motion.div>

        <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
          <SwapText text={tab.label} />
        </h3>
        <motion.p layout="position" transition={{ layout: MOVE }} className="text-muted-foreground mt-3 leading-relaxed">
          <SwapText text={tab.summary} />
        </motion.p>

        {tab.tools.length > 0 && (
          <motion.div layout="position" transition={{ layout: MOVE }} className="mt-8">
            <span className="block text-sm font-semibold text-muted-foreground mb-3">Tools</span>
            {/* Tools shared between tabs glide to their new place; new ones pop in, old ones fade out */}
            <motion.div layout className="flex flex-wrap gap-2" transition={{ layout: MOVE }}>
              <AnimatePresence mode="popLayout" initial={false}>
                {tab.tools.map((tool) => (
                  <motion.span
                    key={tool}
                    layout
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ ...SWAP, layout: MOVE }}
                    className={CHIP_CLASS}
                  >
                    <ToolChip tool={tool} />
                  </motion.span>
                ))}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </div>

      {/* Skill cards keep their slots (keyed by position), so they morph rather than reappear */}
      <motion.ul layout transition={{ layout: MOVE }} className="grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
        <AnimatePresence mode="popLayout" initial={false}>
          {tab.items.map((item, i) => (
            <SpotlightCard key={i} name={item.name} detail={item.detail} rgb={rgb} />
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
};

/* ── A plain copy of a tab's content, laid out invisibly to size the card (no animation) ── */
const PanelSizer = ({ tab }: { tab: Tab }) => (
  <div className="grid grid-cols-1 lg:grid-cols-[minmax(240px,320px)_1fr] gap-8 lg:gap-10">
    <div>
      <div className="w-14 h-14 mb-5" />
      <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight">{tab.label}</h3>
      <p className="mt-3 leading-relaxed">{tab.summary}</p>
      {tab.tools.length > 0 && (
        <div className="mt-8">
          <span className="block text-sm font-semibold mb-3">Tools</span>
          <div className="flex flex-wrap gap-2">
            {tab.tools.map((tool) => <span key={tool} className={CHIP_CLASS}><ToolChip tool={tool} /></span>)}
          </div>
        </div>
      )}
    </div>
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
      {tab.items.map((item) => (
        <li key={item.name} className="rounded-2xl border p-5">
          <span className="block font-bold">{item.name}</span>
          <span className="block text-sm leading-relaxed mt-1.5">{item.detail}</span>
        </li>
      ))}
    </ul>
  </div>
);

export default function SkillsTabs({ heading }: { heading: React.ReactNode }) {
  const tabs = skills.tabs;
  const [[active], setActiveDir] = useState<[number, number]>([0, 0]);
  const [hovered, setHovered] = useState<number | null>(null);
  const [userPicked, setUserPicked] = useState(false); // once a visitor clicks, auto-play stops for good
  const [paused, setPaused] = useState(false); // pointer is over the section
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(rootRef, { amount: 0.4 });
  const reduceMotion = useReducedMotion();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // ── Scroll-step mode: one scroll gesture = one tab ──
  const wideScreen = useMediaQuery(SCROLL_MODE_QUERY);
  // Live fit check: where the block should hold, and whether the tabs and card fit on this screen
  const [fit, setFit] = useState<{ ok: boolean; pinTop: number }>({ ok: false, pinTop: PIN_TOP_PX });
  const pinTopRef = useRef(PIN_TOP_PX);
  useEffect(() => {
    if (!wideScreen) return;
    const measure = () => {
      const block = blockRef.current;
      const tabs = block?.querySelector<HTMLElement>("[role=tablist]");
      if (!block || !tabs) return;
      const blockH = block.offsetHeight;
      const tabsOffset = tabs.getBoundingClientRect().top - block.getBoundingClientRect().top; // heading height above the tabs
      const bottomGap = 12;
      // Prefer the usual spot; on shorter screens hold higher, but never so high that the tabs go under the header
      const pinTop = Math.max(HEADER_CLEARANCE_PX - tabsOffset, Math.min(PIN_TOP_PX, window.innerHeight - blockH - bottomGap));
      const ok = pinTop + blockH + bottomGap <= window.innerHeight;
      pinTopRef.current = pinTop;
      setFit((f) => (f.ok === ok && f.pinTop === pinTop ? f : { ok, pinTop }));
    };
    measure();
    window.addEventListener("resize", measure);
    const t = window.setTimeout(measure, 600); // re-check once fonts and images have settled
    return () => { window.removeEventListener("resize", measure); window.clearTimeout(t); };
  }, [wideScreen]);
  const scrollMode = wideScreen && fit.ok;
  const lenis = useLenis();
  const blockRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    if (!scrollMode) return;
    let lastStep = 0;
    let travelled = 0; // scroll distance since the last tab change
    let lastWheel = -Infinity; // when the person last scrolled with a wheel or trackpad

    const onWheel = (e: WheelEvent) => {
      const block = blockRef.current;
      if (!block || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const now = performance.now();
      lastWheel = now;
      const dir = e.deltaY > 0 ? 1 : -1;
      // PORTFOLIO CHANGE: only scrolling down steps through the tabs. Scrolling up passes Skills like a normal section.
      if (dir < 0) return;
      const top = block.getBoundingClientRect().top;
      const current = activeRef.current;
      const canStep = dir > 0 ? current < tabs.length - 1 : current > 0;
      const pinTop = pinTopRef.current;
      const nearPin = top < pinTop + SNAP_ZONE_PX && top > pinTop - SNAP_ZONE_PX;
      if (!nearPin) return; // away from Skills: the page scrolls normally

      const settled = Math.abs(top - pinTop) <= 2;
      // Just reached the first or last tab: hold a moment so it's seen, then let the page carry on
      const justArrived = now - lastStep < STEP_INTERVAL_MS;
      if (!canStep && (settled ? !justArrived : true)) return;

      // Hold the page: stop the smooth-scroll library and the browser from moving it
      e.preventDefault();
      e.stopPropagation();

      // Arriving at the block: settle it exactly in place first
      if (!settled) {
        const y = window.scrollY + top - pinTop;
        if (lenis) lenis.scrollTo(y, { duration: 0.45, lock: true, force: true });
        else window.scrollTo({ top: y, behavior: "smooth" });
        lastStep = now; // the first tab change follows one interval later
        travelled = 0;
        return;
      }
      if (!canStep) return; // holding on the first/last tab for a moment

      // Continuous scrolling walks through the tabs at a steady pace; single notches move one tab each
      travelled += Math.abs(e.deltaY);
      if (now - lastStep < STEP_INTERVAL_MS || travelled < STEP_DISTANCE_PX) return;
      lastStep = now;
      travelled = 0;
      setActiveDir([current + dir, dir]);
    };

    // PORTFOLIO FIX: a fast flick can carry the block straight past its holding spot between two wheel events,
    // so Skills got skipped. Watch the scroll position too: if the block crosses the spot while the person is
    // scrolling and there are still tabs to show in that direction, pull it back and hold it there.
    let lastTop = blockRef.current?.getBoundingClientRect().top ?? 0;
    const onScroll = () => {
      const block = blockRef.current;
      if (!block) return;
      const top = block.getBoundingClientRect().top;
      const prev = lastTop;
      lastTop = top;
      // Once Skills has gone fully off the bottom of the screen (the visitor scrolled up past it), quietly go back to
      // the first tab, so scrolling down again steps through all four from the start
      if (top >= window.innerHeight && activeRef.current !== 0) setActiveDir([0, 0]);
      if (performance.now() - lastWheel > 800) return; // menu links and other jumps scroll past freely
      const pinTop = pinTopRef.current;
      const current = activeRef.current;
      const crossedDown = prev > pinTop + 2 && top < pinTop - 2 && current < tabs.length - 1;
      if (!crossedDown) return; // scrolling up is never held
      const y = window.scrollY + top - pinTop;
      if (lenis) lenis.scrollTo(y, { duration: 0.35, lock: true, force: true });
      else window.scrollTo({ top: y, behavior: "auto" });
      lastStep = performance.now();
      travelled = 0;
      lastTop = pinTop;
    };

    // Capture phase on the document runs before the smooth-scroll library's own wheel handler
    document.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("wheel", onWheel, { capture: true });
      window.removeEventListener("scroll", onScroll);
    };
  }, [scrollMode, lenis, tabs.length]);

  const select = (i: number, byUser: boolean) => {
    setActiveDir(([prev]) => [i, i === prev ? 0 : i > prev ? 1 : -1]);
    if (byUser) setUserPicked(true);
  };
  // Auto-play only when not in scroll-step mode (phones and short screens)
  const autoplay = !scrollMode && !userPicked && !paused && inView && !reduceMotion;

  // Keep the active tab visible when the tab bar scrolls sideways on phones.
  // Scrolls only the tab bar itself, never the page.
  const tabListRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = tabListRef.current;
    const tab = tabRefs.current[active];
    if (!list || !tab || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const last = tabs.length - 1;
    const next = e.key === "ArrowRight" ? (i === last ? 0 : i + 1)
      : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1)
      : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (next === null) return;
    e.preventDefault();
    select(next, true);
    tabRefs.current[next]?.focus();
  };

  const { rgb } = styleFor(tabs[active].id);
  const backdrop: Backdrop = reduceMotion || !scrollMode ? "none" : BACKDROP;

  // Backdrop visibility follows how close Skills is to its holding spot
  const backdropRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (backdrop === "none") return;
    const update = () => {
      const r = blockRef.current?.getBoundingClientRect();
      const near = r ? Math.max(0, 1 - Math.abs(r.top - pinTopRef.current) / BACKDROP_FADE_PX) : 0;
      if (backdropRef.current) backdropRef.current.style.opacity = String(near);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [backdrop]);

  return (
    <MotionConfig reducedMotion="user">
      {backdrop !== "none" && <SkillsBackdrop kind={backdrop} step={active} rgb={rgb} layerRef={backdropRef} />}
      <div
        ref={(el) => { blockRef.current = el; (rootRef as React.MutableRefObject<HTMLDivElement | null>).current = el; }}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        {heading}
        {/* ── Tab bar ── */}
        <div className="flex justify-center mb-8">
          <div
            ref={tabListRef}
            role="tablist"
            aria-label="Skill areas"
            onMouseLeave={() => setHovered(null)}
            className="relative flex gap-1 p-1.5 rounded-full border border-foreground/10 bg-foreground/[0.03] backdrop-blur-md max-w-full overflow-x-auto [scrollbar-width:none]"
          >
            {tabs.map((tab, i) => {
              const { icon: Icon, accent, rgb: tabRgb } = styleFor(tab.id);
              const isActive = active === i;
              return (
                <button
                  key={tab.id}
                  ref={(el) => { tabRefs.current[i] = el; }}
                  role="tab"
                  id={`skill-tab-${tab.id}`}
                  aria-selected={isActive}
                  aria-controls="skill-panel"
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => select(i, true)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  onMouseEnter={() => setHovered(i)}
                  className={`relative shrink-0 flex items-center gap-2 rounded-full px-4 md:px-5 py-2.5 text-sm md:text-base font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {/* Hover follower: a faint pill that glides to whichever tab the mouse is over */}
                  {hovered === i && !isActive && (
                    <motion.span layoutId="skill-tab-hover" transition={PILL_SPRING}
                      className="absolute inset-0 rounded-full bg-foreground/[0.06]" />
                  )}
                  {/* Active pill: glides between tabs, tinted with the tab's accent */}
                  {isActive && (
                    <motion.span layoutId="skill-tab-active" transition={PILL_SPRING}
                      className="absolute inset-0 rounded-full bg-card shadow-md overflow-hidden"
                      style={{ boxShadow: `0 0 0 1px rgba(${tabRgb},0.4), 0 8px 24px -8px rgba(${tabRgb},0.55)` }}
                    >
                      {/* Auto-play progress: fills along the bottom, then the next tab opens */}
                      {autoplay && (
                        <motion.span
                          key={`progress-${active}`}
                          className="absolute left-3 right-3 bottom-1 h-[2px] rounded-full origin-left"
                          style={{ background: accent }}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: AUTOPLAY_SECONDS, ease: "linear" }}
                          onAnimationComplete={() => select((active + 1) % tabs.length, false)}
                        />
                      )}
                    </motion.span>
                  )}
                  <motion.span
                    className="relative"
                    animate={isActive ? { rotate: [0, -12, 8, 0], scale: [1, 1.15, 1] } : { rotate: 0, scale: 1 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    style={{ color: isActive ? accent : undefined }}
                  >
                    <Icon className="w-4 h-4 md:w-[18px] md:h-[18px]" />
                  </motion.span>
                  <span className="relative">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Panel ── */}
        <motion.div
          id="skill-panel"
          role="tabpanel"
          aria-labelledby={`skill-tab-${tabs[active].id}`}
          className="relative overflow-hidden rounded-[2rem] border border-foreground/10 bg-card/80 shadow-2xl"
        >
          {/* Ambient glow: drifts and changes colour with the selected tab */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -top-40 w-[520px] h-[520px] rounded-full blur-3xl"
            animate={{
              left: ["-10%", "55%", "20%", "65%"][active % 4],
              background: `radial-gradient(circle, rgba(${rgb},0.22), transparent 65%)`,
            }}
            transition={{ duration: 1.1, ease: EASE }}
          />
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgba(127,127,127,0.18)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />

          {/* Fixed size: every tab's content is laid out invisibly in the same grid cell, so the card always takes
              the height of the tallest tab and nothing below it moves when the tab changes */}
          <div className="relative p-6 md:p-8 grid">
            {tabs.map((tab) => (
              <div key={`size-${tab.id}`} aria-hidden className="invisible [grid-area:1/1]">
                <PanelSizer tab={tab} />
              </div>
            ))}
            <div className="[grid-area:1/1]">
              <PanelContent tab={tabs[active]} />
            </div>
          </div>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
