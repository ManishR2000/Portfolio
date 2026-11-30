import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useLenis } from "lenis/react";
import { ArrowUpRight, ExternalLink, Presentation, ImageIcon, X } from "lucide-react";
import { projects } from "../../content";
import { BehanceIcon } from "../icons/BehanceIcon";
import { ThreeDScrollTriggerContainer, ThreeDScrollTriggerRow } from "../lightswind/3d-scroll-trigger";
import ThreeDHoverGallery from "../lightswind/hover-gallery-3d";
import ThreeDPerspectiveCard from "../lightswind/3d-perspective-card";


const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.6 },
  viewport: { once: true, amount: 0.1 },
});

const SubHeading = ({ title, intro }: { title: string; intro?: string }) => (
  <motion.div {...reveal()} className="mb-8">
    <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">{title}</h3>
    {intro && <p className="text-muted-foreground mt-2">{intro}</p>}
  </motion.div>
);

/* ── UI/UX case studies: Lightswind 3D Perspective Card ── */
// Indigo stand-in image until a real cover is added
const CASE_STUDY_PLACEHOLDER = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f46e5"/><stop offset=".5" stop-color="#312e81"/><stop offset="1" stop-color="#0b0a1f"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/></svg>`
)}`;

const CaseStudyCard = ({ item, index }: { item: (typeof projects.ux.items)[number]; index: number }) => {
  const hasLink = Boolean(item.link);
  const content = (
    <div className="absolute inset-0 flex flex-col justify-end p-7 md:p-8 bg-gradient-to-t from-black/90 via-black/40 to-transparent text-left">
      {/* External link badge: tells visitors this opens in a new tab */}
      {hasLink && (
        <span className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 backdrop-blur-md border border-white/30 flex items-center justify-center text-white transition-colors group-hover/case:bg-white group-hover/case:text-black">
          <ArrowUpRight className="w-5 h-5" />
        </span>
      )}
      {/* Text sizes are 2px larger than the original layout for legibility */}
      <span className="self-start mb-3 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-sm font-semibold">
        Case study
      </span>
      <h4 className="text-[26px] md:text-[32px] leading-tight font-extrabold text-white mb-2 tracking-tight">{item.title}</h4>
      <p className="text-base md:text-lg font-medium text-white/80">{item.subtitle}</p>
      {/* Status tag, e.g. "Coming Soon" for a case study that isn't published yet */}
      {item.status && (
        <span className="mt-4 self-start inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/40 text-amber-200 text-sm font-semibold backdrop-blur-sm">
          <span className="relative flex w-2 h-2" aria-hidden="true">
            <span className="absolute inline-flex w-full h-full rounded-full bg-amber-300 opacity-60 animate-ping motion-reduce:animate-none" />
            <span className="relative inline-flex w-2 h-2 rounded-full bg-amber-300" />
          </span>
          {item.status}
        </span>
      )}
      {hasLink && (
        <span className="mt-4 inline-flex items-center gap-1.5 text-base font-semibold text-white">
          View live project <ExternalLink className="w-4 h-4" />
        </span>
      )}
    </div>
  );

  return (
    <motion.div {...reveal(index * 0.1)}>
      <ThreeDPerspectiveCard
        image={item.image || CASE_STUDY_PLACEHOLDER}
        width="100%"
        height="420px"
        // A real cover shows whole, slightly enlarged so the subtle pan has room; the placeholder keeps the demo zoom
        backgroundSize={item.image ? "auto 112%" : "450%"}
        // No padding above, so the gap under the heading matches the other sub-sections; a little room below and at the sides for the tilt
        containerStyle={{ padding: "0 8px 16px", minHeight: 0 }}
      >
        {hasLink ? (
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${item.title}: view live project (opens in a new tab)`}
            className="group/case absolute inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-[10px]"
          >
            {content}
          </a>
        ) : (
          content
        )}
      </ThreeDPerspectiveCard>
    </motion.div>
  );
};

const SeeMoreButton = ({ label, url }: { label: string; url: string }) => (
  <div className="mt-8 flex justify-center">
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      // Fill sweep on hover: the text colour (white in dark mode, near-black in light) sweeps in from the left and the label flips to the opposite colour
      className="group relative isolate overflow-hidden inline-flex items-center gap-2.5 rounded-full px-6 h-12 border border-foreground/15 glass-panel text-foreground font-semibold see-more-btn hover:border-foreground transition-[color,border-color] duration-300"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 rounded-[inherit] bg-foreground origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
      />
      <BehanceIcon /> {label}
      <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-[3px] group-hover:-translate-y-[3px]" />
    </a>
  </div>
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

const PresentationScroller = ({ images, seeMoreLabel, seeMoreUrl }: { images: string[]; seeMoreLabel: string; seeMoreUrl: string }) => {
  const all = images.length ? images : Array.from({ length: SLIDE_PLACEHOLDERS }, () => "");
  // Deal the slides across three rows (1st, 2nd, 3rd, 1st, ...) so each row gets a mix.
  // With only a few images, every row shows all of them so no row looks empty.
  const rows = Array.from({ length: ROWS }, (_, r) =>
    all.length >= ROWS * 3
      ? all.map((src, i) => ({ src, n: i + 1 })).filter((_, i) => i % ROWS === r)
      : all.map((src, i) => ({ src, n: i + 1 }))
  );

  return (
    <motion.div {...reveal(0.1)}>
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
      <SeeMoreButton label={seeMoreLabel} url={seeMoreUrl} />
    </motion.div>
  );
};

/* ── Visual design: Lightswind 3D Hover Gallery (used with its demo defaults) ── */
type VisualItem = { url: string; full?: string; title: string; category: string; description: string };
// The gallery always shows this many cards; spare cards get the "Coming Soon" design below
const GALLERY_CARDS = 7;

// "Work in progress" card: dark indigo panel, faint construction stripes, a dashed frame,
// and a centred badge that stays visible even while the card is folded narrow
const COMING_SOON_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1e1b4b"/><stop offset="1" stop-color="#09090b"/></linearGradient>
      <pattern id="st" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="28" fill="#818cf8" opacity=".07"/></pattern>
      <radialGradient id="glow" cx=".5" cy=".42" r=".4"><stop offset="0" stop-color="#6366f1" stop-opacity=".45"/><stop offset="1" stop-color="#6366f1" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="600" height="500" fill="url(#bg)"/>
    <rect width="600" height="500" fill="url(#st)"/>
    <rect width="600" height="500" fill="url(#glow)"/>
    <rect x="18" y="18" width="564" height="464" rx="14" fill="none" stroke="#a5b4fc" stroke-opacity=".35" stroke-width="2" stroke-dasharray="10 9"/>
    <g transform="translate(300 200)" fill="none" stroke="#c7d2fe" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <circle r="38" stroke-opacity=".5" stroke-dasharray="4 7"/>
      <path d="M-13 -18h26M-13 18h26M-10 -18c0 12 20 12 20 24M10 -18c0 12 -20 12 -20 24M-10 18c0 -8 20 -8 20 0" transform="translate(0 0)"/>
    </g>
    <g font-family="ui-sans-serif, system-ui, sans-serif" text-anchor="middle">
      <rect x="244" y="258" width="112" height="26" rx="13" fill="#6366f1" fill-opacity=".25" stroke="#a5b4fc" stroke-opacity=".5"/>
      <text x="300" y="276" font-size="11" font-weight="800" letter-spacing="2.5" fill="#e0e7ff">IN PROGRESS</text>
    </g>
  </svg>`
)}`;

const comingSoon = {
  url: COMING_SOON_IMAGE,
  glow: "rgba(99,102,241,0.35)",
  title: "Coming Soon",
  category: "Work in Progress",
  description: "New visual work is on the way. In the meantime, see more of my designs on Behance.",
};

// Glow colours for real designs, cycling through the gallery's own palette
const GLOWS = ["rgba(236,72,153,0.35)", "rgba(6,182,212,0.35)", "rgba(139,92,246,0.35)", "rgba(245,158,11,0.35)", "rgba(239,68,68,0.35)", "rgba(16,185,129,0.35)", "rgba(168,85,247,0.35)"];

/* Full-design viewer: opens the whole, uncropped design. Tall designs scroll inside the viewer. */
const DesignViewer = ({ item, onClose }: { item: VisualItem | null; onClose: () => void }) => {
  const lenis = useLenis();
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    lenis?.stop(); // hold the page still while the viewer is open
    return () => { window.removeEventListener("keydown", onKey); lenis?.start(); };
  }, [item, lenis, onClose]);

  return createPortal(
    <AnimatePresence>
      {item?.full && (
        <motion.div
          key={item.full}
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
          className="fixed inset-0 z-[1000] bg-black/85 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
        >
          {/* z-[1000] sits above the floating dock (z-[999]). data-lenis-prevent lets this box scroll on its own while the page stays put */}
          <div data-lenis-prevent className="absolute inset-0 overflow-y-auto overscroll-contain">
            <div className="min-h-full flex flex-col items-center justify-center gap-4 px-4 py-16 md:px-10">
              <motion.img
                src={item.full}
                alt={item.title}
                onClick={(e) => e.stopPropagation()}
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                transition={{ type: "spring", stiffness: 260, damping: 28 }}
                className="block w-auto h-auto max-w-full md:max-w-[min(100%,1100px)] rounded-xl shadow-2xl cursor-default"
              />
              <div className="text-center text-white" onClick={(e) => e.stopPropagation()}>
                <p className="text-[11px] font-bold tracking-widest uppercase text-primarylw-2">{item.category}</p>
                <p className="text-lg font-semibold">{item.title}</p>
              </div>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="absolute top-4 right-4 md:top-6 md:right-6 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center hover:rotate-90 transition-all duration-300"
          >
            <X className="w-5 h-5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

const VisualHoverGallery = ({ items, seeMoreLabel, seeMoreUrl }: { items: VisualItem[]; seeMoreLabel: string; seeMoreUrl: string }) => {
  const galleryItems = [
    ...items.map((item, i) => ({ ...item, glow: GLOWS[i % GLOWS.length], expandable: Boolean(item.full) })),
    ...Array.from({ length: Math.max(0, GALLERY_CARDS - items.length) }, () => comingSoon),
  ];
  const [viewing, setViewing] = useState<VisualItem | null>(null);
  const closeViewer = useCallback(() => setViewing(null), []);
  // Mouse and keyboard: a click opens the design straight away (hover has already expanded the card).
  // Touch: the first tap expands the card as before, a second tap on the same card opens the design.
  const pointerType = useRef("mouse");
  const lastTapped = useRef<number | null>(null);
  const openDesign = (index: number, item: VisualItem) => {
    if (!item.full) return; // "Coming Soon" cards don't open
    if (pointerType.current === "touch" && lastTapped.current !== index) {
      lastTapped.current = index;
      return;
    }
    lastTapped.current = null;
    setViewing(item);
  };

  return (
    <motion.div {...reveal(0.1)} className="-mt-4" onPointerDownCapture={(e) => { pointerType.current = e.pointerType; }} onKeyDownCapture={() => { pointerType.current = "keyboard"; }}>
      {/* -mt-4 offsets the gallery's own 16px top padding, so the gap under the heading matches the other sub-sections */}
      <ThreeDHoverGallery items={galleryItems} onImageClick={openDesign} />
      <SeeMoreButton label={seeMoreLabel} url={seeMoreUrl} />
      <DesignViewer item={viewing} onClose={closeViewer} />
    </motion.div>
  );
};

export const ProjectsSection = () => (
  <section id="projects" className="w-full max-w-7xl mx-auto px-6 py-16 space-y-20">
    <motion.div {...reveal()}>
      <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4 text-center md:text-left">{projects.heading}</h2>
      <p className="text-muted-foreground text-center md:text-left max-w-2xl text-lg">{projects.intro}</p>
    </motion.div>

    {/* UI/UX Design */}
    <div>
      <SubHeading title={projects.ux.heading} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.ux.items.map((item, i) => (
          <CaseStudyCard key={item.title} item={item} index={i} />
        ))}
      </div>
    </div>

    {/* Presentation Design */}
    <div>
      <SubHeading title={projects.presentation.heading} intro={projects.presentation.intro} />
      <PresentationScroller
        images={projects.presentation.images}
        seeMoreLabel={projects.presentation.seeMoreLabel}
        seeMoreUrl={projects.presentation.seeMoreUrl}
      />
    </div>

    {/* Visual Design */}
    <div>
      <SubHeading title={projects.visual.heading} intro={projects.visual.intro} />
      <VisualHoverGallery
        items={projects.visual.items}
        seeMoreLabel={projects.visual.seeMoreLabel}
        seeMoreUrl={projects.visual.seeMoreUrl}
      />
    </div>

  </section>
);
