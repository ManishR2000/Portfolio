// What I do (this section also replaces the old Skills tabs): one plain list. Each row shows the discipline,
// one line and its tool logos; clicking a row opens it to show the summary and the skills. All rows
// start closed, and several rows can be open at once.
import { useState } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { LayoutTemplate, MessagesSquare, Presentation, Palette, Sparkles, ChevronDown } from "lucide-react";
import { services } from "../../content";
import { toolLogos } from "../TechStackSection/toolLogos";

type Service = (typeof services.items)[number];

const ICONS: Record<string, typeof LayoutTemplate> = {
  ui: LayoutTemplate,
  research: MessagesSquare,
  presentation: Presentation,
  graphic: Palette,
  ai: Sparkles,
};
const iconFor = (id: string) => ICONS[id] ?? LayoutTemplate;

const EASE = [0.22, 1, 0.36, 1] as const;

// "Adobe Photoshop" -> "Photoshop", "Microsoft Word" -> "Word", so the chips stay short
const shortName = (tool: string) => tool.replace(/^(Adobe|Microsoft) /, "");

const ToolChips = ({ tools }: { tools: readonly string[] }) => (
  <span className="flex flex-wrap gap-2">
    {tools.map((tool) => {
      const logo = toolLogos[tool];
      return (
        <span
          key={tool}
          title={tool}
          className="inline-flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-[#bdb7ae] bg-white text-[13px] shadow-[0_1px_2px_rgba(0,0,0,0.06)] font-medium text-foreground"
        >
          {logo?.src && <img src={logo.src} alt="" className={`w-4 h-4 object-contain ${logo.invert ? "dark:invert" : ""}`} />}
          {shortName(tool)}
        </span>
      );
    })}
  </span>
);

const ServiceRow = ({ item, open, onToggle }: { item: Service; open: boolean; onToggle: () => void }) => {
  const Icon = iconFor(item.id);
  const panelId = `service-panel-${item.id}`;
  return (
    <li className="border-b border-[#8a847b]">
      {/* The heading holds the button (the usual accordion pattern), so screen readers can jump row to row */}
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="group w-full grid grid-cols-[44px_minmax(0,1fr)_28px] md:grid-cols-[56px_minmax(0,1.1fr)_minmax(0,1fr)_32px] gap-x-5 gap-y-4 items-center py-6 md:min-h-[124px] text-left cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <span className="col-start-1 row-start-1 w-11 h-11 rounded-xl bg-white border border-[#bdb7ae] flex items-center justify-center text-foreground group-hover:border-primary/40 transition-colors">
            <Icon className="w-5 h-5" />
          </span>
          <span className="block col-start-2 row-start-1">
            <span className="block text-xl font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">{item.title}</span>
            <span className="block mt-0.5 text-[15px] font-normal text-[#3b3834] text-pretty">{item.description}</span>
          </span>
          {/* Tool logos: beside the title on wide screens, under it on phones */}
          <span className="block col-start-2 col-span-2 row-start-2 md:col-start-3 md:col-span-1 md:row-start-1">
            <ToolChips tools={item.tools} />
          </span>
          <ChevronDown
            aria-hidden
            className={`row-start-1 col-start-3 md:col-start-4 justify-self-end w-5 h-5 text-muted-foreground transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h3>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="pb-7 md:pl-[76px]">
              <p className="text-[#3b3834] leading-relaxed max-w-[70ch]">{item.summary}</p>
              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                {item.points.map((point) => (
                  <li key={point} className="relative pl-4 text-[15px] text-foreground/90">
                    <span aria-hidden className="absolute left-0 top-[0.6em] w-1.5 h-1.5 rounded-full bg-primary" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
};

export const ServicesSection = () => {
  const [openIds, setOpenIds] = useState<string[]>([]); // every row starts closed
  const toggle = (id: string) =>
    setOpenIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  return (
    // Full-width band in the same darker stone as the Presentation design section
    <section id="services" className="w-full bg-surface">
      <div className="max-w-7xl mx-auto px-6 py-24">
      <div className="mb-10">
        <h2 className="section-title mb-4">{services.heading}</h2>
        <p className="text-[#3b3834] max-w-2xl text-lg md:text-xl">{services.intro}</p>
      </div>

      <MotionConfig reducedMotion="user">
        <ul className="border-t border-[#8a847b]">
          {services.items.map((item) => (
            <ServiceRow key={item.id} item={item} open={openIds.includes(item.id)} onToggle={() => toggle(item.id)} />
          ))}
        </ul>
      </MotionConfig>
      </div>
    </section>
  );
};

export default ServicesSection;
