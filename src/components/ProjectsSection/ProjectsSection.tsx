import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Maximize2, Presentation, ImageIcon, X } from "lucide-react";
import { projects } from "../../content";
import { BehanceIcon } from "../icons/BehanceIcon";
import { ThreeDScrollTriggerContainer, ThreeDScrollTriggerRow } from "../lightswind/3d-scroll-trigger";
import ThreeDPerspectiveCard from "../lightswind/3d-perspective-card";

// One heading style for every work section: the first sentence in black, the second in grey.
// An optional button (e.g. "See more on Behance") sits to the right of the heading on wide screens.
const SectionHeading = ({ id, text, muted, action, narrow }: { id: string; text: string; muted: string; action?: React.ReactNode; narrow?: boolean }) => (
  <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-center md:justify-between md:gap-12">
    {/* narrow: wraps the heading onto three lines, so it keeps clear of the button */}
    <h2 id={id} className={`section-title ${narrow ? "md:!max-w-[23ch]" : ""}`}>
      {text} <span className="muted">{muted}</span>
    </h2>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

/* ── UX case studies: the tilt card (Lightswind 3D Perspective Card). The whole card links to the case study;
   the text and the link sit inside the image, over a dark gradient. ── */
type CaseStudy = (typeof projects.ux.items)[number];

const CaseStudy = ({ item }: { item: CaseStudy }) => (
  <ThreeDPerspectiveCard
    image={item.image}
    width="100%"
    height="440px"
    // The cover shows whole, slightly enlarged so the subtle pan has room
    backgroundSize="auto 112%"
    containerStyle={{ padding: "0 0 16px", minHeight: 0 }}
  >
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${item.title}: ${item.linkLabel} (opens in a new tab)`}
      className="group/case absolute inset-0 flex flex-col justify-end p-7 md:p-8 text-left bg-gradient-to-t from-black/90 via-black/40 to-transparent rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <span className="self-start mb-3 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-sm font-semibold">Case study</span>
      <h3 className="text-[26px] md:text-[32px] leading-tight font-semibold text-white mb-2 tracking-tight">{item.title}</h3>
      <p className="text-base md:text-lg text-white/80 max-w-[48ch]">{item.description}</p>
      <span className="mt-5 self-start inline-flex items-center gap-1.5 font-medium text-white underline decoration-white/40 underline-offset-4 group-hover/case:decoration-white">
        {item.linkLabel}
        <ArrowUpRight className="w-4 h-4 transition-transform group-hover/case:translate-x-0.5 group-hover/case:-translate-y-0.5" />
      </span>
    </a>
  </ThreeDPerspectiveCard>
);

// "See more on Behance": a solid near-black CTA pill. On hover a teal fill sweeps in from the left (the same
// sweep as the live site's button) and the arrow moves up and right; on click the button presses in.
const SeeMoreButton = ({ label, url }: { label: string; url: string }) => (
  <a
    href={url}
    target="_blank"
    rel="noopener noreferrer"
    className="group relative overflow-hidden inline-flex items-center gap-2.5 rounded-full px-6 h-12 bg-[#0a0a0a] text-white font-semibold shadow-md hover:shadow-lg active:scale-[0.97] transition-[transform,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a]"
  >
    <span
      aria-hidden="true"
      className="absolute inset-0 z-0 rounded-[inherit] bg-[#256f82] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
    />
    <span className="relative z-10 inline-flex items-center gap-2.5">
      <BehanceIcon /> {label}
      <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-[3px] group-hover:-translate-y-[3px]" />
    </span>
  </a>
);

/* ── Presentation: two scroll-reactive rows (Lightswind 3D Scroll Trigger) ── */
const SLIDE_PLACEHOLDERS = 18;
const ROWS = 3;

const SlideCard = ({ src, n }: { src: string; n: number }) => (
  <div className="h-40 md:h-56 aspect-video mx-4 inline-flex shrink-0 rounded-2xl overflow-hidden border border-foreground/10 bg-foreground/[0.03] shadow-lg">
    {src ? (
      <img src={src} alt={`Presentation slide ${n}`} loading="lazy" decoding="async" className="w-full h-full object-cover" />
    ) : (
      <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-muted-foreground/60 bg-gradient-to-br from-primary/10 to-transparent">
        <Presentation className="w-8 h-8" strokeWidth={1.25} />
        <span className="text-xs font-medium flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5" /> Slide {n}
        </span>
      </div>
    )}
  </div>
);

const PresentationScroller = ({ images }: { images: string[] }) => {
  const all = images.length ? images : Array.from({ length: SLIDE_PLACEHOLDERS }, () => "");
  // Deal the slides across three rows (1st, 2nd, 3rd, 1st, ...) so each row gets a mix.
  // With only a few images, every row shows all of them so no row looks empty.
  const rows = Array.from({ length: ROWS }, (_, r) =>
    all.length >= ROWS * 3
      ? all.map((src, i) => ({ src, n: i + 1 })).filter((_, i) => i % ROWS === r)
      : all.map((src, i) => ({ src, n: i + 1 }))
  );

  return (
    <motion.div>
      {/* Lightswind demo layout, slowed from baseVelocity 6 to 4 at Manish's request; directions 1 / -1 / 1, row padding py-2 / py-2 / py-4 */}
      <ThreeDScrollTriggerContainer className="w-full">
        <ThreeDScrollTriggerRow baseVelocity={4} direction={1} className="py-2">
          {rows[0].map((slide) => <SlideCard key={slide.n} src={slide.src} n={slide.n} />)}
        </ThreeDScrollTriggerRow>
        <ThreeDScrollTriggerRow baseVelocity={4} direction={-1} className="py-2">
          {rows[1].map((slide) => <SlideCard key={slide.n} src={slide.src} n={slide.n} />)}
        </ThreeDScrollTriggerRow>
        <ThreeDScrollTriggerRow baseVelocity={4} direction={1} className="py-4">
          {rows[2].map((slide) => <SlideCard key={slide.n} src={slide.src} n={slide.n} />)}
        </ThreeDScrollTriggerRow>
      </ThreeDScrollTriggerContainer>
    </motion.div>
  );
};

/* ── Visual design: one large piece, two stacked beside it, the rest in a row below.
   Hovering a picture zooms it slightly and shows an expand button; clicking opens the whole design. ── */
type VisualItem = (typeof projects.visual.items)[number];

// Visual design pieces use the same tilt card as the case studies. A dark gradient along the bottom with
// "View full design" and an expand icon is always visible, so the picture reads as something to open;
// on hover the card tilts, the light moves with the mouse and the icon turns teal.
// The text block has a fixed minimum height (textMin), so pictures side by side start and end on the same line,
// and the picture sits flush with the text's left edge (no side padding).
const VisualCard = ({ item, height, textMin, onOpen }: { item: VisualItem; height: string; textMin: string; onOpen: () => void }) => (
  <article>
    <div className={`mb-5 ${textMin}`}>
      <h3 className="text-lg font-medium leading-7">{item.title}</h3>
      <p className="mt-2 text-[#3b3834] leading-relaxed max-w-[52ch]">{item.description}</p>
    </div>
    <ThreeDPerspectiveCard image={item.url} width="100%" height={height} backgroundSize="cover" containerStyle={{ padding: "0 0 16px", minHeight: 0 }}>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View the full design: ${item.title}`}
        className="group/v absolute inset-0 cursor-zoom-in rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <span className="sr-only">{item.alt}</span>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent transition-[height] duration-300 group-hover/v:h-36" />
        <span aria-hidden="true" className="absolute left-5 bottom-5 inline-flex items-center gap-2 text-white text-sm font-medium">
          View full design
        </span>
        <span aria-hidden="true" className="absolute right-4 bottom-4 grid place-items-center w-11 h-11 rounded-full bg-white/90 text-[#0a0a0a] shadow-md transition-[transform,background-color,color] duration-300 group-hover/v:scale-110 group-hover/v:bg-[#256f82] group-hover/v:text-white group-focus-visible/v:bg-[#256f82] group-focus-visible/v:text-white">
          <Maximize2 className="w-[18px] h-[18px]" strokeWidth={1.8} />
        </span>
      </button>
    </ThreeDPerspectiveCard>
  </article>
);

/* Full-design viewer: the whole design on a dark screen, with previous, next and close.
   Arrow keys step through the designs; Escape closes. Tall designs scroll inside the viewer. */
const DesignViewer = ({ items, index, onStep, onClose }: { items: VisualItem[]; index: number | null; onStep: (d: number) => void; onClose: () => void }) => {
  const item = index === null ? null : items[index];
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden"; // hold the page still while open
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [item, onClose, onStep]);

  const btn = "w-11 h-11 rounded-full border border-white/25 text-white grid place-items-center hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white";
  return createPortal(
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
          className="fixed inset-0 z-[1000] bg-[#0a0a0a] text-white grid grid-rows-[auto_minmax(0,1fr)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center justify-between gap-4 pl-6 pr-4 py-3">
            <p className="font-medium">{item.title}</p>
            <div className="flex gap-2">
              <button type="button" aria-label="Previous design" onClick={() => onStep(-1)} className={btn}><ChevronLeft className="w-5 h-5" /></button>
              <button type="button" aria-label="Next design" onClick={() => onStep(1)} className={btn}><ChevronRight className="w-5 h-5" /></button>
              <button type="button" aria-label="Close" onClick={onClose} autoFocus className={btn}><X className="w-5 h-5" /></button>
            </div>
          </div>
          <div className="overflow-y-auto overscroll-contain px-4 pb-6" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            <motion.img
              key={item.full}
              src={item.full}
              alt={item.alt}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="block mx-auto w-auto h-auto max-w-full md:max-w-[min(100%,1100px)] rounded-lg"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

const VisualGrid = () => {
  const items = projects.visual.items;
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + items.length) % items.length)), [items.length]);
  const [lead, ...rest] = items;
  const side = rest.slice(0, 2);
  const row = rest.slice(2);

  return (
    <>
      {/* Wide screens: the lead picture's height is set so its bottom lines up with the second side picture:
          2 side cards (88px text + 20px gap + 250px picture + 16px) + 48px between them, minus the lead's own text */}
      <div className="grid gap-x-8 gap-y-12 lg:grid-cols-2 [--lead-h:clamp(240px,60vw,520px)] lg:[--lead-h:672px]">
        <VisualCard item={lead} height="var(--lead-h)" textMin="lg:min-h-[88px]" onOpen={() => setOpen(0)} />
        <div className="grid gap-12 content-start">
          {side.map((item, i) => (
            <VisualCard key={item.title} item={item} height="250px" textMin="lg:min-h-[88px]" onOpen={() => setOpen(i + 1)} />
          ))}
        </div>
      </div>
      {row.length > 0 && (
        <div className="mt-12 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {row.map((item, i) => (
            <VisualCard key={item.title} item={item} height="clamp(240px, 24vw, 320px)" textMin="md:min-h-[114px]" onOpen={() => setOpen(i + 3)} />
          ))}
        </div>
      )}
      <DesignViewer items={items} index={open} onStep={step} onClose={close} />
    </>
  );
};

// Three bands: case studies, presentation design (on the darker stone band) and visual design.
// The nav's "Work" link goes to the first one (#projects).
export const ProjectsSection = () => (
  <>
    <section id="projects" aria-labelledby="ux-h" className="w-full max-w-7xl mx-auto px-6 py-24">
      <SectionHeading id="ux-h" text={projects.ux.heading} muted={projects.ux.headingMuted} />
      <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 items-start">
        {projects.ux.items.map((item) => (
          <CaseStudy key={item.title} item={item} />
        ))}
      </div>
    </section>

    <section id="decks" aria-labelledby="decks-h" className="w-full bg-surface py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <SectionHeading
          id="decks-h"
          text={projects.presentation.heading}
          muted={projects.presentation.headingMuted}
          action={<SeeMoreButton label={projects.presentation.seeMoreLabel} url={projects.presentation.seeMoreUrl} />}
        />
      </div>
      <PresentationScroller images={projects.presentation.images} />
    </section>

    <section id="visual" aria-labelledby="visual-h" className="w-full max-w-7xl mx-auto px-6 py-24">
      <SectionHeading
        id="visual-h"
        text={projects.visual.heading}
        muted={projects.visual.headingMuted}
        narrow
        action={<SeeMoreButton label={projects.visual.seeMoreLabel} url={projects.visual.seeMoreUrl} />}
      />
      <VisualGrid />
    </section>
  </>
);
